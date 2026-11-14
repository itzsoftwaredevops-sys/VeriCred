import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Consortium Desk & Global Secretariat',
  description:
    'Get in touch with the VeriCred Consortium Secretariat and Technical Support Desk. Connect with university registrars, schedule institutional pilots, and report security disclosures.',
  alternates: {
    canonical: 'https://vericred.web.app/contact',
  },
  openGraph: {
    title: 'Contact VeriCred Consortium Desk & Technical Support',
    description:
      'Connect with the VeriCred team for institutional pilots, API access, and academic credential verification inquiries.',
    url: 'https://vericred.web.app/contact',
    type: 'website',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

