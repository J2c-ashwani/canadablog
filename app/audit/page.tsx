import type { Metadata } from 'next';
import AuditClient from './AuditClient';
import { getCatalogCounts } from '@/lib/data/catalog-counts';

export const metadata: Metadata = {
  title: 'Funding Strategy Audit — $199 | FSI Digital',
  description: 'Book a paid 30-minute Funding Strategy Audit. Pay first, then immediately book your call. An FSI advisor reviews your eligibility, identifies your top 3 programs, and builds a custom application roadmap.',
  alternates: { canonical: 'https://www.fsidigital.ca/audit' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Funding Strategy Audit — $199 | FSI Digital',
    description: 'Pay first. Book your call instantly. An FSI advisor reviews your business profile against our tracked directory of federal, provincial, and state programs and delivers a custom Funding Eligibility Report before your 30-min strategy call.',
    url: 'https://www.fsidigital.ca/audit',
    type: 'website',
  },
};

export default function AuditPage() {
  const { combinedTrackedPrograms } = getCatalogCounts();
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": "Funding Strategy Audit",
    "description": "Book a paid 30-minute Funding Strategy Audit. Pay first, then immediately book your call. An FSI advisor reviews your eligibility, identifies your top 3 programs, and builds a custom application roadmap.",
    "offers": {
      "@type": "Offer",
      "price": "199.00",
      "priceCurrency": "CAD",
      "url": "https://www.fsidigital.ca/audit"
    },
    "provider": {
      "@type": "Organization",
      "name": "FSI Digital"
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <AuditClient trackedProgramsCount={combinedTrackedPrograms} />
    </>
  );
}
