'use client';

import React from 'react';
import Link from 'next/link';
import { ParallaxCard } from './parallax-card';
import { soundFx } from '../lib/sound-fx';
import {
  Award,
  Lock,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Printer,
  Download,
  Share2,
} from 'lucide-react';

interface InteractiveDiplomaProps {
  recipientName?: string;
  degree?: string;
  institution?: string;
  credentialNumber?: string;
  canonicalHash?: string;
  graduationDate?: string;
  status?: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
  isTampered?: boolean;
}

export function InteractiveCredentialDiploma({
  recipientName = 'Aminu Garba',
  degree = 'Bachelor of Science (First Class Honours) in Software Engineering',
  institution = 'Federal University Dutse (FUD)',
  credentialNumber = 'VC-2026-FUD-001042',
  canonicalHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  graduationDate = 'October 15, 2026',
  status = 'ACTIVE',
  isTampered = false,
}: InteractiveDiplomaProps) {
  const handlePrint = (e: React.MouseEvent) => {
    e.preventDefault();
    soundFx.playClick();
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-3">
      <ParallaxCard
        maxTilt={8}
        scale={1.01}
        glareColor="rgba(37, 99, 235, 0.14)"
        className="w-full rounded-2xl"
      >
        <div
          className={`relative rounded-2xl bg-white dark:bg-[#0F172A] border-2 ${
            isTampered
              ? 'border-red-400 dark:border-red-500/80 shadow-red-100 dark:shadow-red-950/30'
              : 'border-slate-200 dark:border-slate-700/80 shadow-xl'
          } p-6 sm:p-8 text-left select-none overflow-hidden transition-all duration-300 text-slate-900 dark:text-slate-100 print:shadow-none print:border-slate-300`}
        >
          {/* Holographic Security Border Accent */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 via-blue-600 to-indigo-600" />

          {/* Subtle Watermark Guilloche / Seal Pattern */}
          <div className="absolute -right-8 -bottom-8 w-56 h-56 rounded-full border-[1.5px] border-slate-100 dark:border-slate-800 pointer-events-none opacity-40" />
          <div className="absolute -right-3 -bottom-3 w-44 h-44 rounded-full border-[1.5px] border-slate-100 dark:border-slate-800 pointer-events-none opacity-40" />

          {/* Certificate Header Bar */}
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-5">
            <div className="flex items-center space-x-3">
              {/* University Crest / Seal */}
              <div className="w-11 h-11 rounded-xl bg-[#102A43] dark:bg-slate-800 text-white flex items-center justify-center shadow-sm border border-emerald-500/30">
                <Award className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <div className="text-[10px] font-mono tracking-wider text-blue-600 dark:text-blue-400 uppercase font-bold">
                  Official Digital Credential
                </div>
                <h3 className="text-xs sm:text-sm font-extrabold text-[#102A43] dark:text-white tracking-tight leading-tight">
                  {institution}
                </h3>
              </div>
            </div>

            {/* Real-Time Blockchain Verification Badge */}
            <div className="flex flex-col items-end">
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border shadow-sm ${
                  isTampered
                    ? 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800 animate-pulse'
                    : 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                    isTampered ? 'bg-red-600 dark:bg-red-400' : 'bg-emerald-600 dark:bg-emerald-400'
                  }`}
                />
                {isTampered ? 'HASH MISMATCH' : 'ON-CHAIN VERIFIED'}
              </span>
              <span className="text-[9px] font-mono text-slate-400 dark:text-slate-500 mt-1">
                Sepolia #6,894,210
              </span>
            </div>
          </div>

          {/* Certificate Body */}
          <div className="space-y-3">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 tracking-wide uppercase font-semibold">
              This is to certify that
            </div>

            <div
              className={`text-xl sm:text-2xl font-extrabold tracking-tight ${
                isTampered ? 'text-red-600 dark:text-red-400' : 'text-[#102A43] dark:text-white'
              }`}
            >
              {recipientName}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              having fulfilled all statutory curriculum and examination requirements has been admitted by Senate to the degree of
            </p>

            {/* Degree Highlight Box */}
            <div
              className={`p-3.5 rounded-xl border ${
                isTampered
                  ? 'bg-red-50/60 dark:bg-red-950/30 border-red-200 dark:border-red-800'
                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {degree}
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center justify-between gap-1">
                <span>Class: First Class Honours (GPA: 4.85 / 5.00)</span>
                <span>Conferred: {graduationDate}</span>
              </div>
            </div>
          </div>

          {/* Cryptographic Footprint & Verification Meta */}
          <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid sm:grid-cols-12 gap-3 items-center">
            {/* Hash & Serial Info (9 Cols) */}
            <div className="sm:col-span-9 space-y-1 font-mono text-[10px]">
              <div className="flex items-center space-x-2">
                <span className="text-slate-400 dark:text-slate-500 uppercase tracking-wider">Credential ID:</span>
                <span className="text-blue-600 dark:text-blue-400 font-bold">{credentialNumber}</span>
              </div>

              <div className="flex items-center space-x-2 truncate">
                <span className="text-slate-400 dark:text-slate-500 uppercase tracking-wider flex-shrink-0">
                  SHA-256 Commit:
                </span>
                <span
                  className={`truncate ${
                    isTampered
                      ? 'text-red-600 dark:text-red-400 font-bold line-through'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                  title={canonicalHash}
                >
                  {canonicalHash.slice(0, 16)}...{canonicalHash.slice(-10)}
                </span>
              </div>

              <div className="flex items-center space-x-1.5 text-[9px] text-slate-500 dark:text-slate-400 pt-0.5">
                <Lock className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>RFC 8785 Canonical &bull; Zero Student PII On-Chain</span>
              </div>
            </div>

            {/* Scannable Verification QR Code (3 Cols) */}
            <div className="sm:col-span-3 flex justify-end">
              <Link
                href={`/verify/${credentialNumber}`}
                className="group p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-blue-500 dark:hover:border-blue-400 transition-all flex flex-col items-center justify-center text-slate-900 dark:text-white"
                title="Click to audit live verification"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://vericred.web.app/verify/${credentialNumber}`}
                  alt="QR Verification Stamp"
                  className="w-12 h-12 rounded"
                />
                <span className="text-[8px] font-bold font-mono text-slate-600 dark:text-slate-400 mt-0.5 uppercase group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  Audit Proof
                </span>
              </Link>
            </div>
          </div>
        </div>
      </ParallaxCard>

      {/* Diploma Interactive Action Ribbon */}
      <div className="flex items-center justify-between px-1 print:hidden">
        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium flex items-center space-x-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          <span>Tamper-evident 256-bit hash commitment</span>
        </div>

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold active:scale-95 transition shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / Vector PDF</span>
        </button>
      </div>
    </div>
  );
}
