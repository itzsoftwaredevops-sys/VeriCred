import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Developer Documentation & Cryptographic APIs',
  description:
    'Comprehensive documentation for the VeriCred verification API, RFC 8785 canonicalization engine, EIP-712 gasless meta-transaction relayers, and W3C VC JSON-LD schemas.',
  alternates: {
    canonical: 'https://vericred.web.app/docs',
  },
  openGraph: {
    title: 'VeriCred Developer Documentation & API Reference',
    description:
      'Integrate automated degree verification and credential anchoring into enterprise SIS and background check workflows.',
    url: 'https://vericred.web.app/docs',
    type: 'website',
  },
};

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

