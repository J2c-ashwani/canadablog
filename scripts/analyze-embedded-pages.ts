import { google } from 'googleapis';
import gKey from '../google-credentials.json';

const TARGET_PAGES = [
  'https://www.fsidigital.ca/canada/green-energy-grants',
  'https://www.fsidigital.ca/canada/ontario',
  'https://www.fsidigital.ca/canada/women-business-grants',
  'https://www.fsidigital.ca/guides/apply-irap-grants',
  'https://www.fsidigital.ca/guides/apply-small-business-grants',
  'https://www.fsidigital.ca/guides/federal-grants-application-tips',
  'https://www.fsidigital.ca/guides/sred-application-guide',
  'https://www.fsidigital.ca/programs/irap-grant',
  'https://www.fsidigital.ca/programs/sred-tax-credit'
];

async function analyzePages() {
  const auth = new google.auth.JWT({
    email: gKey.client_email,
    key: gKey.private_key,
    scopes: [
      'https://www.googleapis.com/auth/webmasters.readonly',
      'https://www.googleapis.com/auth/analytics.readonly'
    ]
  });

  const searchconsole = google.searchconsole({ version: 'v1', auth });
  const analyticsdata = google.analyticsdata({ version: 'v1beta', auth });
  const siteUrl = 'sc-domain:fsidigital.ca';
  const propertyId = '516710918';

  console.log('========================================================');
  console.log('1. GOOGLE SEARCH CONSOLE PERFORMANCE (Before vs After Embed)');
  console.log('Embed Date: Oct 24, 2026');
  console.log('Before Period: Oct 08 - Oct 23 (16 days)');
  console.log('After Period:  Oct 24 - Nov 08 (16 days)');
  console.log('========================================================\n');

  for (const pageUrl of TARGET_PAGES) {
    const beforeRes = await searchconsole.searchanalytics.query({
      siteUrl,
      requestBody: {
        startDate: '2026-10-08',
        endDate: '2026-10-23',
        dimensions: ['page'],
        dimensionFilterGroups: [{
          filters: [{ dimension: 'page', expression: pageUrl, operator: 'equals' }]
        }]
      }
    });
    const before = beforeRes.data.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };

    const afterRes = await searchconsole.searchanalytics.query({
      siteUrl,
      requestBody: {
        startDate: '2026-10-24',
        endDate: '2026-11-08',
        dimensions: ['page'],
        dimensionFilterGroups: [{
          filters: [{ dimension: 'page', expression: pageUrl, operator: 'equals' }]
        }]
      }
    });
    const after = afterRes.data.rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };

    const pathPart = pageUrl.replace('https://www.fsidigital.ca', '');
    const beforeCtr = ((before.ctr || 0) * 100).toFixed(1);
    const afterCtr = ((after.ctr || 0) * 100).toFixed(1);
    const beforePos = (before.position || 0).toFixed(1);
    const afterPos = (after.position || 0).toFixed(1);

    console.log(`PAGE: ${pathPart}`);
    console.log(`  BEFORE (Oct 8-23): Clicks: ${before.clicks} | Imp: ${before.impressions} | CTR: ${beforeCtr}% | Avg Pos: ${beforePos}`);
    console.log(`  AFTER  (Oct 24-Nov 8): Clicks: ${after.clicks} | Imp: ${after.impressions} | CTR: ${afterCtr}% | Avg Pos: ${afterPos}`);
    const clickDiff = after.clicks - before.clicks;
    const impDiff = after.impressions - before.impressions;
    console.log(`  CHANGE: Clicks: ${clickDiff >= 0 ? '+' : ''}${clickDiff} | Imp: ${impDiff >= 0 ? '+' : ''}${impDiff}\n`);
  }

  console.log('========================================================');
  console.log('2. GOOGLE ANALYTICS 4 ENGAGEMENT (Oct 24 - Today)');
  console.log('========================================================\n');

  const ga4Res = await analyticsdata.properties.runReport({
    property: 'properties/' + propertyId,
    requestBody: {
      dateRanges: [{ startDate: '2026-10-24', endDate: 'today' }],
      dimensions: [{ name: 'pagePath' }],
      metrics: [
        { name: 'screenPageViews' },
        { name: 'activeUsers' },
        { name: 'averageSessionDuration' },
        { name: 'userEngagementDuration' }
      ],
      dimensionFilter: {
        filter: {
          fieldName: 'pagePath',
          inListFilter: {
            values: TARGET_PAGES.map(p => p.replace('https://www.fsidigital.ca', ''))
          }
        }
      }
    }
  });

  console.log('GA4 Page Views & Engagement (Since Oct 24 Embed):');
  for (const r of ga4Res.data.rows || []) {
    const path = r.dimensionValues?.[0]?.value;
    const views = r.metricValues?.[0]?.value;
    const users = r.metricValues?.[1]?.value;
    const avgDuration = parseFloat(r.metricValues?.[2]?.value || '0').toFixed(1);
    const totalEngagement = parseFloat(r.metricValues?.[3]?.value || '0').toFixed(1);
    console.log(`- ${path}: ${views} views | ${users} users | avg duration: ${avgDuration}s | total engagement: ${totalEngagement}s`);
  }

  console.log('\n========================================================');
  console.log('3. GA4 ALL EVENTS RECORDED (Oct 24 - Today)');
  console.log('========================================================\n');

  const eventRes = await analyticsdata.properties.runReport({
    property: 'properties/' + propertyId,
    requestBody: {
      dateRanges: [{ startDate: '2026-10-24', endDate: 'today' }],
      dimensions: [{ name: 'eventName' }],
      metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }]
    }
  });

  for (const r of eventRes.data.rows || []) {
    const ev = r.dimensionValues?.[0]?.value;
    const count = r.metricValues?.[0]?.value;
    const users = r.metricValues?.[1]?.value;
    console.log(`- ${ev}: ${count} events (${users} users)`);
  }
}

analyzePages().catch(console.error);
