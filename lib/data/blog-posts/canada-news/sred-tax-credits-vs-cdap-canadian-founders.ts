// lib/data/blog-posts/canada-news/sred-tax-credits-vs-cdap-canadian-founders.ts
import type { BlogPost } from '../../blogPosts';

const post: Partial<BlogPost> = {
  "content": "",
  "shortAnswer": "Important Update: Both federal CDAP streams (Boost $15K grant / 0% loan, closed Feb 19, 2024; and Grow Your Business Online) are closed to new applications. Use active CSBFP intangible financing (up to $150K) or BDC Technology Financing for off-the-shelf software rollouts, and reserve SR&ED Tax Credits exclusively for experimental R&D solving technological uncertainty.",
  "shortAnswerQuestion": "Is CDAP still open, or how should Canadian founders separate commercial tech adoption from SR&ED?",
  "faq": [
    {
      "question": "Can I still apply for the CDAP $15,000 grant or 0% loan alongside SR&ED?",
      "answer": "<p>No. Both federal CDAP streams are permanently closed to new applications. For commercial software and ERP rollouts, active businesses use <strong>CSBFP intangible financing</strong> (up to $150,000) or <strong>BDC Technology Financing</strong>. Only government grants/assistance (such as NRC-IRAP) reduce eligible SR&amp;ED expenditures if applied to the same R&amp;D wages.</p>\n"
    },
    {
      "question": "Is SR&ED money taxable?",
      "answer": "<p>Investment Tax Credits earned on SR&amp;ED are generally included in corporate taxable income in the following tax year under CRA rules; consult your CPA on CCPC federal and provincial treatment.</p>\n"
    }
  ],
  "metrics": [
    {
      "label": "SR&ED Tax Credit",
      "value": "Up to 35%",
      "description": "Refundable federal ITC for qualifying CCPC R&D.",
      "color": "bg-blue-100",
      "iconName": "TrendingUp"
    },
    {
      "label": "CDAP Status",
      "value": "Closed",
      "description": "Replaced by CSBFP ($150K Intangibles) & BDC.",
      "color": "bg-amber-100",
      "iconName": "Activity"
    },
    {
      "label": "CSBFP Intangibles",
      "value": "Up to $150K",
      "description": "Active commercial software & setup financing.",
      "color": "bg-purple-100",
      "iconName": "DollarSign"
    }
  ],
  "expertTip": {
    "type": "warning",
    "title": "CDAP Closed & CRA Expense Segregation",
    "content": "<p>Both federal CDAP streams are closed to new applicants. Use <strong>CSBFP intangible financing</strong> ($150K) or <strong>BDC Technology Financing</strong> for commercial software rollouts, and reserve <strong>SR&amp;ED</strong> strictly for R&amp;D solving technological uncertainty.</p>"
  },
  "seo": {
    "metaTitle": "SR&ED vs. CDAP: 2026 Canadian Startup Funding Guide",
    "metaDescription": "A comparison of Canada's biggest tech funding programs. Learn exactly when to use the CDAP grant versus claiming SR&ED engineering tax credits.",
    "keywords": [
      "when to use the cdap grant versus claiming sred engineering tax credits",
      "how to maximize canadian startup funding in 2026",
      "difference between sred tax incentives and federal canada tech grants",
      "best non-dilutive capital strategies for canadian tech founders"
    ]
  },
  "relatedLinks": [
    {
      "title": "Canada Federal & Provincial Business Grants",
      "href": "/canada",
      "description": "Browse localized Canadian federal and provincial funding programs."
    },
    {
      "title": "Complete Guide to USA Technology Grants",
      "href": "/usa/technology-startup-grants",
      "description": "Compare massive Canadian funding to US federal programs."
    }
  ]
};

export default post;
