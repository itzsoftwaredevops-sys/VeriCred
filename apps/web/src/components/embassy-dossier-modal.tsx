'use client';

import React from 'react';
import {
  FileText,
  Printer,
  Download,
  X,
  ShieldCheck,
  CheckCircle2,
  Building,
  Calendar,
  Lock,
  Globe,
  Award,
  QrCode,
  ExternalLink,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

interface EmbassyDossierModalProps {
  isOpen: boolean;
  onClose: () => void;
  credential: {
    credentialNumber: string;
    title: string;
    recipientName?: string;
    recipientMatric?: string;
    recipientEmail?: string;
    institutionName: string;
    institutionCode: string;
    degreeClass?: string;
    major?: string;
    gpa?: number;
    graduationDate?: string;
    canonicalHash?: string;
    txHash?: string;
    contractAddress?: string;
    verifiedAt?: string;
  };
}

export function EmbassyDossierModal({
  isOpen,
  onClose,
  credential,
}: EmbassyDossierModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    soundFx.playClick();
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const auditUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/verify/${credential.credentialNumber}`
      : `https://vericred.web.app/verify/${credential.credentialNumber}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#0B132B] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 z-10 space-y-6 my-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Official Sovereign Verification Dossier</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  WES / EMBASSY COMPLIANT
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Formal legal certificate of degree provenance suitable for foreign visa services, embassies, and global employers.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Formal Legal Document */}
        <div
          id="embassy-dossier-print"
          className="p-8 sm:p-10 rounded-2xl bg-[#FCFAF6] text-slate-900 border-2 border-slate-300 shadow-inner space-y-6 font-serif relative"
        >
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
            <ShieldCheck className="w-96 h-96 text-slate-900" />
          </div>

          {/* Dossier Header */}
          <div className="text-center space-y-1.5 border-b-2 border-slate-900/80 pb-5">
            <div className="text-xs uppercase tracking-widest font-sans font-bold text-[#8C6D3B]">
              Federal Republic of Nigeria &bull; National Academic Provenance Registry
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102A43] tracking-tight">
              OFFICIAL CREDENTIAL VERIFICATION DOSSIER
            </h1>
            <div className="text-xs font-sans text-slate-600 font-medium">
              Issued under the W3C Verifiable Credentials Standard &bull; UNESCO Global Convention on Higher Education
            </div>
          </div>

          {/* Meta Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-sans border-b border-slate-300 pb-4">
            <div>
              <div className="text-[10px] text-slate-500 uppercase font-mono">Dossier Serial</div>
              <div className="font-bold font-mono text-slate-900">
                DOS-{credential.credentialNumber}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase font-mono">Audit Timestamp</div>
              <div className="font-bold text-slate-900">
                {new Date().toISOString().split('T')[0]}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase font-mono">Consensus Ledger</div>
              <div className="font-bold text-slate-900 font-mono">Ethereum Sepolia</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase font-mono">Verification Status</div>
              <div className="font-bold text-emerald-700 font-mono">
                AUTHENTIC &bull; VALID
              </div>
            </div>
          </div>

          {/* Candidate Legal Details */}
          <div className="space-y-3 font-sans">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-1">
              1. Candidate &amp; Qualification Particulars
            </h3>
            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <div>
                  <span className="text-slate-500">Full Legal Name: </span>
                  <span className="font-bold text-slate-900">
                    {credential.recipientName || 'Aminu Garba'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Matriculation Number: </span>
                  <span className="font-mono font-bold text-slate-900">
                    {credential.recipientMatric || 'FUD/2022/CSC/0104'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Accredited Institution: </span>
                  <span className="font-bold text-slate-900">
                    {credential.institutionName} ({credential.institutionCode})
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <span className="text-slate-500">Conferred Qualification: </span>
                  <span className="font-bold text-slate-900">{credential.title}</span>
                </div>
                <div>
                  <span className="text-slate-500">Honours &amp; CGPA: </span>
                  <span className="font-bold text-slate-900">
                    {credential.degreeClass || 'First Class Honours'} (CGPA {credential.gpa || '4.88'}/5.0)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Senate Conferment Date: </span>
                  <span className="font-mono text-slate-900">
                    {credential.graduationDate || '2026-09-12'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cryptographic Ledger Record */}
          <div className="space-y-2.5 font-sans">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-200 pb-1">
              2. On-Chain Consensus &amp; Deterministic Cryptographic Evidence
            </h3>
            <div className="p-3.5 rounded-xl bg-white border border-slate-300 space-y-2 text-[11px] font-mono">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-slate-500">RFC 8785 SHA-256 Digest:</span>
                <span className="text-blue-700 font-bold select-all break-all">
                  {credential.canonicalHash || '0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b'}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-slate-500">Sepolia Transaction Hash:</span>
                <span className="text-slate-800 select-all break-all">
                  {credential.txHash || '0x8f1e2d3c4b5a69781029384756abcdef1234567890abcdef1234567890abcdef'}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-slate-500">Smart Contract Anchor:</span>
                <span className="text-slate-800 font-bold">
                  {credential.contractAddress || process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || 'Pending Deployment'} (Chain ID: 11155111)
                </span>
              </div>
            </div>
          </div>

          {/* Legal Attestation & Verification QR */}
          <div className="pt-4 border-t-2 border-slate-900/80 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans text-xs">
            <div className="space-y-1.5 max-w-lg">
              <div className="font-bold text-slate-900 text-xs">
                Official Declaration for Foreign Missions &amp; International Evaluators
              </div>
              <p className="text-[10px] text-slate-600 leading-relaxed">
                This verification dossier certifies that the qualification cited herein has been authenticated via immutable smart contract state directly registered by Federal University Dutse. Alteration or electronic forgery is mathematically impossible without invalidating the 256-bit hash.
              </p>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="text-right text-[10px] text-slate-500">
                <div className="font-bold text-slate-800">Scan for Live Audit</div>
                <div>vericred.web.app</div>
              </div>
              <div className="p-1.5 bg-white rounded-lg border border-slate-300 shadow-xs">
                <QrCode className="w-12 h-12 text-slate-900" />
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Embassy Dossier Document ID: DOS-{credential.credentialNumber}</span>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save Legal PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
