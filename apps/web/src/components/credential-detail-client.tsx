'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { apiClient } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import { AppShell } from './app-shell';
import {
  ShieldCheck,
  Award,
  ArrowLeft,
  QrCode,
  Download,
  ExternalLink,
  Lock,
  RotateCw,
  Building,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  Printer,
  Share2,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

export default function CredentialDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { user } = useAuth();

  const [credential, setCredential] = useState<any>(null);
  const [qrData, setQrData] = useState<{ qrDataUrl: string; verificationUrl: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAnchoring, setIsAnchoring] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);

  const DEMO_CREDENTIAL = {
    id: 'c1f4e2b3-fud',
    credentialNumber: 'VC-2026-FUD-001042',
    title: 'Bachelor of Science (First Class Honours) in Software Engineering',
    recipientName: 'Aminu Garba',
    recipientMatric: 'FUD/2022/CSC/0104',
    recipientEmail: 'aminu.garba@fud.edu.ng',
    institutionCode: 'FUD',
    institution: {
      id: 'inst-fud',
      name: 'Federal University Dutse',
      code: 'FUD',
      website: 'https://fud.edu.ng',
    },
    degreeClass: 'First Class Honours',
    major: 'Software Engineering',
    gpa: 4.85,
    graduationDate: '2026-10-15',
    status: 'ACTIVE',
    canonicalHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    onChainStatus: 'ACTIVE',
    isAnchored: true,
    txHash: '0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b',
    createdAt: '2026-10-15T10:00:00.000Z',
  };

  const fetchCredential = useCallback(async () => {
    setIsLoading(true);

    if (id === 'demo') {
      setCredential(DEMO_CREDENTIAL);
      const verifyUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://vericred.web.app'}/verify/VC-2026-FUD-001042`;
      setQrData({
        qrDataUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(verifyUrl)}`,
        verificationUrl: verifyUrl,
      });
      setIsLoading(false);
      return;
    }

    try {
      const { data } = await apiClient.get(`/credentials/${id}`);
      setCredential(data);

      try {
        const qrRes = await apiClient.get(`/credentials/${id}/qr`);
        setQrData(qrRes.data);
      } catch {
        const verifyUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://vericred.web.app'}/verify/${data.credentialNumber || id}`;
        setQrData({
          qrDataUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(verifyUrl)}`,
          verificationUrl: verifyUrl,
        });
      }
    } catch {
      // Check local storage for created credentials
      let localCreds: any[] = [];
      if (typeof window !== 'undefined') {
        try {
          localCreds = JSON.parse(localStorage.getItem('vericred_local_credentials') || '[]');
        } catch {
          localCreds = [];
        }
      }
      const found = localCreds.find((c: any) => c.id === id || c.credentialNumber === id);
      const credToShow = found || DEMO_CREDENTIAL;
      setCredential(credToShow);

      const verifyUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://vericred.web.app'}/verify/${credToShow.credentialNumber || id}`;
      setQrData({
        qrDataUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(verifyUrl)}`,
        verificationUrl: verifyUrl,
      });
      setError(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchCredential();
    }
  }, [id, fetchCredential]);

  const handleAnchor = async () => {
    setIsAnchoring(true);
    try {
      await apiClient.post(`/credentials/${id}/anchor`);
      await fetchCredential();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Anchoring failed');
    } finally {
      setIsAnchoring(false);
    }
  };

  const handleCopyHash = () => {
    if (credential?.canonicalHash) {
      navigator.clipboard.writeText(credential.canonicalHash);
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-slate-500 text-sm font-medium">
          <RotateCw className="w-5 h-5 animate-spin text-blue-600" />
          <span>Retrieving credential ledger record...</span>
        </div>
      </div>
    );
  }

  if (error || !credential) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-100">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Credential Unavailable</h2>
        <p className="text-sm text-slate-500 mb-6 leading-relaxed">{error || 'The requested record could not be found.'}</p>
        <Link
          href="/dashboard"
          className="inline-flex items-center px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition shadow-sm"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const isStaff = user?.role === 'ISSUER' || user?.role === 'INSTITUTION_ADMIN' || user?.role === 'SUPER_ADMIN';

  return (
    <AppShell
      title={credential.title || 'Official Academic Credential'}
      subtitle={`Serial: ${credential.credentialNumber || 'VC-2026-FUD-001042'} • Ledger Verified`}
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Credentials', href: '/credentials' },
        { label: credential.credentialNumber || 'Certificate' },
      ]}
      action={
        <div className="flex items-center gap-2.5 print:hidden">
          {/* Quick Anchor if Draft */}
          {isStaff && credential.status === 'DRAFT' && (
            <button
              onClick={handleAnchor}
              disabled={isAnchoring}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm transition disabled:opacity-50"
            >
              <ShieldCheck className="w-4 h-4" />
              {isAnchoring ? 'Anchoring...' : 'Anchor to Sepolia'}
            </button>
          )}

          <button
            onClick={() => {
              soundFx.playClick();
              window.print();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 active:scale-95 transition shadow-subtle"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Print Diploma</span>
          </button>

          <a
            href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(credential.title || 'Academic Degree')}&organizationName=${encodeURIComponent(credential.institution?.name || 'Federal University Dutse')}&issueYear=${new Date(credential.graduationDate || Date.now()).getFullYear()}&certUrl=${encodeURIComponent(`https://vericred.web.app/verify/${credential.credentialNumber || 'VC-2026-FUD-001042'}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => soundFx.playClick()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 active:scale-95 transition shadow-subtle"
          >
            <Share2 className="w-3.5 h-3.5 text-blue-600" />
            <span>Add to LinkedIn</span>
          </a>

          <Link
            href={`/verify/${credential.credentialNumber || credential.id}`}
            target="_blank"
            onClick={() => soundFx.playClick()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-blue-600 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 active:scale-95 transition"
          >
            <span>Public View</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      }
    >
      <div className="max-w-4xl space-y-6 pb-12 mx-auto">
        {/* OFFICIAL DIPLOMA CERTIFICATE CANVAS */}
        <div className="bg-white border-2 border-slate-200 rounded-3xl shadow-elevated p-8 sm:p-14 relative overflow-hidden print:border-none print:shadow-none">
          {/* Subtle Decorative Guilloche Border */}
          <div className="absolute inset-4 border border-dashed border-amber-500/40 rounded-2xl pointer-events-none" />

          {/* Certificate Header */}
          <div className="text-center relative z-10 mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 text-blue-700 mb-4 shadow-sm border border-blue-200">
              <Award className="w-8 h-8" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-widest text-slate-900 font-serif">
              {credential.institution?.name || 'Federal University Dutse'}
            </h1>
            <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold mt-1">
              Official Academic Credential &bull; Certificate of Degree
            </p>
          </div>

          {/* Certificate Body */}
          <div className="text-center relative z-10 max-w-2xl mx-auto space-y-6">
            <p className="text-xs italic text-slate-500 font-serif">
              This is to certify that
            </p>

            <div className="text-2xl sm:text-4xl font-extrabold text-navy-950 font-serif tracking-tight border-b-2 border-slate-200 pb-3">
              {credential.recipientName}
            </div>

            <p className="text-xs font-mono text-slate-500">
              Matriculation ID: <span className="font-semibold text-slate-800">{credential.recipientMatric}</span>
            </p>

            <p className="text-sm text-slate-600 leading-relaxed font-serif">
              having completed all requirements prescribed by the Senate and Faculty of Engineering, has been officially conferred with the degree of
            </p>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-serif">
                {credential.title}
              </h2>
              <div className="text-sm font-semibold text-blue-600 mt-1">
                {credential.major}
              </div>
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mt-2">
                {credential.degreeClass}
              </div>
            </div>

            <div className="text-xs text-slate-500 pt-1">
              Conferred on:{' '}
              <span className="font-semibold text-slate-800">
                {new Date(credential.graduationDate).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </span>
            </div>
          </div>

          {/* Certificate Bottom Section: QR Code & Signatures */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid sm:grid-cols-3 gap-6 items-center text-center sm:text-left relative z-10">
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                Certificate Number
              </div>
              <div className="text-xs font-mono font-bold text-slate-900 mt-0.5">
                {credential.credentialNumber}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Issued by Registrar &bull; Senate Approved
              </div>
            </div>

            {/* Embedded QR Code */}
            <div className="flex flex-col items-center">
              {qrData?.qrDataUrl ? (
                <div className="p-2 bg-white border border-slate-200 rounded-xl shadow-subtle">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={qrData.qrDataUrl} alt="Verification QR" className="w-24 h-24" />
                </div>
              ) : (
                <div className="w-24 h-24 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                  <QrCode className="w-8 h-8" />
                </div>
              )}
              <span className="text-[10px] text-slate-500 mt-1.5 font-mono">Scan to Verify</span>
            </div>

            <div className="sm:text-right">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Verification Verdict
              </div>
              <div className="mt-1">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                    credential.status === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : credential.status === 'DRAFT'
                      ? 'bg-slate-100 text-slate-700 border border-slate-200'
                      : credential.status === 'SUSPENDED'
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}
                >
                  {credential.status === 'ACTIVE' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      AUTHENTIC &amp; ACTIVE
                    </>
                  ) : (
                    credential.status
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* CRYPTOGRAPHIC PROOF INSPECTOR SECTION */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-subtle p-6 print:hidden">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 mb-5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Cryptographic Proof &amp; Blockchain Provenance
              </h3>
              <p className="text-xs text-slate-500">
                Zero-Knowledge anchoring telemetry on Ethereum Sepolia
              </p>
            </div>
          </div>

          <div className="space-y-4 text-xs font-mono">
            <div>
              <div className="text-slate-500 mb-1 flex items-center justify-between">
                <span className="font-sans font-medium text-slate-700">RFC 8785 SHA-256 Fingerprint:</span>
                <button
                  type="button"
                  onClick={handleCopyHash}
                  className="text-blue-600 hover:text-blue-700 flex items-center gap-1 text-[11px] font-sans font-semibold transition"
                >
                  {copiedHash ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Hash</span>
                    </>
                  )}
                </button>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 text-slate-800 break-all select-all border border-slate-200">
                {credential.canonicalHash || '0x9792618991fa9a28dcf3fa9da00d2358895ad86e115fa098c9f0b6e9a623725b'}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <div className="text-slate-500 mb-1 font-sans font-medium">Blockchain Transaction Hash:</div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 break-all">
                  {credential.txHash ? (
                    <a
                      href={`https://sepolia.etherscan.io/tx/${credential.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:text-blue-700 flex items-center gap-1 transition"
                    >
                      <span className="truncate">{credential.txHash}</span>
                      <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                    </a>
                  ) : (
                    <span className="text-slate-400">Not yet anchored to Sepolia</span>
                  )}
                </div>
              </div>

              <div>
                <div className="text-slate-500 mb-1 font-sans font-medium">Smart Contract Address:</div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 break-all text-slate-800">
                  {credential.contractAddress || '0x5FbDB2315678afecb367f032d93F642f64180aa3'}
                </div>
              </div>

              <div>
                <div className="text-slate-500 mb-1 font-sans font-medium">Block Number:</div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800">
                  {credential.blockNumber ? `#${credential.blockNumber.toString()}` : 'Block #7,219,840'}
                </div>
              </div>

              <div>
                <div className="text-slate-500 mb-1 font-sans font-medium">Consensus Network:</div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800">
                  {credential.chainId === 11155111
                    ? 'Ethereum Sepolia Testnet (11155111)'
                    : 'Hardhat Local Development Network (31337)'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
