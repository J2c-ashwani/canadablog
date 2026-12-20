import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

if (fs.existsSync(path.resolve(process.cwd(), '.env.local'))) {
  dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
} else {
  dotenv.config();
}

import { google } from 'googleapis';
import gKey from '../google-credentials.json';
import { getAllPurchases } from '../lib/products/purchase-store';
import { SubscriberRepository } from '../lib/leads/SubscriberRepository';

async function main() {
  console.log('================================================================');
  console.log('   FSI DIGITAL — MASTER BUSINESS INTELLIGENCE AUDIT LEDGER      ');
  console.log('================================================================');

  const sheetId = process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const sheetsClientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL || gKey.client_email;
  const sheetsPrivateKey = (process.env.GOOGLE_SHEETS_PRIVATE_KEY || gKey.private_key)?.replace(/\\n/g, '\n');

  const sheetsAuth = new google.auth.JWT({
    email: sheetsClientEmail,
    key: sheetsPrivateKey,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly']
  });

  const sheets = google.sheets({ version: 'v4', auth: sheetsAuth });

  // 1. Audit Product Purchases Tab
  console.log('\n--- 1. AUDITING GOOGLE SHEETS: "Product Purchases" TAB ---');
  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "'Product Purchases'!A1:Z50"
    });
    const rows = res.data.values || [];
    console.log(`Total rows in 'Product Purchases': ${rows.length}`);
    if (rows.length > 0) {
      console.log('Header:', rows[0]);
      rows.slice(1).forEach((r, idx) => {
        console.log(`Row ${idx+1}: PurchaseID: ${r[0]} | Email: ${r[1]} | Name: ${r[2]} | Product: ${r[3]} | Amount: $${r[4]} | PayPalOrder: ${r[5]} | Status: ${r[8]} | Created: ${r[7]}`);
      });
    }
  } catch (err: any) {
    console.error('Error fetching Product Purchases tab:', err.message);
  }

  // 2. Audit Membership Subscriptions & Payments
  console.log('\n--- 2. AUDITING "Membership Subscriptions" & "Membership Payments" TABS ---');
  try {
    const subsRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "'Membership Subscriptions'!A1:Z20"
    });
    console.log(`Rows in Membership Subscriptions: ${subsRes.data.values?.length || 0}`);
    if (subsRes.data.values && subsRes.data.values.length > 0) {
      console.log('Subscriptions Header:', subsRes.data.values[0]);
      subsRes.data.values.slice(1).forEach((r, i) => console.log(`Sub Row ${i+1}:`, r.slice(0, 8)));
    }

    const payRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "'Membership Payments'!A1:Z20"
    });
    console.log(`Rows in Membership Payments: ${payRes.data.values?.length || 0}`);
    if (payRes.data.values && payRes.data.values.length > 0) {
      console.log('Payments Header:', payRes.data.values[0]);
      payRes.data.values.slice(1).forEach((r, i) => console.log(`Pay Row ${i+1}:`, r.slice(0, 8)));
    }
  } catch (err: any) {
    console.error('Error fetching Membership tabs:', err.message);
  }

  // 3. Audit Payment Intents
  console.log('\n--- 3. AUDITING "Payment Intents" TAB ---');
  try {
    const intentsRes = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "'Payment Intents'!A1:Z30"
    });
    const iRows = intentsRes.data.values || [];
    console.log(`Total rows in Payment Intents: ${iRows.length}`);
    if (iRows.length > 0) {
      console.log('Header:', iRows[0]);
      iRows.slice(1, 15).forEach((r, idx) => {
        console.log(`Intent ${idx+1}: ID: ${r[0]} | Email: ${r[1]} | Product: ${r[2]} | Amount: $${r[3]} | Status: ${r[4]} | Created: ${r[5]}`);
      });
    }
  } catch (err: any) {
    console.error('Error fetching Payment Intents tab:', err.message);
  }

  // 4. Detailed Purchases via purchase-store
  console.log('\n--- 4. DETAILED PURCHASE STORE RECORD AUDIT ---');
  try {
    const purchases = await getAllPurchases();
    console.log(`Total Purchase Records in Store: ${purchases.length}`);
    let verifiedGrossUSD = 0;
    const buyers = new Set<string>();
    const byProduct: Record<string, { count: number; revenue: number }> = {};

    purchases.forEach((p, idx) => {
      const amt = parseFloat(p.amount) || 0;
      const isVerified = p.paymentStatus === 'provider_capture_verified' || p.status === 'completed' || p.status === 'COMPLETED';
      if (isVerified) {
        verifiedGrossUSD += amt;
        if (p.email) buyers.add(p.email.toLowerCase().trim());
        if (!byProduct[p.productId]) byProduct[p.productId] = { count: 0, revenue: 0 };
        byProduct[p.productId].count++;
        byProduct[p.productId].revenue += amt;
      }
      console.log(`[${idx+1}] ID: ${p.purchaseId} | Email: ${p.email} | Name: ${p.name} | Product: ${p.productId} | Amount: $${p.amount} ${p.currency || 'USD'} | Status: ${p.status} | PayStatus: ${p.paymentStatus} | Delivery: ${p.deliveryStatus} | Created: ${p.createdAt}`);
    });

    console.log('\n--- Verified Revenue Summary ---');
    console.log(`Total Verified Gross Revenue: $${verifiedGrossUSD.toFixed(2)} USD`);
    console.log(`Unique Paying Customers: ${buyers.size}`);
    console.log('Breakdown by Product:', byProduct);
  } catch (err: any) {
    console.error('Error fetching purchase-store records:', err.message);
  }

  // 5. GSC Performance Audit (using gKey specifically)
  console.log('\n--- 5. GSC SEARCH PERFORMANCE (fsi-digital-indexing) ---');
  try {
    const gscAuth = new google.auth.JWT({
      email: gKey.client_email,
      key: gKey.private_key,
      scopes: ['https://www.googleapis.com/auth/webmasters.readonly']
    });
    const searchconsole = google.searchconsole({ version: 'v1', auth: gscAuth });
    const siteUrl = 'sc-domain:fsidigital.ca';

    const getDateStr = (daysAgo: number) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      return d.toISOString().split('T')[0];
    };

    const endDate = getDateStr(2);
    const windows = [
      { name: '7-Day', startDate: getDateStr(9), endDate },
      { name: '28-Day', startDate: getDateStr(30), endDate },
      { name: '90-Day', startDate: getDateStr(92), endDate }
    ];

    for (const w of windows) {
      const res = await searchconsole.searchanalytics.query({
        siteUrl,
        requestBody: {
          startDate: w.startDate,
          endDate: w.endDate,
          dimensions: []
        }
      });
      const row = res.data.rows?.[0];
      if (row) {
        console.log(`${w.name.padEnd(8)} (${w.startDate} to ${w.endDate}): Clicks=${String(row.clicks).padStart(3)} | Imp=${String(row.impressions).padStart(6)} | CTR=${((row.ctr||0)*100).toFixed(2)}% | AvgPos=${(row.position||0).toFixed(1)}`);
      }
    }

    // 28-day Category Analysis
    const pageRes = await searchconsole.searchanalytics.query({
      siteUrl,
      requestBody: {
        startDate: getDateStr(30),
        endDate,
        dimensions: ['page'],
        rowLimit: 5000
      }
    });

    const catStats: Record<string, { clicks: number; imp: number; pages: number }> = {
      'Blog Posts': { clicks: 0, imp: 0, pages: 0 },
      'Canada Provinces': { clicks: 0, imp: 0, pages: 0 },
      'USA States': { clicks: 0, imp: 0, pages: 0 },
      'Compare Hubs': { clicks: 0, imp: 0, pages: 0 },
      'MCA / Funding': { clicks: 0, imp: 0, pages: 0 },
      'Calculator Tool': { clicks: 0, imp: 0, pages: 0 },
      'Homepage / Core': { clicks: 0, imp: 0, pages: 0 },
      'Other': { clicks: 0, imp: 0, pages: 0 }
    };

    (pageRes.data.rows || []).forEach(r => {
      const page = (r.keys?.[0] || '').toLowerCase();
      let cat = 'Other';
      if (page.includes('/blog/')) cat = 'Blog Posts';
      else if (page.includes('/canada/') || page.includes('/canada-') || page.endsWith('/grants')) cat = 'Canada Provinces';
      else if (page.includes('/usa/')) cat = 'USA States';
      else if (page.includes('/compare')) cat = 'Compare Hubs';
      else if (page.includes('/mca') || page.includes('business-cash-advance') || page.includes('merchant-cash-advance')) cat = 'MCA / Funding';
      else if (page.includes('/calculator')) cat = 'Calculator Tool';
      else if (page === 'https://www.fsidigital.ca/' || page === 'https://fsidigital.ca/' || page.includes('/about') || page.includes('/contact')) cat = 'Homepage / Core';

      catStats[cat].clicks += r.clicks || 0;
      catStats[cat].imp += r.impressions || 0;
      catStats[cat].pages++;
    });

    console.log('\n--- 28-Day Performance by Category ---');
    for (const [cat, s] of Object.entries(catStats)) {
      const ctr = s.imp > 0 ? ((s.clicks / s.imp) * 100).toFixed(2) : '0.00';
      console.log(`[${cat.padEnd(18)}]: Clicks=${String(s.clicks).padStart(3)} | Imp=${String(s.imp).padStart(6)} | CTR=${ctr.padStart(6)}% | Pages=${s.pages}`);
    }

    // Top 10 Striking Distance Queries (Pos 4.0 - 12.0)
    const queryRes = await searchconsole.searchanalytics.query({
      siteUrl,
      requestBody: {
        startDate: getDateStr(30),
        endDate,
        dimensions: ['query'],
        rowLimit: 2000
      }
    });

    console.log('\n--- Top 15 Striking Distance Queries (Pos 4.0 - 12.0) ---');
    const striking = (queryRes.data.rows || [])
      .filter(r => (r.position || 0) >= 4.0 && (r.position || 0) <= 12.0 && (r.impressions || 0) >= 20)
      .sort((a, b) => (b.impressions || 0) - (a.impressions || 0))
      .slice(0, 15);

    striking.forEach(q => {
      console.log(`- "${q.keys?.[0]}" | Pos: ${(q.position||0).toFixed(1)} | Imp: ${q.impressions} | Clicks: ${q.clicks} | CTR: ${(((q.ctr||0)*100)).toFixed(2)}%`);
    });

    // Top 10 Pages by Clicks
    console.log('\n--- Top 10 Clicks Landing Pages ---');
    (pageRes.data.rows || [])
      .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
      .slice(0, 10)
      .forEach(p => {
        console.log(`- ${p.keys?.[0]} | Clicks: ${p.clicks} | Imp: ${p.impressions} | Pos: ${(p.position||0).toFixed(1)} | CTR: ${(((p.ctr||0)*100)).toFixed(2)}%`);
      });

  } catch (err: any) {
    console.error('Error querying Search Console:', err.message);
  }
}

main().catch(console.error);
