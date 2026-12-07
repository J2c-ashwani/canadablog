# FSI Digital — Verified Unindexed Inventory & Quality Audit

**Generated:** 2026-12-07T09:07:26.100Z  
**Total GSC URL Cache Inspected:** 1057 (891 fresh in this run)  
**Policy:** Zero already-indexed pages are included in remediation batches.

## 1. Exclusions (Already Indexed — DO NOT TOUCH)
- **Discovered Export Lists:** **133** URLs inside the Discovered coverage exports actually returned live GSC status `Submitted and indexed`.
- **Crawled Export Lists:** **50** URLs inside the Crawled coverage exports actually returned live GSC status `Submitted and indexed`.
- **Pilot URL Exclusion:** `/grants/ak/anchorage/retail` (one of the 5 `localGuide` pilots) returned `Submitted and indexed` on 2026-12-06/07 and must be restored/protected, not bulk-edited.

## 2. Confirmed Clean Live Unindexed Pool (HTTP 200, Canonical, Non-Redirect, Non-Noindex)
- **Total Clean Live Unindexed Audited:** **528**
  - `Crawled - currently not indexed`: **324**
  - `Discovered - currently not indexed`: **204**
- **Excluded Crawl/Redirect/Noindex Noise inside GSC Exports (not for content rewriting):**
  - Parameterized URLs (`/contact?service=...`, `/blog?category=...`, `/expert-insights?category=...`): **90** in `allAudited` (including **5** unencoded-space URLs returning `HTTP_0` in curl)
  - Redirects (301/308 legacy `-2025`, `-archive`, etc.): **60**
  - Non-canonical `http://` / apex host rows: **13**
  - Intentional `META_NOINDEX` / `HTTP_404` rows in audited pool: **18** `META_NOINDEX` filtered out prior to `allAudited` ranking (**1** `HTTP_404` in `summary.defectCounts`)

## 3. Verified Wrong / Corrupted / Country-Leaked Information (Clean Unindexed)
**Root-Cause Files Verified in Codebase:**
- `lib/data/stateDetails.ts` (`L179–182`, `L660–663`, `L1171–1172`): truncated currency strings (`"Up to K"` / `"Up to M"`) affecting California (`CalSEED`, `STEP Grant`), Texas (`Texas Enterprise Fund`, `Skills Development Fund`, `CPRIT Grants`, `Texas STEP`), and New York (`NYS Innovation VC Fund`, `Global NY Grant`).
- `lib/pseo-engine/local-city-context.ts` (`L224`, `L272`): bilingual US/Canada phrasing (`T4/W-2`, `CSBFP or SBA 7(a)/504`) rendered onto Canadian city/industry pages.
- `app/usa/[state]/page.tsx` (`L784`): sidebar widget on `/usa/[state]` pages links to `/blog/sred-tax-credits-vs-cdap-canadian-founders` (`SR&ED Tax Credits vs. CDAP: Complete Comparison for Canadian Founders`).
- `lib/data/programs.ts` (`L894–1068`): programmatic entries emit synthetic `https://www.gov.example/...` `officialWebsite` URLs.
- `app/grants/[province]/[city]/[industry]/page.tsx` (`L640` / fallback render): `/grants/dc/washington/technology` renders `<title>Grants Not Found</title>` (5 words) with HTTP `200` (Soft 404).

Listed below are **19** verified clean unindexed URLs affected by concrete wrong-information bugs (soft-404, US/Canada leakage, malformed titles, fake stats, `gov.example` URLs, or truncated `Up to K/M` currency from `stateDetails.ts`):

| URL | GSC Status | Editorial Words | Verified Defect |
| :--- | :--- | :---: | :--- |
| `/grants/qc/montreal/restaurants-hospitality` | Crawled - currently not indexed | 1145 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| `/grants/bc/burnaby/restaurants-hospitality` | Crawled - currently not indexed | 1160 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| `/grants/bc/chilliwack/technology` | Crawled - currently not indexed | 1130 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| `/blog/apply-usa-grants-2026` | Crawled - currently not indexed | 3553 | MALFORMED_TITLE_OR_BLUEPRINT_PLACEHOLDER, FABRICATED_STATS_OR_PERCENTAGES |
| `/blog/digital-transformation-2026` | Crawled - currently not indexed | 2885 | OUTDATED_OR_PAUSED_PROGRAM_NOT_MARKED, BROKEN_$15+_TITLE_PAUSED_CDAP_FAKE_STATS |
| `/programs/ca-clean-energy` | Crawled - currently not indexed | 563 | SYNTHETIC_GOV_EXAMPLE_URL |
| `/programs/wa-clean-energy` | Crawled - currently not indexed | 558 | SYNTHETIC_GOV_EXAMPLE_URL |
| `/programs/wa-tech-innovation` | Crawled - currently not indexed | 535 | SYNTHETIC_GOV_EXAMPLE_URL |
| `/usa/new-york/buffalo` | Crawled - currently not indexed | 783 | TRUNCATED_CURRENCY_UP_TO_K_M |
| `/grants/on/vaughan/technology` | Discovered - currently not indexed | 1117 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| `/grants/qc/saint-hyacinthe/technology` | Discovered - currently not indexed | 1110 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| `/grants/ca/san-francisco` | Crawled - currently not indexed | 689 | TRUNCATED_CURRENCY_UP_TO_K_M |
| `/grants/ny/rochester` | Crawled - currently not indexed | 612 | TRUNCATED_CURRENCY_UP_TO_K_M |
| `/grants/tx/dallas` | Crawled - currently not indexed | 617 | TRUNCATED_CURRENCY_UP_TO_K_M |
| `/grants/tx/el-paso` | Crawled - currently not indexed | 639 | TRUNCATED_CURRENCY_UP_TO_K_M |
| `/grants/tx/lubbock` | Crawled - currently not indexed | 616 | TRUNCATED_CURRENCY_UP_TO_K_M |
| `/grants/dc/washington/technology` | Crawled - currently not indexed | 5 | SOFT_404_HTTP_200 |
| `/usa/california/los-angeles` | Discovered - currently not indexed | 567 | TRUNCATED_CURRENCY_UP_TO_K_M |
| `/usa/new-york/new-york-city` | Discovered - currently not indexed | 836 | TRUNCATED_CURRENCY_UP_TO_K_M |

## 4. Confirmed Thin Pages (< 700 Editorial Words or < 900 Body Words, Clean Unindexed)
Total verified Thin clean unindexed pages audited: **89**

| URL | GSC Status | Lost Clicks | Editorial Words | Body Words |
| :--- | :--- | :---: | :---: | :---: |
| `/grants/nl/mount-pearl/women-entrepreneurs` | Crawled - currently not indexed | 3 | 443 | 1122 |
| `/grants/ns/halifax/veterans` | Crawled - currently not indexed | 3 | 415 | 1054 |
| `/blog/sred-tax-credits-2026` | Discovered - currently not indexed | 0 | 877 | 877 |
| `/programs/ca-clean-energy` | Crawled - currently not indexed | 0 | 563 | 563 |
| `/programs/wa-clean-energy` | Crawled - currently not indexed | 0 | 558 | 558 |
| `/programs/wa-tech-innovation` | Crawled - currently not indexed | 0 | 535 | 535 |
| `/usa/new-mexico/albuquerque` | Crawled - currently not indexed | 0 | 518 | 518 |
| `/usa/nevada/las-vegas` | Crawled - currently not indexed | 0 | 516 | 516 |
| `/usa/tennessee/chattanooga` | Crawled - currently not indexed | 0 | 514 | 514 |
| `/usa/rhode-island/newport` | Crawled - currently not indexed | 0 | 488 | 488 |
| `/usa/nebraska/lincoln` | Crawled - currently not indexed | 0 | 517 | 517 |
| `/usa/maryland/baltimore` | Crawled - currently not indexed | 0 | 532 | 532 |
| `/usa/kentucky/lexington` | Crawled - currently not indexed | 0 | 541 | 541 |
| `/usa/massachusetts/worcester` | Crawled - currently not indexed | 0 | 537 | 537 |
| `/usa/vermont/montpelierbarre` | Crawled - currently not indexed | 0 | 517 | 517 |
| `/usa/tennessee/nashville` | Crawled - currently not indexed | 0 | 529 | 529 |
| `/usa/new-york/buffalo` | Crawled - currently not indexed | 0 | 783 | 783 |
| `/canada/agriculture-startup-funding` | Crawled - currently not indexed | 0 | 667 | 667 |
| `/guides/apply-youth-entrepreneurship-funding` | Crawled - currently not indexed | 0 | 834 | 834 |
| `/usa/oklahoma/tulsa` | Crawled - currently not indexed | 0 | 522 | 522 |
| `/grants/ab/red-deer` | Crawled - currently not indexed | 0 | 375 | 375 |
| `/grants/bc/vancouver` | Crawled - currently not indexed | 0 | 357 | 357 |
| `/grants/ca/san-francisco` | Crawled - currently not indexed | 0 | 689 | 689 |
| `/grants/co/colorado-springs` | Crawled - currently not indexed | 0 | 578 | 578 |
| `/grants/ga` | Crawled - currently not indexed | 0 | 634 | 634 |
| `/grants/in` | Crawled - currently not indexed | 0 | 602 | 602 |
| `/grants/ma/boston` | Crawled - currently not indexed | 0 | 544 | 544 |
| `/grants/mi/detroit` | Crawled - currently not indexed | 0 | 552 | 552 |
| `/grants/mn/minneapolis` | Crawled - currently not indexed | 0 | 514 | 514 |
| `/grants/nb/saint-john` | Crawled - currently not indexed | 0 | 350 | 350 |
| `/grants/nc/raleigh` | Crawled - currently not indexed | 0 | 578 | 578 |
| `/grants/ne/omaha` | Crawled - currently not indexed | 0 | 471 | 471 |
| `/grants/ny/rochester` | Crawled - currently not indexed | 0 | 612 | 612 |
| `/grants/ok/tulsa` | Crawled - currently not indexed | 0 | 508 | 508 |
| `/grants/or/portland` | Crawled - currently not indexed | 0 | 492 | 492 |
| `/grants/pa` | Crawled - currently not indexed | 0 | 655 | 655 |
| `/grants/tn/memphis` | Crawled - currently not indexed | 0 | 502 | 502 |
| `/grants/tx` | Crawled - currently not indexed | 0 | 803 | 803 |
| `/grants/tx/dallas` | Crawled - currently not indexed | 0 | 617 | 617 |
| `/grants/tx/el-paso` | Crawled - currently not indexed | 0 | 639 | 639 |
| `/grants/tx/lubbock` | Crawled - currently not indexed | 0 | 616 | 616 |
| `/grants/dc/washington/technology` | Crawled - currently not indexed | 0 | 5 | 5 |
| `/download/washington-tech-guide` | Discovered - currently not indexed | 0 | 668 | 668 |
| `/get-started` | Discovered - currently not indexed | 0 | 215 | 215 |
| `/retail-business-funding` | Discovered - currently not indexed | 0 | 232 | 232 |
| `/usa/arkansas/bentonville` | Discovered - currently not indexed | 0 | 483 | 483 |
| `/usa/alabama/mobile` | Discovered - currently not indexed | 0 | 512 | 512 |
| `/usa/arkansas/little-rock` | Discovered - currently not indexed | 0 | 502 | 502 |
| `/usa/delaware/newark` | Discovered - currently not indexed | 0 | 513 | 513 |
| `/usa/florida/miami` | Discovered - currently not indexed | 0 | 748 | 748 |
| `/usa/iowa/ames` | Discovered - currently not indexed | 0 | 517 | 517 |
| `/usa/kentucky/bowling-green` | Discovered - currently not indexed | 0 | 540 | 540 |
| `/usa/minnesota/rochester` | Discovered - currently not indexed | 0 | 519 | 519 |
| `/usa/montana/missoula` | Discovered - currently not indexed | 0 | 516 | 516 |
| `/usa/rhode-island/providence` | Discovered - currently not indexed | 0 | 501 | 501 |
| `/usa/virginia/arlington-alexandria` | Discovered - currently not indexed | 0 | 536 | 536 |
| `/usa/illinois/peoria` | Discovered - currently not indexed | 0 | 575 | 575 |
| `/usa/alaska/juneau` | Discovered - currently not indexed | 0 | 605 | 605 |
| `/usa/west-virginia/charleston` | Discovered - currently not indexed | 0 | 492 | 492 |
| `/usa/kentucky/louisville` | Discovered - currently not indexed | 0 | 531 | 531 |
| `/usa/california/los-angeles` | Discovered - currently not indexed | 0 | 567 | 567 |
| `/usa/washington/seattle` | Discovered - currently not indexed | 0 | 536 | 536 |
| `/usa/idaho/boise` | Discovered - currently not indexed | 0 | 534 | 534 |
| `/usa/wisconsin/milwaukee` | Discovered - currently not indexed | 0 | 535 | 535 |
| `/usa/south-carolina/greenville` | Discovered - currently not indexed | 0 | 522 | 522 |
| `/guides/women-entrepreneurship-loan-fund-guide` | Discovered - currently not indexed | 0 | 878 | 878 |
| `/usa/north-carolina/charlotte` | Discovered - currently not indexed | 0 | 539 | 539 |
| `/usa/delaware/dover` | Discovered - currently not indexed | 0 | 500 | 500 |
| `/usa/idaho/coeur-dalene` | Discovered - currently not indexed | 0 | 512 | 512 |
| `/usa/maine/bangor` | Discovered - currently not indexed | 0 | 491 | 491 |
| `/usa/new-york/new-york-city` | Discovered - currently not indexed | 0 | 836 | 836 |
| `/usa/nebraska/omaha` | Discovered - currently not indexed | 0 | 514 | 514 |
| `/usa/utah/lehi` | Discovered - currently not indexed | 0 | 483 | 483 |
| `/usa/hawaii/honolulu` | Discovered - currently not indexed | 0 | 492 | 492 |
| `/usa/hawaii/kahului` | Discovered - currently not indexed | 0 | 490 | 490 |
| `/usa/georgia/savannah` | Discovered - currently not indexed | 0 | 536 | 536 |
| `/usa/south-carolina/charleston` | Discovered - currently not indexed | 0 | 522 | 522 |
| `/usa/kansas/manhattan-junction-city` | Discovered - currently not indexed | 0 | 545 | 545 |
| `/usa/montana/billings` | Discovered - currently not indexed | 0 | 518 | 518 |
| `/usa/florida/orlando` | Discovered - currently not indexed | 0 | 749 | 749 |
| `/usa/north-dakota/fargo` | Discovered - currently not indexed | 0 | 497 | 497 |
| `/usa/south-carolina/columbia` | Discovered - currently not indexed | 0 | 523 | 523 |
| `/usa/illinois/chicago` | Discovered - currently not indexed | 0 | 585 | 585 |
| `/grants/al/mobile` | Discovered - currently not indexed | 0 | 503 | 503 |
| `/grants/az/chandler-tempe` | Discovered - currently not indexed | 0 | 588 | 588 |
| `/grants/on` | Discovered - currently not indexed | 0 | 669 | 669 |
| `/grants/on/thunder-bay/retail` | Discovered - currently not indexed | 0 | 518 | 1307 |
| `/grants/or/hillsboro-washington-county` | Discovered - currently not indexed | 0 | 558 | 558 |
| `/grants/wy/jackson` | Discovered - currently not indexed | 0 | 478 | 478 |

## 5. Confirmed High-Boilerplate Pages (~80-90% Shared Template / Comparison Table Placeholder)
- **Non-`/grants` Boilerplate (`/blog`, `/guides`, `/partners`):** **58**
- **PSEO `/grants/[province]/[city]/[industry]` Boilerplate:** **357**

### 5A. Non-`/grants` Boilerplate URLs (58)
| URL | GSC Status | Editorial Words | Class |
| :--- | :--- | :---: | :--- |
| `/blog/apply-usa-grants-2026` | Crawled - currently not indexed | 3553 | BOILERPLATE |
| `/blog/canada-manufacturing-industry-grants-guide` | Crawled - currently not indexed | 1246 | BOILERPLATE |
| `/blog/canada-regional-development-2026` | Crawled - currently not indexed | 2304 | BOILERPLATE |
| `/blog/digital-transformation-2026` | Crawled - currently not indexed | 2885 | BOILERPLATE |
| `/blog/clean-technology-2026` | Crawled - currently not indexed | 1789 | BOILERPLATE |
| `/blog/canada-hiring-training-grants-guide` | Crawled - currently not indexed | 1343 | BOILERPLATE |
| `/blog/development-proof-concept-funding-canada` | Crawled - currently not indexed | 1548 | BOILERPLATE |
| `/blog/women-social-enterprise-grants-canada` | Crawled - currently not indexed | 2046 | BOILERPLATE |
| `/blog/canada-clean-technology-environment-grants-guide` | Discovered - currently not indexed | 1461 | BOILERPLATE |
| `/blog/atlantic-canada-innovation-grants` | Discovered - currently not indexed | 1374 | BOILERPLATE |
| `/blog/indigenous-women-business-grants-canada` | Discovered - currently not indexed | 2366 | BOILERPLATE |
| `/blog/irap-industrial-research-assistance-program-innovation` | Discovered - currently not indexed | 1182 | BOILERPLATE |
| `/blog/ontario-women-business-grants` | Discovered - currently not indexed | 1512 | BOILERPLATE |
| `/blog/women-clean-technology-grants-canada` | Discovered - currently not indexed | 2238 | BOILERPLATE |
| `/blog/canada-advanced-manufacturing-innovation-grants` | Discovered - currently not indexed | 1299 | BOILERPLATE |
| `/blog/industry-specific-business-grants-guide` | Discovered - currently not indexed | 1828 | BOILERPLATE |
| `/blog/canada-growth-expansion-grants-guide` | Discovered - currently not indexed | 1617 | BOILERPLATE |
| `/blog/bc-business-grants-2026` | Discovered - currently not indexed | 1337 | BOILERPLATE |
| `/blog/canada-agri-food-technology-innovation-grants` | Discovered - currently not indexed | 1130 | BOILERPLATE |
| `/blog/canada-export-development-grants-guide` | Discovered - currently not indexed | 1201 | BOILERPLATE |
| `/blog/atlantic-business-grants-2026` | Discovered - currently not indexed | 3001 | BOILERPLATE |
| `/blog/green-business-funding` | Discovered - currently not indexed | 2890 | BOILERPLATE |
| `/partners/usda-grant-leads` | Crawled - currently not indexed | 1176 | BOILERPLATE |
| `/blog/top-10-no-equity-grants-black-female-entrepreneurs` | Crawled - currently not indexed | 1231 | BOILERPLATE |
| `/guides/california-loan-guarantee-guide` | Crawled - currently not indexed | 902 | BOILERPLATE |
| `/blog/ontario-government-business-grants` | Crawled - currently not indexed | 2044 | BOILERPLATE |
| `/blog/veterans-business-grants-2026` | Crawled - currently not indexed | 1479 | BOILERPLATE |
| `/blog/alberta-women-business-grants` | Crawled - currently not indexed | 1302 | BOILERPLATE |
| `/blog/california-business-grants-2026` | Crawled - currently not indexed | 2796 | BOILERPLATE |
| `/guides/canada-agri-food-funding-guide` | Crawled - currently not indexed | 911 | BOILERPLATE |
| `/blog/software-saas-startup-grants` | Crawled - currently not indexed | 1423 | BOILERPLATE |
| `/guides/apply-federal-grants` | Crawled - currently not indexed | 1224 | BOILERPLATE |
| `/blog/quebec-women-business-grants` | Crawled - currently not indexed | 1307 | BOILERPLATE |
| `/blog/ontario-innovation-grants` | Crawled - currently not indexed | 1312 | BOILERPLATE |
| `/blog/new-york-tech-programs` | Crawled - currently not indexed | 1851 | BOILERPLATE |
| `/blog/sba-loans-grants-guide` | Crawled - currently not indexed | 1800 | BOILERPLATE |
| `/blog/bc-small-business-grants-guide` | Crawled - currently not indexed | 977 | BOILERPLATE |
| `/blog/edc-women-trade-export-financing` | Crawled - currently not indexed | 1397 | BOILERPLATE |
| `/blog/bdc-women-entrepreneurs-financing` | Crawled - currently not indexed | 1522 | BOILERPLATE |
| `/blog/sbir-sttr-complete-guide` | Crawled - currently not indexed | 1892 | BOILERPLATE |
| `/blog/british-columbia-government-business-grants` | Discovered - currently not indexed | 2089 | BOILERPLATE |
| `/blog/british-columbia-innovation-grants` | Discovered - currently not indexed | 1380 | BOILERPLATE |
| `/blog/canada-employment-workforce-training-grants-guide` | Discovered - currently not indexed | 1217 | BOILERPLATE |
| `/blog/q1-2026-grant-deadlines` | Discovered - currently not indexed | 2008 | BOILERPLATE |
| `/blog/sba-disaster-relief-loans-guide` | Discovered - currently not indexed | 2122 | BOILERPLATE |
| `/blog/sred-scientific-research-experimental-development` | Discovered - currently not indexed | 1658 | BOILERPLATE |
| `/blog/state-local-business-grants-guide` | Discovered - currently not indexed | 2029 | BOILERPLATE |
| `/blog/youth-entrepreneurship-canada-funding` | Discovered - currently not indexed | 1036 | BOILERPLATE |
| `/blog/rural-business-development-2026` | Discovered - currently not indexed | 2312 | BOILERPLATE |
| `/blog/manitoba-business-grants-2026` | Discovered - currently not indexed | 1347 | BOILERPLATE |
| `/blog/small-business-grants-complete-guide` | Discovered - currently not indexed | 1684 | BOILERPLATE |
| `/blog/pennsylvania-innovation-2026` | Discovered - currently not indexed | 3299 | BOILERPLATE |
| `/blog/wbdc-equity-match-grant-women` | Discovered - currently not indexed | 1390 | BOILERPLATE |
| `/blog/michigan-manufacturing-renaissance-2026` | Discovered - currently not indexed | 3146 | BOILERPLATE |
| `/blog/territories-small-business-grants-guide` | Discovered - currently not indexed | 1248 | BOILERPLATE |
| `/blog/women-entrepreneurship-fund-canada` | Discovered - currently not indexed | 1614 | BOILERPLATE |
| `/blog/state-women-business-programs-guide` | Discovered - currently not indexed | 1013 | BOILERPLATE |
| `/blog/doe-clean-tech-2026` | Discovered - currently not indexed | 3328 | BOILERPLATE |

### 5B. Top 60 PSEO `/grants/[p]/[c]/[i]` Boilerplate URLs (Out of 357 Verified Unindexed)
| URL | GSC Status | Lost Clicks | Editorial Words | Notes |
| :--- | :--- | :---: | :---: | :--- |
| `/grants/qc/montreal/restaurants-hospitality` | Crawled - currently not indexed | 2 | 1145 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| `/grants/bc/burnaby/restaurants-hospitality` | Crawled - currently not indexed | 1 | 1160 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| `/grants/bc/chilliwack/technology` | Crawled - currently not indexed | 1 | 1130 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| `/grants/oh/columbus/women-entrepreneurs` | Crawled - currently not indexed | 2 | 1073 | Shared PSEO boilerplate |
| `/grants/oh/cincinnati/women-entrepreneurs` | Crawled - currently not indexed | 2 | 1072 | Shared PSEO boilerplate |
| `/grants/wa/seattle/education` | Crawled - currently not indexed | 2 | 1093 | Shared PSEO boilerplate |
| `/grants/mo/st-louis/minority-owned` | Crawled - currently not indexed | 2 | 1077 | Shared PSEO boilerplate |
| `/grants/fl/port-st-lucie/women-entrepreneurs` | Crawled - currently not indexed | 2 | 1201 | Shared PSEO boilerplate |
| `/grants/on/toronto/retail` | Crawled - currently not indexed | 2 | 1145 | Shared PSEO boilerplate |
| `/grants/qc/montreal/education` | Crawled - currently not indexed | 2 | 1126 | Shared PSEO boilerplate |
| `/grants/ma/boston-cambridge/arts-entertainment` | Crawled - currently not indexed | 2 | 1188 | Shared PSEO boilerplate |
| `/grants/mi/ann-arbor/construction` | Crawled - currently not indexed | 2 | 1139 | Shared PSEO boilerplate |
| `/grants/sk/saskatoon/minority-owned` | Crawled - currently not indexed | 2 | 1141 | Shared PSEO boilerplate |
| `/grants/bc/chilliwack/education` | Crawled - currently not indexed | 2 | 1098 | Shared PSEO boilerplate |
| `/grants/ca/los-angeles/veterans` | Crawled - currently not indexed | 1 | 1143 | Shared PSEO boilerplate |
| `/grants/az/chandler/retail` | Crawled - currently not indexed | 1 | 1085 | Shared PSEO boilerplate |
| `/grants/co/lakewood/retail` | Crawled - currently not indexed | 1 | 1155 | Shared PSEO boilerplate |
| `/grants/mn/minneapolis/women-entrepreneurs` | Crawled - currently not indexed | 1 | 1041 | Shared PSEO boilerplate |
| `/grants/qc/montreal/non-profits` | Crawled - currently not indexed | 1 | 1153 | Shared PSEO boilerplate |
| `/grants/ca/san-diego/agriculture` | Crawled - currently not indexed | 1 | 1170 | Shared PSEO boilerplate |
| `/grants/il/chicago/technology` | Crawled - currently not indexed | 1 | 1125 | Shared PSEO boilerplate |
| `/grants/ca/san-diego/veterans` | Crawled - currently not indexed | 1 | 1153 | Shared PSEO boilerplate |
| `/grants/fl/tampa/restaurants-hospitality` | Crawled - currently not indexed | 1 | 1130 | Shared PSEO boilerplate |
| `/grants/ny/syracuse/non-profits` | Crawled - currently not indexed | 1 | 1216 | Shared PSEO boilerplate |
| `/grants/ab/calgary/education` | Crawled - currently not indexed | 1 | 1117 | Shared PSEO boilerplate |
| `/grants/il/chicago/healthcare` | Crawled - currently not indexed | 1 | 1129 | Shared PSEO boilerplate |
| `/grants/mo/st-louis/arts-entertainment` | Crawled - currently not indexed | 1 | 1071 | Shared PSEO boilerplate |
| `/grants/co/colorado-springs/veterans` | Crawled - currently not indexed | 1 | 1091 | Shared PSEO boilerplate |
| `/grants/ga/columbus-ga/women-entrepreneurs` | Crawled - currently not indexed | 1 | 1179 | Shared PSEO boilerplate |
| `/grants/ma/boston/restaurants-hospitality` | Crawled - currently not indexed | 1 | 1138 | Shared PSEO boilerplate |
| `/grants/tx/austin/veterans` | Crawled - currently not indexed | 1 | 1146 | Shared PSEO boilerplate |
| `/grants/ab/calgary/construction` | Crawled - currently not indexed | 1 | 1170 | Shared PSEO boilerplate |
| `/grants/ar/little-rock/veterans` | Crawled - currently not indexed | 1 | 1001 | Shared PSEO boilerplate |
| `/grants/mi/detroit/arts-entertainment` | Crawled - currently not indexed | 1 | 1087 | Shared PSEO boilerplate |
| `/grants/ns/sydney/women-entrepreneurs` | Crawled - currently not indexed | 1 | 1110 | Shared PSEO boilerplate |
| `/grants/ca/san-diego/restaurants-hospitality` | Crawled - currently not indexed | 1 | 1219 | Shared PSEO boilerplate |
| `/grants/tn/nashville/arts-entertainment` | Crawled - currently not indexed | 1 | 1051 | Shared PSEO boilerplate |
| `/grants/ar/bentonville/veterans` | Crawled - currently not indexed | 1 | 984 | Shared PSEO boilerplate |
| `/grants/tx/san-antonio/retail` | Crawled - currently not indexed | 1 | 1208 | Shared PSEO boilerplate |
| `/grants/ut/st-george/retail` | Crawled - currently not indexed | 1 | 1024 | Shared PSEO boilerplate |
| `/grants/ca/bakersfield/minority-owned` | Crawled - currently not indexed | 1 | 1275 | Shared PSEO boilerplate |
| `/grants/sk/saskatoon/agriculture` | Crawled - currently not indexed | 1 | 1147 | Shared PSEO boilerplate |
| `/grants/ma/boston/education` | Crawled - currently not indexed | 1 | 1133 | Shared PSEO boilerplate |
| `/grants/nc/charlotte/healthcare` | Crawled - currently not indexed | 1 | 1134 | Shared PSEO boilerplate |
| `/grants/tx/corpus-christi/non-profits` | Crawled - currently not indexed | 1 | 1210 | Shared PSEO boilerplate |
| `/grants/ga/sandy-springs/minority-owned` | Crawled - currently not indexed | 1 | 1258 | Shared PSEO boilerplate |
| `/grants/ny/syracuse/retail` | Crawled - currently not indexed | 1 | 1219 | Shared PSEO boilerplate |
| `/grants/or/eugene/minority-owned` | Crawled - currently not indexed | 1 | 1061 | Shared PSEO boilerplate |
| `/grants/tx/the-woodlands/logistics` | Crawled - currently not indexed | 1 | 1245 | Shared PSEO boilerplate |
| `/grants/md/baltimore/restaurants-hospitality` | Crawled - currently not indexed | 1 | 1065 | Shared PSEO boilerplate |
| `/grants/wy/cheyenne/women-entrepreneurs` | Crawled - currently not indexed | 1 | 999 | Shared PSEO boilerplate |
| `/grants/ny/albany/non-profits` | Crawled - currently not indexed | 1 | 1204 | Shared PSEO boilerplate |
| `/grants/ri/providence/construction` | Crawled - currently not indexed | 1 | 1026 | Shared PSEO boilerplate |
| `/grants/tx/denton/agriculture` | Crawled - currently not indexed | 1 | 1178 | Shared PSEO boilerplate |
| `/grants/bc/vancouver/minority-owned` | Crawled - currently not indexed | 1 | 1191 | Shared PSEO boilerplate |
| `/grants/ca/huntington-beach/arts-entertainment` | Crawled - currently not indexed | 1 | 1269 | Shared PSEO boilerplate |
| `/grants/fl/tallahassee/veterans` | Crawled - currently not indexed | 1 | 1199 | Shared PSEO boilerplate |
| `/grants/nl/mount-pearl/non-profits` | Crawled - currently not indexed | 1 | 1110 | Shared PSEO boilerplate |
| `/grants/ny/new-rochelle/arts-entertainment` | Crawled - currently not indexed | 1 | 1274 | Shared PSEO boilerplate |
| `/grants/ny/rochester/women-entrepreneurs` | Crawled - currently not indexed | 1 | 1213 | Shared PSEO boilerplate |

## 6. Recommended Phase 1 Batch (10 Pages — All Confirmed Crawled, Zero Indexed Pages)
| # | URL | GSC Status | Lost Clicks | Current Editorial Words | Primary Issue |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | `/grants/nl/mount-pearl/women-entrepreneurs` | Crawled - currently not indexed | 3 | 443 | THIN_CONTENT |
| 2 | `/grants/ns/halifax/veterans` | Crawled - currently not indexed | 3 | 415 | THIN_CONTENT |
| 3 | `/grants/qc/montreal/restaurants-hospitality` | Crawled - currently not indexed | 2 | 1145 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| 4 | `/grants/bc/burnaby/restaurants-hospitality` | Crawled - currently not indexed | 1 | 1160 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| 5 | `/grants/bc/chilliwack/technology` | Crawled - currently not indexed | 1 | 1130 | US_TERMS_LEAKED_ON_CANADA_PAGE |
| 6 | `/grants/oh/columbus/women-entrepreneurs` | Crawled - currently not indexed | 2 | 1073 | BOILERPLATE |
| 7 | `/grants/oh/cincinnati/women-entrepreneurs` | Crawled - currently not indexed | 2 | 1072 | BOILERPLATE |
| 8 | `/grants/wa/seattle/education` | Crawled - currently not indexed | 2 | 1093 | BOILERPLATE |
| 9 | `/grants/mo/st-louis/minority-owned` | Crawled - currently not indexed | 2 | 1077 | BOILERPLATE |
| 10 | `/grants/fl/port-st-lucie/women-entrepreneurs` | Crawled - currently not indexed | 2 | 1201 | BOILERPLATE |