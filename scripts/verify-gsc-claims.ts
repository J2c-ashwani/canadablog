import { google } from 'googleapis';
import gKey from '../google-credentials.json';

async function verifyGsc() {
  const auth = new google.auth.JWT({
    email: gKey.client_email,
    key: gKey.private_key,
    scopes: ['https://www.googleapis.com/auth/webmasters.readonly']
  });
  const searchconsole = google.searchconsole({ version: 'v1', auth });
  const siteUrl = 'sc-domain:fsidigital.ca';

  const getDateStr = (daysAgo: number) => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split('T')[0];
  };

  const endDate = getDateStr(2);
  const startDate28 = getDateStr(30);

  console.log(`=== GSC 28-DAY PERFORMANCE (${startDate28} to ${endDate}) ===`);
  const overallRes = await searchconsole.searchanalytics.query({
    siteUrl,
    requestBody: {
      startDate: startDate28,
      endDate: endDate,
      dimensions: []
    }
  });
  const overall = overallRes.data.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  console.log(`Total Site Clicks: ${overall.clicks}`);
  console.log(`Total Site Impressions: ${overall.impressions}`);
  console.log(`Total Site CTR: ${(((overall.ctr||0)*100)).toFixed(2)}%`);
  console.log(`Total Site Avg Pos: ${(overall.position||0).toFixed(1)}`);

  // Query all pages
  const pagesRes = await searchconsole.searchanalytics.query({
    siteUrl,
    requestBody: {
      startDate: startDate28,
      endDate: endDate,
      dimensions: ['page'],
      rowLimit: 5000
    }
  });

  const allPages = pagesRes.data.rows || [];
  let grantsClicks = 0;
  let grantsImp = 0;
  const grantsUrls: Array<{ page: string; clicks: number; imp: number; pos: number }> = [];

  allPages.forEach(r => {
    const p = r.keys?.[0] || '';
    if (p.includes('/grants/')) {
      grantsClicks += r.clicks || 0;
      grantsImp += r.impressions || 0;
      if ((r.clicks || 0) > 0) {
        grantsUrls.push({
          page: p,
          clicks: r.clicks || 0,
          imp: r.impressions || 0,
          pos: r.position || 0
        });
      }
    }
  });

  console.log(`\n=== /grants/* PSEO PERFORMANCE ===`);
  console.log(`Clicks from /grants/*: ${grantsClicks} (out of ${overall.clicks} total site clicks = ${((grantsClicks/overall.clicks)*100).toFixed(1)}%)`);
  console.log(`Impressions from /grants/*: ${grantsImp} (out of ${overall.impressions} total = ${((grantsImp/overall.impressions)*100).toFixed(1)}%)`);
  console.log(`Total /grants/ URLs with >= 1 Click: ${grantsUrls.length}`);
  
  console.log(`\n=== TOP 20 /grants/ URLS BY CLICKS ===`);
  grantsUrls.sort((a,b) => b.clicks - a.clicks);
  grantsUrls.slice(0, 20).forEach((u, i) => {
    console.log(`[${i+1}] ${u.page} | Clicks: ${u.clicks} | Imp: ${u.imp} | Pos: ${u.pos.toFixed(1)}`);
  });

  // Check the 6 Pilot URLs from unindexedRevivalCohort.ts
  const pilotUrls = [
    'https://www.fsidigital.ca/grants/bc/coquitlam/technology',
    'https://www.fsidigital.ca/grants/on/thunder-bay/retail',
    'https://www.fsidigital.ca/grants/on/thunder-bay/construction',
    'https://www.fsidigital.ca/grants/ns/truro/veterans',
    'https://www.fsidigital.ca/grants/nl/mount-pearl/agriculture',
    'https://www.fsidigital.ca/grants/nl/mount-pearl/logistics'
  ];

  console.log(`\n=== PILOT COHORT URL INSPECTION (6 URLs) ===`);
  for (const url of pilotUrls) {
    try {
      const insp = await searchconsole.urlInspection.index.inspect({
        requestBody: {
          inspectionUrl: url,
          siteUrl: siteUrl
        }
      });
      const result = insp.data.inspectionResult;
      console.log(`URL: ${url}`);
      console.log(` - Verdict: ${result?.indexStatusResult?.verdict}`);
      console.log(` - Coverage: ${result?.indexStatusResult?.coverageState}`);
      console.log(` - Last Crawl: ${result?.indexStatusResult?.lastCrawlTime || 'Never'}`);
      console.log(` - Page Fetch: ${result?.indexStatusResult?.pageFetchState}`);
      console.log(` - Indexing State: ${result?.indexStatusResult?.indexingState}`);
    } catch (e: any) {
      console.log(`Error inspecting ${url}:`, e.message);
    }
  }
}

verifyGsc().catch(console.error);
