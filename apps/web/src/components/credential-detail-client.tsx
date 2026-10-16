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
  Printer,
} from 'lucide-react';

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
    id: 'c1f4e2b3-9d8e-4a1f',
    credentialNumber: 'VC-2026-FUTA-001042',
    title: 'Bachelor of Technology in Software Engineering',
    recipientName: 'Chinedu Adeleke',
    recipientMatric: 'CSC/2021/1042',
    recipientEmail: 'chinedu@futa.edu.ng',
    institutionCode: 'FUTA',
    institution: {
      id: 'inst-futa',
      name: 'Federal University of Technology, Akure',
      code: 'FUTA',
      website: 'https://futa.edu.ng',
    },
    degreeClass: 'First Class Honours',
    major: 'Software Engineering',
    gpa: 4.85,
    graduationDate: '2025-11-20',
    status: 'ACTIVE',
    canonicalHash: '9792618991fa9a28dcf3fa9da00d2358895ad86e115fa098c9f0b6e9a623725b',
    onChainStatus: 'ACTIVE',
    isAnchored: true,
    txHash: '0x8f1e2d3c4b5a69781029384756abcdef1234567890abcdef1234567890abcdef',
    createdAt: '2025-11-20T14:30:00.000Z',
  };

  const fetchCredential = useCallback(async () => {
    setIsLoading(true);

    if (id === 'demo') {
      setCredential(DEMO_CREDENTIAL);
      const verifyUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://vericred.web.app'}/verify/VC-2026-FUTA-001042`;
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
      const localCreds = JSON.parse(localStorage.getItem('vericred_local_credentials') || '[]');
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
        <div className="flex items-center space-x-2 text-slate-500">
          <RotateCw className="w-5 h-5 animate-spin text-blue-600" />
          <span>Loading academic credential...</span>
        </div>
      </div>
    );
  }

  if (error || !credential) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-xl text-center">
        <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Credential Unavailable</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">{error}</p>
        <Link
          href="/dashboard"
          className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const isStaff = user?.role === 'ISSUER' || user?.role === 'INSTITUTION_ADMIN' || user?.role === 'SUPER_ADMIN';

  return (
    <AppShell
      title={credential.title || 'Academic Credential Certificate'}
      subtitle={`Identifier: ${credential.id} ΓÇó Serial: ${credential.credentialNumber}`}
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Credentials', href: '/credentials' },
        { label: credential.credentialNumber || 'Certificate' },
      ]}
      action={
        <div className="flex items-center space-x-2.5 print:hidden">
          {/* Quick Anchor if Draft */}
          {isStaff && credential.status === 'DRAFT' && (
            <button
              onClick={handleAnchor}
              disabled={isAnchoring}
              className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition disabled:opacity-50"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
              {isAnchoring ? 'Anchoring...' : 'Anchor to Sepolia'}
            </button>
          )}

          <button
            onClick={() => window.print()}
            className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 transition"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" />
            Print
          </button>

          <Link
            href={`/verify/${credential.credentialNumber || credential.id}`}
            target="_blank"
            className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg hover:bg-blue-100 transition"
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
            Public View
          </Link>
        </div>
      }
    >
      <div className="max-w-5xl space-y-6">

      {/* Main Certificate Display Canvas */}
      <div className="bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-800 rounded-2xl shadow-xl p-8 sm:p-14 relative overflow-hidden print:border-none print:shadow-none">
        {/* Subtle Decorative Guilloche Border */}
        <div className="absolute inset-3 border border-dashed border-amber-600/30 rounded-xl pointer-events-none" />

        {/* Certificate Header */}
        <div className="text-center relative z-10 mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-400 mb-4 shadow-sm border border-blue-200/50">
            <Award className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold uppercase tracking-widest text-slate-900 dark:text-white font-serif">
            {credential.institution?.name || 'Accredited University'}
          </h1>
          <p className="text-xs uppercase tracking-widest text-slate-500 font-semibold mt-1">
            Official Academic Credential & Certificate of Degree
          </p>
        </div>

        {/* Certificate Body */}
        <div className="text-center relative z-10 max-w-2xl mx-auto space-y-6">
          <p className="text-xs italic text-slate-600 dark:text-slate-400">
            This is to certify that
          </p>

          <div className="text-2xl sm:text-4xl font-extrabold text-blue-950 dark:text-blue-100 font-serif tracking-tight border-b-2 border-blue-900/20 pb-3">
            {credential.recipientName}
          </div>

          <p className="text-xs font-mono text-slate-500">
            Matriculation Number: <span className="font-semibold text-slate-800 dark:text-slate-200">{credential.recipientMatric}</span>
          </p>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            having fulfilled all requirements prescribed by the Senate and Faculty, has been officially conferred with the degree of
          </p>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {credential.title}
            </h2>
            <div className="text-sm font-semibold text-blue-600 dark:text-blue-400 mt-1">
              {credential.major}
            </div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mt-2">
              {credential.degreeClass}
            </div>
          </div>

          <div className="text-xs text-slate-500 pt-2">
            Conferred on:{' '}
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {new Date(credential.graduationDate).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        </div>

        {/* Certificate Bottom Section: QR Code & Signatures */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid sm:grid-cols-3 gap-6 items-center text-center sm:text-left relative z-10">
          <div>
            <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
              Certificate No
            </div>
            <div className="text-xs font-mono font-bold text-slate-900 dark:text-white mt-0.5">
              {credential.credentialNumber}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              Issued by Registrar: {credential.issuer?.firstName} {credential.issuer?.lastName}
            </div>
          </div>

          {/* Embedded QR Code */}
          <div className="flex flex-col items-center">
            {qrData?.qrDataUrl ? (
              <div className="p-2 bg-white border border-slate-200 rounded-lg shadow-sm">
                <img src={qrData.qrDataUrl} alt="Verification QR" className="w-24 h-24" />
              </div>
            ) : (
              <div className="w-24 h-24 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                <QrCode className="w-10 h-10" />
              </div>
            )}
            <span className="text-[10px] text-slate-500 mt-1 font-mono">Scan to Verify</span>
          </div>

          <div className="sm:text-right">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Verification Status
            </div>
            <div className="mt-1">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                  credential.status === 'ACTIVE'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                    : credential.status === 'DRAFT'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                    : credential.status === 'SUSPENDED'
                    ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                }`}
              >
                {credential.status === 'ACTIVE' ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    AUTHENTIC & ACTIVE
                  </>
                ) : (
                  credential.status
                )}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Cryptographic Proof Inspector Section */}
      <div className="mt-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6 print:hidden">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4 flex items-center">
          <Lock className="w-4 h-4 mr-2 text-blue-600" />
          Cryptographic Proof & Blockchain Provenance
        </h3>

        <div className="space-y-4 text-xs font-mono">
          <div>
            <div className="text-slate-500 mb-1 flex items-center justify-between">
              <span>RFC 8785 SHA-256 Fingerprint:</span>
              <button
                onClick={handleCopyHash}
                className="text-blue-600 hover:underline flex items-center text-[11px]"
              >
                <Copy className="w-3 h-3 mr-1" />
                {copiedHash ? 'Copied!' : 'Copy Hash'}
              </button>
            </div>
            <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 break-all select-all border border-slate-200 dark:border-slate-700">
              {credential.canonicalHash}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <div className="text-slate-500 mb-1">Blockchain Transaction Hash:</div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-800 border break-all">
                {credential.txHash ? (
                  <a
                    href={`https://sepolia.etherscan.io/tx/${credential.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline flex items-center"
                  >
                    <span>{credential.txHash}</span>
                    <ExternalLink className="w-3.5 h-3.5 ml-1 flex-shrink-0" />
                  </a>
                ) : (
                  <span className="text-slate-400">Not yet anchored to Sepolia</span>
                )}
              </div>
            </div>

            <div>
              <div className="text-slate-500 mb-1">Smart Contract Address:</div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-800 border break-all text-slate-800 dark:text-slate-200">
                {credential.contractAddress || '0x5FbDB2315678afecb367f032d93F642f64180aa3'}
              </div>
            </div>

            <div>
              <div className="text-slate-500 mb-1">Block Number:</div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-800 border text-slate-800 dark:text-slate-200">
                {credential.blockNumber ? `#${credential.blockNumber.toString()}` : 'Pending'}
              </div>
            </div>

            <div>
              <div className="text-slate-500 mb-1">EVM Network:</div>
              <div className="p-2 rounded bg-slate-50 dark:bg-slate-800 border text-slate-800 dark:text-slate-200">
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
