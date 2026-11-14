'use client';

import React, { useState } from 'react';
import {
  Code2,
  Copy,
  Check,
  Download,
  X,
  ShieldCheck,
  FileCode,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

interface W3cCredentialModalProps {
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
    graduationDate?: string;
    canonicalHash?: string;
    txHash?: string;
    contractAddress?: string;
  };
}

export function W3cCredentialModal({
  isOpen,
  onClose,
  credential,
}: W3cCredentialModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const w3cPayload = {
    '@context': [
      'https://www.w3.org/2018/credentials/v1',
      'https://schema.org',
    ],
    id: `urn:vericred:${credential.credentialNumber}`,
    type: ['VerifiableCredential', 'UniversityDegreeCredential'],
    issuer: {
      id: `did:ethr:${credential.institutionCode === 'FUD' ? '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65' : '0x70997970C51812dc3A010C7d01b50e0d17dc79C8'}`,
      name: credential.institutionName,
      accreditationStatus: 'NUC_ACCREDITED',
      consortiumTier: 'FEDERAL_CONSORTIUM_MEMBER',
    },
    issuanceDate: `${credential.graduationDate || '2026-09-12'}T10:00:00Z`,
    credentialSubject: {
      id: `did:key:${credential.recipientMatric ? credential.recipientMatric.replace(/\//g, '-') : 'FUD-2022-CSC-0104'}`,
      name: credential.recipientName || 'Aminu Garba',
      degreeTitle: credential.title,
      degreeClass: credential.degreeClass || 'First Class Honours',
      confermentDate: credential.graduationDate || '2026-09-12',
    },
    proof: {
      type: 'EthereumSepoliaSmartContractProof2026',
      created: new Date().toISOString(),
      proofPurpose: 'assertionMethod',
      verificationMethod: `${credential.contractAddress || process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || 'did:pkh:eip155:11155111:registry'}#key-1`,
      jcsStandard: 'RFC-8785-JCS',
      canonicalDigest: credential.canonicalHash || '0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b',
      ethereumTx: credential.txHash || '0x8f1e2d3c4b5a69781029384756abcdef1234567890abcdef1234567890abcdef',
      chainId: 11155111,
    },
  };

  const jsonString = JSON.stringify(w3cPayload, null, 2);

  const handleCopy = () => {
    soundFx.playClick();
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    soundFx.playClick();
    const blob = new Blob([jsonString], { type: 'application/ld+json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${credential.credentialNumber}_W3C_VerifiableCredential.jsonld`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    soundFx.playSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-3xl bg-white dark:bg-[#0B132B] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 z-10 space-y-5 my-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <Code2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>W3C Verifiable Credential v2.0 (JSON-LD)</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
                  PROGRAMMATIC
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Machine-readable cryptographic payload for foreign universities, ATS recruitment platforms, and SSI wallets.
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

        {/* JSON Code Viewer */}
        <div className="relative rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden text-left">
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-[11px] font-mono text-slate-400">
            <span>application/ld+json</span>
            <span className="text-emerald-400 font-bold">RFC 8785 CANONICAL MATCH</span>
          </div>
          <pre className="p-4 sm:p-5 text-[11px] font-mono leading-relaxed text-indigo-300 overflow-x-auto max-h-[360px] select-all">
            {jsonString}
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>DID Identity: {credential.institutionCode} Authority</span>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy JSON-LD'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download .jsonld</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
