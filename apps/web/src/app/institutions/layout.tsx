import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Consortium Nodes & Participating Universities',
  description:
    'Explore accredited universities and higher education institutions participating in the VeriCred academic consortium network. Anchoring diplomas to Ethereum Sepolia.',
  alternates: {
    canonical: 'https://vericred.web.app/institutions',
  },
  openGraph: {
    title: 'Academic Consortium Network — VeriCred',
    description:
      'Explore member universities and accredited registrar nodes issuing tamper-proof digital credentials on VeriCred.',
    url: 'https://vericred.web.app/institutions',
    type: 'website',
  },
};

export default function InstitutionsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

