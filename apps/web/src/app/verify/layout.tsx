import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Instant Public Verifier — Zero Auth Degree Verification',
  description:
    'Verify university diplomas and academic credentials instantly with mathematical certainty. Zero login required for employers, background check agencies, and embassies worldwide.',
  alternates: {
    canonical: 'https://vericred.web.app/verify',
  },
  openGraph: {
    title: 'Public Degree Verifier — VeriCred Zero-Auth Verification',
    description:
      'Audit academic credential authenticity in under 800ms. Verifies on-chain existence, cryptographic integrity, issuer authorization, and revocation status.',
    url: 'https://vericred.web.app/verify',
    type: 'website',
  },
  twitter: {
    title: 'Instant Academic Credential Verifier | VeriCred',
    description:
      'Zero-Auth public degree verification anchored to Ethereum blockchain. Verify diploma QR codes instantly.',
  },
};

export default function VerifyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

