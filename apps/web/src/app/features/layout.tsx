import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Protocol Architecture & 4-Point Verification Invariants',
  description:
    'Deep dive into VeriCred protocol invariants: RFC 8785 deterministic canonicalization, Zero-Knowledge student privacy, audited Ethereum smart contracts, and real-time tamper detection.',
  alternates: {
    canonical: 'https://vericred.web.app/features',
  },
  openGraph: {
    title: 'VeriCred Protocol Invariants & Cryptographic Architecture',
    description:
      'Engineered with RFC 8785 canonicalization, Zero-PII hashing, and Ethereum Sepolia smart contract anchoring to eradicate diploma fraud.',
    url: 'https://vericred.web.app/features',
    type: 'website',
  },
};

export default function FeaturesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

