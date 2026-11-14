import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About the Consortium & Protocol Governance',
  description:
    'Discover the mission, cryptographic architecture, and consortium governance powering VeriCred. Architected by Abdulganiyyu Mustapha Muhammad to eradicate academic credential fraud globally.',
  alternates: {
    canonical: 'https://vericred.web.app/about',
  },
  openGraph: {
    title: 'About VeriCred — Global Academic Trust Infrastructure',
    description:
      'Learn how VeriCred protects higher education authenticity through RFC 8785 canonicalization, Zero-Knowledge student privacy, and Ethereum blockchain anchoring.',
    url: 'https://vericred.web.app/about',
    type: 'website',
  },
  twitter: {
    title: 'About VeriCred — Academic Trust Decoupled From Fraud',
    description:
      'Consortium governance, Zero-PII cryptographic proofs, and multi-university ledger anchoring.',
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

