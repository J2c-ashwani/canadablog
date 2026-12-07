import fs from 'fs';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { google } from 'googleapis';
import gKey from '../google-credentials.json';

const execFileAsync = promisify(execFile);

type UrlSourceItem = { url: string; lists: string[] };

function readCsvUrls(dir: string, tag: string): { url: string; tag: string }[] {
  const p = `${dir}/Table.csv`;
  if (!fs.existsSync(p)) return [];
  return fs
    .readFileSync(p, 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((l) => l.split(',')[0]?.trim())
    .filter((u): u is string => Boolean(u) && !u.includes('/admin') && !u.includes('/api/'))
    .map((url) => ({ url, tag }));
}

function readXmlUrls(p: string, tag: string): { url: string; tag: string }[] {
  if (!fs.existsSync(p)) return [];
  const s = fs.readFileSync(p, 'utf8');
  return [...s.matchAll(/<loc>(.*?)<\/loc>/g)]
    .map((m) => m[1].trim())
    .filter((u) => !u.includes('/admin'))
    .map((url) => ({ url, tag }));
}

async function fetchHtml(url: string): Promise<{ status: number; finalUrl: string; html: string }> {
  try {
    const { stdout } = await execFileAsync(
      'curl',
      ['-sL', '--max-time', '15', '-w', '\n__CURL_META__:%{http_code} %{url_effective}', url],
      { maxBuffer: 25 * 1024 * 1024 }
    );
    const marker = '\n__CURL_META__:';
    const idx = stdout.lastIndexOf(marker);
    if (idx === -1) return { status: 0, finalUrl: url, html: stdout };
    const meta = stdout.slice(idx + marker.length).trim().split(/\s+/);
    return { status: Number(meta[0]) || 0, finalUrl: meta[1] || url, html: stdout.slice(0, idx) };
  } catch {
    return { status: 0, finalUrl: url, html: '' };
  }
}

function analyzeHtml(url: string, status: number, finalUrl: string, html: string) {
  const path = url.replace('https://www.fsidigital.ca', '') || '/';
  const defects: string[] = [];

  if (status >= 400 || status === 0) defects.push(`HTTP_${status}`);
  if (finalUrl !== url && !finalUrl.endsWith(path)) defects.push(`REDIRECTED_TO_${finalUrl.replace('https://www.fsidigital.ca', '')}`);

  const robotsMeta = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i)?.[1] || '';
  if (/noindex/i.test(robotsMeta)) defects.push('META_NOINDEX');

  const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] || '';
  if (/\s{2,}/.test(title) || /Your\s+Grant Success Blueprint/i.test(html)) {
    defects.push('MALFORMED_TITLE_OR_BLUEPRINT_PLACEHOLDER');
  }

  // Strip site chrome & scripts to measure editorial body substance
  const bodyHtml = html
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const bodyText = bodyHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const bodyWords = bodyText ? bodyText.split(' ').length : 0;

  // Editorial prose estimate: exclude right-column calculator & footer links
  const calcIdx = bodyHtml.indexOf('id="calculator"');
  const mainOnlyText = (calcIdx > 0 ? bodyHtml.slice(0, calcIdx) : bodyHtml)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const editorialWords = mainOnlyText ? mainOnlyText.split(' ').length : 0;

  if (/gov\.example/i.test(html)) defects.push('SYNTHETIC_GOV_EXAMPLE_URL');
  if (/300%|67% success rate|71% success rate|37,000\+ businesses|78% of all application delays|22-28%/i.test(bodyText)) {
    defects.push('FABRICATED_STATS_OR_PERCENTAGES');
  }
  if (/3x ROI|silently archived/i.test(bodyText)) defects.push('HYPE_BOILERPLATE_COPY');
  if (/2026-12-(?:0[89]|[12]\d|3[01])|2027-\d{2}-\d{2}/.test(html)) defects.push('FUTURE_DATE');
  if (/2024|2025/i.test(title) || (/CDAP/i.test(bodyText) && !/paused|suspended|closed/i.test(bodyText))) {
    defects.push('OUTDATED_OR_PAUSED_PROGRAM_NOT_MARKED');
  }

  // Country leak detection
  const isCaUrl = path.startsWith('/canada/') || /^\/grants\/(?:on|bc|ab|qc|mb|sk|ns|nl|nb|pe)(?:\/|$)/.test(path);
  const isUsUrl = path.startsWith('/usa/') || path.includes('usa-grants') || (/^\/grants\/[a-z]{2}(?:\/|$)/.test(path) && !isCaUrl);

  if (isCaUrl && (/\bW-2\b|\bSBA 7\(a\)|\bSBIR\/STTR\b|\bState Economic Dev/i.test(bodyText))) {
    defects.push('US_TERMS_LEAKED_ON_CANADA_PAGE');
  }
  if (isUsUrl && (/apply-quebec-business-grants|Ontario Together|\bSR&ED\b|\bNRC-IRAP\b|Provincial Programs Available/i.test(bodyHtml))) {
    defects.push('CANADA_TERMS_LEAKED_ON_US_PAGE');
  }

  // Thin vs Boilerplate categorization
  let classification: 'THIN' | 'BOILERPLATE' | 'ADEQUATE' = 'ADEQUATE';
  if (editorialWords < 700 || bodyWords < 900) {
    classification = 'THIN';
    defects.push('THIN_CONTENT');
  } else if (path.startsWith('/grants/') && path.split('/').filter(Boolean).length === 4) {
    classification = 'BOILERPLATE';
  } else if (/Related Provincial Match|Core .* Funding Options Overview/i.test(bodyText) || bodyWords < 1400) {
    classification = 'BOILERPLATE';
  }

  return {
    path,
    status,
    title: title.slice(0, 120),
    bodyWords,
    editorialWords,
    classification,
    defects,
  };
}

async function runPool<T, R>(items: T[], concurrency: number, fn: (item: T, idx: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return results;
}

async function main() {
  const discRaw = [
    ...readCsvUrls('fsidigital.ca-Coverage-Drilldown-2026-09-29', 'disc-0929'),
    ...readCsvUrls('dcbni', 'disc-dcbni'),
    ...readXmlUrls('public/discovered-recovery-sitemap.xml', 'disc-sitemap'),
  ];
  const crawlRaw = [
    ...readCsvUrls('fsidigital.ca-Coverage-Drilldown-2026-07-17', 'crawl-0717'),
    ...readCsvUrls('fsidigital.ca-Coverage-Drilldown-2026-06-16', 'crawl-0616'),
  ];

  const sourceMap = new Map<string, Set<string>>();
  for (const x of [...discRaw, ...crawlRaw]) {
    if (!sourceMap.has(x.url)) sourceMap.set(x.url, new Set());
    sourceMap.get(x.url)!.add(x.tag);
  }

  // Load dec7 already-inspected URLs (verified 2026-12-06/07) so we don't burn quota repeating them
  const dec7 = JSON.parse(fs.readFileSync('reports/dec7-lost-search-landings.json', 'utf8'));
  const cachedInspections = new Map<string, any>();
  for (const [u, info] of Object.entries<any>(dec7.inspections || {})) {
    cachedInspections.set(u, { url: u, ...info, source: 'dec7-cache', lostClicks: dec7.lost?.find((l: any) => l.url === u)?.history?.clicks || 0 });
  }

  // Build prioritized live GSC inspection queue:
  // 1) All uncached Discovered candidates (up to 569) so user knows exact indexed vs unindexed split in Discovered!
  // 2) All uncached non-deep/commercial Crawled candidates (/blog/, /usa/, /canada/, /guides/, /programs/, /download/, /grants/[p], /grants/[p]/[c]) + top 150 Tier A/B Crawled /grants/ candidates
  const discUnique = [...new Set(discRaw.map((x) => x.url))].filter((u) => !cachedInspections.has(u));
  const crawlUniqueAll = [...new Set(crawlRaw.map((x) => x.url))].filter((u) => !cachedInspections.has(u) && !discUnique.includes(u));
  const crawlPriorityNonDeep = crawlUniqueAll.filter((u) => {
    const p = u.replace('https://www.fsidigital.ca', '');
    return !p.startsWith('/grants/') || p.split('/').filter(Boolean).length < 4;
  });
  const crawlDeepSample = crawlUniqueAll.filter((u) => !crawlPriorityNonDeep.includes(u)).slice(0, 60);

  const inspectQueue = [...discUnique, ...crawlPriorityNonDeep, ...crawlDeepSample];
  console.log({
    cachedFromDec7: cachedInspections.size,
    discUniqueToInspect: discUnique.length,
    crawlNonDeepToInspect: crawlPriorityNonDeep.length,
    crawlDeepSampleToInspect: crawlDeepSample.length,
    totalGscInspectCalls: inspectQueue.length,
  });

  const auth = new google.auth.JWT({
    email: gKey.client_email,
    key: gKey.private_key,
    scopes: ['https://www.googleapis.com/auth/webmasters.readonly'],
  });
  const sc = google.searchconsole({ version: 'v1', auth });
  const siteUrl = 'sc-domain:fsidigital.ca';

  const gscMap = new Map<string, any>(cachedInspections);
  let inspectedCount = 0;
  let quotaError = '';

  await runPool(inspectQueue, 12, async (url) => {
    if (quotaError) return;
    try {
      const res: any = await Promise.race([
        sc.urlInspection.index.inspect({
          requestBody: { inspectionUrl: url, siteUrl },
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT_10S')), 10000)),
      ]);
      const r = res.data.inspectionResult?.indexStatusResult;
      gscMap.set(url, {
        url,
        status: r?.coverageState || 'UNKNOWN',
        verdict: r?.verdict || 'UNKNOWN',
        crawl: r?.lastCrawlTime || null,
        fetch: r?.pageFetchState || 'UNKNOWN',
        referringUrlsCount: r?.referringUrls?.length || 0,
        sitemapCount: r?.sitemap?.length || 0,
      });
      inspectedCount++;
      if (inspectedCount % 50 === 0) console.log(`GSC inspected ${inspectedCount}/${inspectQueue.length}...`);
    } catch (e: any) {
      const msg = String(e?.message || '');
      if (msg.includes('Quota') || e?.code === 429) {
        quotaError = msg || 'HTTP_429_QUOTA';
      } else {
        gscMap.set(url, { url, status: 'INSPECT_ERROR', error: msg || 'err' });
        inspectedCount++;
      }
    }
  });

  if (quotaError) console.log('Stopped early on GSC quota:', quotaError);

  // Separate live statuses
  const allEntries = [...gscMap.values()].map((item) => ({
    ...item,
    lists: [...(sourceMap.get(item.url) || [])],
  }));

  const discOnlyUrls = new Set(discRaw.map((x) => x.url));
  const discBreakdown: Record<string, number> = {};
  for (const u of discOnlyUrls) {
    const st = gscMap.get(u)?.status || 'NOT_INSPECTED';
    discBreakdown[st] = (discBreakdown[st] || 0) + 1;
  }

  const crawlOnlyUrls = new Set(crawlRaw.map((x) => x.url));
  const crawlBreakdown: Record<string, number> = {};
  for (const u of crawlOnlyUrls) {
    const st = gscMap.get(u)?.status || 'NOT_INSPECTED';
    crawlBreakdown[st] = (crawlBreakdown[st] || 0) + 1;
  }

  // Confirmed NOT indexed URLs (exclude Submitted and indexed / PASS!)
  const unindexedConfirmed = allEntries.filter(
    (e) =>
      e.status === 'Crawled - currently not indexed' ||
      e.status === 'Discovered - currently not indexed' ||
      (e.status && e.status !== 'Submitted and indexed' && e.status !== 'INSPECT_ERROR' && e.status !== 'NOT_INSPECTED')
  );

  // Also note any indexed pilot URLs or indexed URLs in the Discovered list
  const indexedInDiscoveredList = [...discOnlyUrls].filter((u) => gscMap.get(u)?.status === 'Submitted and indexed');

  console.log('Running live HTML quality & factual-defect audit on confirmed unindexed URLs:', unindexedConfirmed.length);
  const audited = await runPool(unindexedConfirmed, 10, async (entry) => {
    const { status, finalUrl, html } = await fetchHtml(entry.url);
    const analysis = analyzeHtml(entry.url, status, finalUrl, html);
    return {
      url: entry.url,
      gscStatus: entry.status,
      lastCrawl: entry.crawl || null,
      lostClicks: entry.lostClicks || 0,
      referringUrlsCount: entry.referringUrlsCount ?? null,
      lists: entry.lists,
      ...analysis,
    };
  });

  // Summarize defect counts
  const defectCounts: Record<string, number> = {};
  const classCounts: Record<string, number> = {};
  for (const a of audited) {
    classCounts[a.classification] = (classCounts[a.classification] || 0) + 1;
    for (const d of a.defects) defectCounts[d] = (defectCounts[d] || 0) + 1;
  }

  // Rank top candidates for Phase 1..N (prioritize non-404 URLs with lost clicks, severe defects, or non-deep strategic pages / high-value Tier A/B unindexed pages)
  const priorityScored = [...audited]
    .filter((a) => !a.defects.includes('META_NOINDEX'))
    .sort((a, b) => {
      const score = (x: typeof a) => {
        let s = 0;
        if (x.lostClicks > 0) s += 100 + x.lostClicks * 20;
        if (x.defects.includes('FABRICATED_STATS_OR_PERCENTAGES')) s += 45;
        if (x.defects.includes('COUNTRY_LEAK') || x.defects.includes('US_TERMS_LEAKED_ON_CANADA_PAGE') || x.defects.includes('CANADA_TERMS_LEAKED_ON_US_PAGE')) s += 45;
        if (x.defects.includes('MALFORMED_TITLE_OR_BLUEPRINT_PLACEHOLDER')) s += 40;
        if (x.defects.includes('OUTDATED_OR_PAUSED_PROGRAM_NOT_MARKED')) s += 30;
        if (x.classification === 'THIN') s += 25;
        if (x.gscStatus === 'Crawled - currently not indexed') s += 15;
        if (!x.path.startsWith('/grants/')) s += 10;
        if (x.defects.includes('HTTP_404')) s -= 200;
        return s;
      };
      return score(b) - score(a);
    });

  const out = {
    auditedAt: new Date().toISOString(),
    quotaError: quotaError || null,
    summary: {
      totalInspectedInRun: inspectedCount,
      totalInGscCache: gscMap.size,
      discoveredExportBreakdown: discBreakdown,
      crawledExportBreakdown: crawlBreakdown,
      alreadyIndexedInsideDiscoveredListCount: indexedInDiscoveredList.length,
      confirmedUnindexedAudited: audited.length,
      classificationCounts: classCounts,
      defectCounts,
    },
    indexedInDiscoveredListSample: indexedInDiscoveredList.slice(0, 40),
    topDefectPages: audited.filter((a) => a.defects.some((d) => d !== 'THIN_CONTENT')).slice(0, 60),
    topThinPages: audited.filter((a) => a.classification === 'THIN').slice(0, 40),
    phase1Recommended10: priorityScored.slice(0, 10),
    allAudited: priorityScored,
  };

  fs.writeFileSync('reports/unindexed-quality-and-defect-audit.json', JSON.stringify(out, null, 2));
  console.log('\n=== AUDIT SUMMARY ===');
  console.log(JSON.stringify(out.summary, null, 2));
  console.log('\n=== RECOMMENDED PHASE 1 (10 PAGES) ===');
  for (const p of out.phase1Recommended10) {
    console.log({
      path: p.path,
      gscStatus: p.gscStatus,
      lostClicks: p.lostClicks,
      editorialWords: p.editorialWords,
      classification: p.classification,
      defects: p.defects,
    });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
