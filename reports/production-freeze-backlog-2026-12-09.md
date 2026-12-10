# FSI Digital — Production Freeze Backlog & Operational Closure Record

**Date:** 2026-12-09  
**Approved Production Baseline:** Commit `f8c20548` · Cloud Run revision `fsi-web-00028-76x` (`2 vCPU`, `2 GiB`, `concurrency=25`, `max-instances=5`, `DISABLE_REDIS=true`)  
**Status:** Development Phase **CLOSED**. Operational Mode: **Production Stability, Passive Monitoring, Controlled SEO Recovery & Commercial Execution**.

---

## 1. Completed Data Integrity Action (No Production Code Mutation)

Before the strict freeze took effect, the `4` historical PayPal orders in the `Product Purchases` Google Sheet missing `Currency`, `Provider Capture ID`, and `Payment Status` were reconciled read-only against the live PayPal Orders v2 API (`scratch/product-purchases-backup-*.json` preserved prior to backfill):

| Sheet Row | PayPal Order ID | Verified Capture ID | Currency | Gross (USD) | PayPal Fee (USD) | Net Proceeds After Fees (USD) |
| --- | --- | --- | --- | ---: | ---: | ---: |
| 6 | `3S518103MR493542J` | `5HW250379E504901R` | `USD` | \$49.00 | \$2.90 | \$46.10 |
| 7 | `6LU31970NG3464453` | `4G517182TS663182K` | `USD` | \$19.00 | \$1.34 | \$17.66 |
| 8 | `0U3930093L744772K` | `6UL25546GS2636257` | `USD` | \$19.00 | \$1.34 | \$17.66 |
| 9 | `6B784594LT354905D` | `99489559K2500835N` | `USD` | \$19.00 | \$1.34 | \$17.66 |

- **Reconciled All-Time Total (`10` Completed Captures):** **\$400.00** gross · **\$24.32** PayPal fees · **\$375.68** net proceeds after fees *(net proceeds after payment processing fees, not business profit)* · **\$0.00** refunded · `8` unique Sheet delivery emails across those `10` orders.
- **Rolling 30-Day Total:** **\$19.00** gross · **\$1.34** PayPal fee · **\$17.66** net proceeds (`0X098850K29849608`).
- **Audit Trail Preserved:** Historical synthetic (`Rows 2–5`, `10–15`) and failed verification (`Row 17`: `8W3486883X1550827`, `verification_failed`) rows remain untouched in Google Sheets (`0` counted in verified revenue).

---

## 2. Observed Passive Infrastructure & Commercial Baseline (Read-Only)

### Cloud Run Utilization & Cost Snapshot (7-Day Window)

| Revision | Memory P50 / P95 / P99 (Max Bucket) | OOMs | Requests | 429 / 5xx | 404 | Cold Starts (Avg) | Billable Time (Est. Pre-Free-Tier Cost) |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| `fsi-web-00026-cd5` | `66.5%` / `85.5%` / `88.5%` (`101%`) | 3 (`2026-12-08`) | 142,347 | 0 / 0 | 5,128 | 5 (`1,121.3 ms`) | `10,353.7 s` (`\$0.5487`) |
| `fsi-web-00027-n9w` | `23.5%` / `73.5%` / `75.5%` (`80%`) | 0 | 34,084 | 0 / 0 | 923 | 11 (`1,159.8 ms`) | `2,861.1 s` (`\$0.1516`) |
| `fsi-web-00028-76x` | `24.5%` / `38.5%` / `48.5%` (`48%`) | 0 | 5,566 | 0 / 0 | 72 | 2 (`1,109.2 ms`) | `674.9 s` (`\$0.0358`) |

- Last 24h logs on `fsi-web-00028-76x`: `0` OOMs, `1` HTTP 400 on `/api/products/purchase`, and `10` `NoFallbackError` ERROR traces on dynamic 404 lookups.
- Cost formula used: `2 vCPU × $0.000024/s + 2 GiB × $0.0000025/s = $0.000053/instance-s`.

### Commercial & Integrity Snapshot (`report:commercial-integrity --days=14`, Run `2026-12-08T23:30:04Z`)

- `12,898` human sessions · `501` organic search sessions · `353` suspected bot sessions · `61` calculator completes · `8` clean lead submissions (`2` quarantined for review, `1` high-confidence bot blocked) · `0` verified 14d checkouts/purchases.
- Active untouched pilots: **Single-Calculator (`25` treatment / `25` control)** and **Lead Magnet (`5` treatment / `5` control blog/guide pages)**.
- Clean workspace guards verified on `f8c20548`: `git diff --stat` empty, `npx tsc --noEmit` exited `0`, `npm run check:architecture` passed (`0` legacy references).

---

## 3. Documented Non-Critical Backlog (Deferred Under CEO Freeze)

All code/infrastructure items below were identified without altering production (`fsi-web-00028-76x`) and are formally held until explicit CEO authorization or a confirmed production incident:

1. **Golden Master Read-Only Diff (`npm run test:golden-master` — `316` leaf diffs across `8dcf2cf2..HEAD`):**
   - Frozen engine (`lib/engine/`) & `lib/engine/golden-master-chintan.json` kept unmodified.
   - Observed deltas from earlier dataset/profile commits: `evaluatedCount` (`117 -> 127`), `excludedCount` (`114 -> 123`), `conditionalCount` (`0 -> 1`: `bdc-growth-loan`, `commercialScore: 52`, `48% Profile Fit`), `profile.country: "Canada"`, `3` regulatory updates (`cdap`, `alberta-innovation-grant`, `usda-reap`), and `8` US exclusions + `csbfp`.
2. **PayPal Client-ID Hardcoded Fallbacks & Sandbox Blockers:**
   - Hardcoded live fallback client ID (`ATiNAr...`) remains present in `lib/payments/paypal-sdk-client.ts`, `components/products/StandaloneCheckout.tsx`, `app/portfolio/PortfolioClient.tsx`, `app/consultation/ConsultationClient.tsx`, and `app/partners/checkout/page.tsx` (`NEXT_PUBLIC_PAYPAL_CLIENT_ID` is populated in Cloud Build).
   - Isolated E2E Sandbox verification remains blocked on `5` missing owner credentials (`SANDBOX_GOOGLE_SHEET_ID`, `PAYPAL_SANDBOX_CLIENT_ID`, `PAYPAL_SANDBOX_CLIENT_SECRET`, `PAYPAL_SANDBOX_WEBHOOK_ID`, `SANDBOX_TEST_RECIPIENT_EMAIL`).
3. **Unbounded Google Sheets Read Ranges & Dashboard Fee Display:**
   - Chronological log sheets (`Growth Action Events` `159,361` rows; `Funnel Events` `140,332` rows) are currently downloaded in full by `getGrowthActionEvents`, `getTelemetryEvents`, and `readOperationalRows` prior to timestamp filtering. Hold until memory or quota pressure recurs.
   - Admin views (`app/admin/dashboard/page.tsx`, `app/admin/growth-os/page.tsx`, `app/api/admin/fulfillment-audit/route.ts`) now read the backfilled `\$400.00` total cleanly via Sheet `Provider Capture ID`s, while PayPal processing fee (`\$24.32`), net-proceeds-after-fees (`\$375.68`), and expanded synthetic/failed counts remain unrendered in UI.
4. **Cloud Run Deploy Defaults & CDN HTML Cache TTLs:**
   - `scripts/deploy-cloud-run.mjs` still specifies `--concurrency '80'` as default; any future SEO deployment via script should explicitly keep `--concurrency 25` (`fsi-web-00028-76x` live setting).
   - `next.config.mjs` sets `s-maxage=3600, stale-while-revalidate=86400` on `/grants/:path*`, `/blog/:path*`, `/usa/:path*`, `/canada/:path*` without an explicit `/_next/static/:path*` immutable header or deploy cache purge, creating a temporary stale-chunk `404` window on new deploys.
5. **Upstash Redis (`DISABLE_REDIS=true`):**
   - Live cluster remains disabled from Cloud Run (`DBSIZE: 226,254`, `maxmemory: 64.000MB`, `maxmemory_policy: noeviction`, sampled `fsi:growthos:v1:event:*` keys holding `51.8–95.7` day remaining TTLs; `runs` ZCARD `1,216`, `events:critical` ZCARD `503`). Configuration remains unchanged per CEO directive.
6. **Non-Critical Routing, Test Drift & Static Asset Defects:**
   - `/usa/south-dakota` renders a link to `/grants/sd` which returns `404` (South Dakota lacks a pSEO province directory).
   - `22` archive/state blog files under `lib/data/blog-posts/` and `lib/data/blogMetadata.json` reference missing `/images/blog/*-theme.png` paths.
   - `10` dynamic routes export `dynamicParams = false`, producing Next.js `NoFallbackError` traces on unknown slug `404` requests.
   - `scripts/verify-search-distribution-cohort.ts` still asserts `9` cohort routes and legacy Norfolk/Raleigh/Erie inline titles removed in commits `15827e96` and `1e26c903` (authoritative `SEARCH_DISTRIBUTION_COHORT_PATHS` contains `3` SBIR blog routes).
   - Bing Webmaster Tools batch-mode warning status cannot be verified via local credentials; live ownership file `/9f2d760a190decd61c5ea57bab9f5d7b.txt` is verified accessible and `58/58` Phase 1–3 + cohort URLs returned canonical `HTTP 200`.

---

## 4. Authorized Forward Queue

1. **Controlled SEO Recovery (`Section 4`):** Continue Day 7 / Day 14 / Day 28 GSC indexation monitoring on the `55` remediated URLs in `reports/seo-recovery-cohorts-baseline.json` (`58/58` live HTTP `200` canonical verified), and advance authorized cohorts across the `614` remaining unindexed clean URLs (`reports/phase3-reconciliation-and-baseline.md`). Optionally schedule fixing `/grants/sd` and the `22` missing blog post theme images only if explicitly prioritized within an SEO cohort release.
2. **Passive Monitoring (`Section 7`):** Monitor Cloud Run memory/5xx/cost, clean leads, and PayPal collections via existing logs and `npm run report:commercial-integrity`.
3. **Commercial Execution (`Section 8`):** Prioritize B2B lead partnerships, sponsored publishing, digital product conversions, and existing customer reactivation.
