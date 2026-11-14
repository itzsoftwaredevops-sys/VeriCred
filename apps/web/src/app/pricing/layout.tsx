import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'University Pricing & Institutional ROI Calculator',
  description:
    'Calculate university return on investment and discover transparent consortium pricing tiers. Save weeks of registrar verification overhead and eliminate forged credentials.',
  alternates: {
    canonical: 'https://vericred.web.app/pricing',
  },
  openGraph: {
    title: 'University ROI & Institutional Pricing — VeriCred',
    description:
      'Transparent academic tiering, free public verification for employers, and enterprise registrar consortium deployment.',
    url: 'https://vericred.web.app/pricing',
    type: 'website',
  },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

