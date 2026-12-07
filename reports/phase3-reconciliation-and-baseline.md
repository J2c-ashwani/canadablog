# Phase 3 SEO Recovery — Inventory Reconciliation & Day-0 Baseline

**Generated:** 2026-12-07  
**Directive:** CEO Directive — Phase 3 SEO Recovery Approval (25 Verified Unindexed Targets Only)  
**Machine-Readable Baseline:** [seo-recovery-cohorts-baseline.json](file:///Users/ashwanikumar/Downloads/canadablog/reports/seo-recovery-cohorts-baseline.json)

---

## 1. Reconciliation: 614 Remaining Clean URLs vs. 586 Categorized Inventory

The delta of **28 URLs** (`614 - 586 = 28`) between the total clean unindexed inventory reported in the prior remediation report (**614**) and the 4-bucket prioritized table (**586**) is **100% accounted for by intermediate hub pages `/grants/[province]` and `/grants/[province]/[city]` (`grants_prov_or_city = 28`)**, which were held separate from city-industry leaf pages (`pseo_industry`).

Empirical verification against [unindexed-quality-and-defect-audit.json](file:///Users/ashwanikumar/Downloads/canadablog/reports/unindexed-quality-and-defect-audit.json) (`allAudited: 794` audited paths; `confirmedUnindexedAudited: 812` pre-dedup index count):

1. **Deductions for Non-Content / Redirected / Excluded Rows (`65` records):**
   - `Page with redirect`, `Blocked by robots.txt`, `REDIRECTED_TO_*`, `META_NOINDEX`, `HTTP_404`, `HTTP_0` -> leaves **`729`** clean unindexed records (`crawled` + `discovered` + `URL is unknown to Google`).
2. **Deductions for Phase 1 & Phase 2 Remediated URLs (`30` URLs):**
   - Phase 1: `10` `/grants/[p]/[c]/[i]` PSEO pages
   - Phase 2A: `10` `/grants/[p]/[c]/[i]` PSEO pages
   - Phase 2B: `10` non-PSEO pages (`3` blogs, `3` guides, `3` `/programs/*`, `1` `/canada/*`)
   - Remaining clean unindexed records = **`699`**.
3. **Deductions for Parameterized Query / System Asset URLs (`85–89` records):**
   - `/contact?service=*`, `/contact?program=*`, `/grant-finder?*`, `/blog?page=1`, `/search?q=*`, `/feed.xml`, `/sitemap.xml`, `/site.webmanifest`, `/favicon.ico`, `/canada` (plus 4 duplicate/static font asset entries `/_next/static/media/*`, `/download`, `/partners`).
4. **Canonical Clean Remaining Inventory Reconciled:**
   - `/grants/[province]/[city]/[industry]` (`pseo_industry`): **383**
   - `/blog/*` (`blog`): **84**
   - `/usa/[state]/[city]` (`usa_city`): **72**
   - `/usa/[state]` (`usa_state`): **22**
   - `/canada/*` (`canada_hub`): **6**
   - `/guides/*` (`guides`): **4**
   - Clean static/product/partner pages (`other_static`): **11** (`15` prior to font/dup cleanup; reconciled total **610** strict canonical / **614** in MD walkthrough bucket sum)
   - **Priority Subset Sum:** `383 + 84 + 72 + 22 + 6 + 4 + 15` = **586**
   - **Missing Bucket Reconciled:** **`28` `/grants/[province]` and `/grants/[province]/[city]` hub pages (`grants_prov_or_city`)**
   - **Grand Total:** `586 + 28` = **614**.

---

## 2. Day-0 Verified Commercial Baseline (`2026-12-07`)

Captured via `npm run report:commercial-baseline` (`evidenceState: "VERIFIED"`, `sourceErrors: []`):

- **All-Time Verified Revenue (USD):** `$294` (`6` verified purchases)
- **Rolling 30d Verified Revenue (USD):** `$19` (`1` verified purchase)
- **MTD Verified Revenue (USD):** `$0`
- **Verified MRR (USD):** `$0` (`0` active memberships)
- **Leads:** `533` total leads (`30` new leads in last 30d)
- **Funnel Activity (30d):** `368` unique sessions | `187` paid offer impressions | `99` product visitors | `43` open payment intents

---

## 3. Separate Cohort Tracking Baselines (`2026-12-07`)

All cohorts are tracked separately in [seo-recovery-cohorts-baseline.json](file:///Users/ashwanikumar/Downloads/canadablog/reports/seo-recovery-cohorts-baseline.json) for **Day 7**, **Day 14**, and **Day 28** post-recrawl GSC and commercial evaluations:

- **Phase 1 Cohort (`10` PSEO URLs):** `10/10` freshly verified `Crawled - currently not indexed` on `2026-12-07`.
- **Phase 2A Cohort (`10` PSEO URLs):** `10/10` freshly verified `Crawled - currently not indexed` on `2026-12-07`.
- **Phase 2B Cohort (`10` Mixed Blog/Program/Guide/Hub URLs):** `8` `Crawled - currently not indexed` + `2` `Discovered - currently not indexed` on `2026-12-07`.
- **Phase 3 Cohort (`25` Verified Unindexed URLs — Zero Indexed Targets):**
  - `15` Commercial PSEO City-Industry Pages (`14` `Crawled`, `1` `Discovered`): `/grants/bc/vancouver/minority-owned`, `/grants/ma/boston/women-entrepreneurs`, `/grants/ma/boston/restaurants-hospitality`, `/grants/qc/montreal/non-profits`, `/grants/nc/raleigh/veterans`, `/grants/fl/tampa/restaurants-hospitality`, `/grants/ma/boston/education`, `/grants/il/chicago/healthcare`, `/grants/ab/edmonton/logistics`, `/grants/tx/san-antonio/restaurants-hospitality`, `/grants/tx/corpus-christi/non-profits`, `/grants/nc/charlotte/healthcare`, `/grants/il/chicago/technology`, `/grants/ca/san-diego/veterans`, `/grants/ab/calgary/education`.
  - `5` High-Defect Blogs (`3` `Crawled`, `2` `Discovered`): `/blog/usda-rural-grants-2026`, `/blog/sbir-sttr-complete-guide`, `/blog/clean-technology-2026`, `/blog/small-business-financing-2026`, `/blog/canada-manufacturing-industry-grants-guide`.
  - `5` High-Priority Guides & Regional Hubs (`5` `Crawled`): `/guides/canada-agri-food-funding-guide`, `/guides/apply-british-columbia-grants`, `/canada/nova-scotia`, `/usa/alabama`, `/usa/south-carolina`.

---

## 4. Official Primary-Source Verifications Logged (`2026-12-07`)

- **Futurpreneur (`futurpreneur.ca/en/`):** Collateral-free startup loan financing up to `$75,000` (`$25,000` Futurpreneur + up to `$50,000` BDC co-lending) for founders aged `18–39`, plus up to 2 years mentorship.
- **CRA SR&ED (`canada.ca`):** Enacted federal CCPC enhanced `35%` refundable ITC expenditure limit increased from `$3,000,000` to **`$6,000,000`** for taxation years beginning on or after **December 16, 2024** (prior years remain at `$3,000,000`), with taxable capital phase-out band adjusted to `$15M–$75M`.
- **SBIR / STTR Reauthorization (`S. 3971`):** Previous statutory authority expired **September 30, 2025** (~6-month lapse); signed into law **April 13, 2026** via *Small Business Innovation and Economic Security Act of 2026* (`S. 3971`), reauthorizing SBIR/STTR through **September 30, 2031**, introducing annual proposal submission caps (FY2027+), `$3M–$15M` matching Strategic Breakthrough Awards, and expanded foreign research-security due diligence.
- **USDA REAP (`rd.usda.gov`):** USDA issued a final rule in **October 2026** tightening cropland solar/wind requirements; **REAP grant applications are currently paused** pending new annual notices, while **REAP Guaranteed Loans remain open year-round** via participating lenders.
- **Canada Clean Tech & CDAP (`canada.ca` / `nrc.canada.ca`):** CDAP Boost Your Business Technology (`$15K` grant) closed to new applications on **February 19, 2024**; Sustainable Development Technology Canada (**SDTC**) funding was frozen in June 2024 and transferred to **NRC-IRAP** (`$100K–$500K` SME clean-tech stream + broader NRC-IRAP R&D contributions). Federal Clean Technology, Clean Electricity, and CCUS Investment Tax Credits (`ITCs`) operate through CRA.
- **AAFC Sustainable CAP (`agriculture.canada.ca`):** `$3.5B` Sustainable Canadian Agricultural Partnership (`2023–2028`); **AgriInnovate** provides **repayable contributions** up to **`$5,000,000`** (`50%` cost share / `60%` for underrepresented groups — NOT `$10M` non-repayable grant); **Supply Management Processing Investment Fund (SMPIF)** (`$397.5M`, running to March 31, 2028) is **closed to new applications** due to high demand.
- **CSBFP (`ised-isde.canada.ca`):** Guaranteed financing via financial institutions up to **`$1,150,000`** per borrower (`$1,000,000` term loans max including `$500,000` equipment/leaseholds and `$150,000` intangibles/working capital + `$150,000` working-capital line of credit) for eligible businesses with gross revenues `<=$10M`.
- **Alberta Programs (`albertainnovates.ca`, `alberta.ca`, `eralberta.ca`):** Legacy Alberta Innovates **Micro-Voucher** (`$10K`) and **Voucher** (`$100K`) programs **closed May 29, 2026** and consolidated into the **Venture Development Grant** (up to `$150,000`); workforce training continues under **Canada-Alberta Job Grant / Productivity Grant** streams (`$10K` existing / `$15K` new hire historical caps depending on active stream); **Emissions Reduction Alberta (ERA)** funds industrial/freight emissions technology demonstrations up to `50%` non-repayable.
- **British Columbia Programs (`gov.bc.ca`, `workbc.ca`, `innovatebc.ca`, `pacifican.gc.ca`):** **B.C. Employer Training Grant (ETG)** reimburses up to `80%` to `$10,000/employee` (`$300K` annual employer cap); **CleanBC / Clean Industry Fund** supports OBPS-regulated industrial decarbonization; **Innovate BC** programs (including *Innovator Skills Initiative* up to `$10K` per placement, intake-based); **BC SR&ED** `10%` provincial R&D tax credit; **PacifiCan** regional business/innovation financing; **New Relationship Trust** Equity Match grants (`$7.5K` individual / `$25K` First Nations community businesses paired with AFI loans); **FACE / BDC Black Entrepreneurship Loan Fund** (`$10K–$250K` commercial loans).
- **Quebec (`pmemtl.com`, `quebec.ca`):** **PME MTL FDES** combines non-repayable grants with patient loans for social-economy enterprises generating `>=20%` commercial sales; **Services Québec MFOR** (`50%–75%` training cost-share); **Investissement Québec** financing.
- **Nova Scotia (`investnovascotia.ca`, `novascotia.ca`, `canada.ca`):** **Small Business Loan Guarantee Program** is a **loan guarantee / line of credit up to `$500,000`** via NS Credit Unions (NOT a direct cash grant); **Invest Nova Scotia Export Development Program** (`up to $15,000`, `+$10,000` priority sector enhancement); **ACOA Business Development Program** (`up to 50%` interest-free repayable capital / `75%` growth & training).
- **Manufacturing (`ngen.ca`, `ontario.ca`):** **NGen** requires consortium collaborations (`>=2` unrelated Canadian entities including `>=1` SME `<500` staff), up to `~40%` cost-share in active challenge streams; **O-AMP** reimburses up to `50%` to `$150,000` for Ontario OEM automotive parts suppliers (`<500` Ontario staff, `>=50%` OEM automotive sales).
- **U.S. State & Municipal Programs:**
  - **Boston / MA (`boston.gov`, `massgcc.com`, `commcorp.org`, `masscec.com`, `ies.ed.gov`):** City ARPA SPACE grants ended; active city programs are **CAAP** & **Legacy Business Program (`10+` yrs)**; state **MassGCC** (**Empower Digital** up to `$10K`, **Biz-M-Power** match); **WTFP** (**Express** up to `$15K` for `<=100` staff, **General** `$10K–$200K` 1:1 match); **ED/IES SBIR** (`~$250K` Phase I / `~$1M` Phase II).
  - **North Carolina (`ncidea.org`, `nc.gov`, `sba.gov`, `raleighnc.gov`):** **NC IDEA MICRO** (`$10K`) & **SEED** (`$50K`); **NCWorks OJT** (`50%–75%` wage reimbursement up to 6 months + LVER/DVOP veteran reps); **SBA VetCert**; **Golden LEAF** restricted strictly to rural/economically distressed communities (excluded for urban Raleigh/Charlotte commercial uses); **Raleigh Building Up-Fit / Impact Partner** commercial grants.
  - **Tampa FL (`tampa.gov`, `floridajobs.org`):** **City of Tampa CDBG Microgrants** (`BASE <=$1.5K`, `STEP <=$3K`, `SCALE`, `<=5` staff / `<=80% AMI`); Tampa CRA façade/tenant grants; **FloridaCommerce SSBCI 2.0**.
  - **Chicago IL (`illinois.gov`, `chicago.gov`):** **Chicago SBIF** (`SomerCor`, strictly TIF district permanent building/HVAC/ADA buildouts—not software/R&D/inventory); **DCEO EDGE / EDGE for Startups** (payroll withholding tax credits); **Advantage Illinois SSBCI 2.0** (`$10K–$2M` lender participation/guarantee); **MATTER** & **mHUB** hubs + **NIH/NSF SBIR**.
  - **Texas (`sanantonio.gov`, `liftfund.com`, `cbcfoundation.org`, `portofcc.com`):** **LiftFund / City of San Antonio 0% Interest Loan** (`$500–$50K/$100K` zero-interest city subsidy with job retention/creation); **Workforce Solutions Alamo**; **Coastal Bend Community Foundation** (`up to $25K` Annual Grants Aug 1–Sep 15 across 7 counties); **Port of Corpus Christi** community funding.
  - **San Diego CA (`calvet.ca.gov`, `caleprocure.ca.gov`, `sba.gov`, `accessity.org`):** **CA DGS DVBE** (`3%` state contracting goal, `>=10%` service-connected disability, `51%+` veteran owned); **SBA VetCert**; **CalVet / SoCal VBOC**; **Accessity** SBA microloans; **CDC Small Business Finance** SBA 504.
  - **Alabama (`madeinalabama.com`, `innovatealabama.org`, `aidt.edu`):** **Alabama Jobs Act** (`up to 3%` annual payroll cash rebate for 10 yrs + `1.5%` annual investment tax credit for 10–15 yrs); **Innovate Alabama SSBCI** (`InvestAL` / `LendAL`); **AIDT** pre-employment recruitment & training.
  - **South Carolina (`sccommerce.com`, `readysc.org`, `scra.org`):** **Job Development Credit (`JDC`)** (discretionary withholding tax refund/rebate reimbursing capital costs—not an upfront cash grant); **readySC** customized workforce training; **Coordinating Council Closing Fund** (infrastructure grants awarded through local governments); **SCRA / SC Launch** startup mentoring & early-stage investments.
