'use client';

import React from 'react';
import Link from 'next/link';
import { ParallaxCard } from './parallax-card';
import { ShieldCheck, ExternalLink, QrCode, Award, CheckCircle2, Lock } from 'lucide-react';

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
  recipientName = 'Chinedu Adeleke',
  degree = 'Bachelor of Science (First Class Honours) in Software Engineering',
  institution = 'Federal University of Technology, Akure (FUTA)',
  credentialNumber = 'VC-2026-FUTA-001042',
  canonicalHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  graduationDate = 'October 15, 2026',
  status = 'ACTIVE',
  isTampered = false,
}: InteractiveDiplomaProps) {
  return (
    <ParallaxCard
      maxTilt={12}
      scale={1.02}
      glareColor="rgba(56, 189, 248, 0.35)"
      className="w-full max-w-xl mx-auto rounded-3xl"
    >
      <div className="relative rounded-3xl bg-gradient-to-br from-[#0c1333] via-[#080d26] to-[#120f38] border border-cyan-500/30 p-7 sm:p-9 shadow-2xl shadow-blue-950/60 overflow-hidden text-left select-none">
        
        {/* Holographic Border Shimmer Overlay */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 pointer-events-none" />
        
        {/* Subtle Watermark Guilloche Pattern */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full border-[1.5px] border-cyan-500/10 pointer-events-none opacity-40" />
        <div className="absolute -right-6 -bottom-6 w-52 h-52 rounded-full border-[1.5px] border-purple-500/10 pointer-events-none opacity-40" />

        {/* Certificate Header Bar */}
        <div className="flex items-start justify-between border-b border-slate-800/80 pb-5 mb-6">
          <div className="flex items-center space-x-3.5">
            {/* University Crest / Seal */}
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 p-[1.5px] flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <div className="w-full h-full rounded-[14px] bg-[#070b22] flex items-center justify-center">
                <Award className="w-6 h-6 text-cyan-300" />
              </div>
            </div>
            <div>
              <div className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase font-semibold">
                Official Digital Credential
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight leading-tight">
                {institution}
              </h3>
            </div>
          </div>

          {/* Real-Time Blockchain Verification Badge */}
          <div className="flex flex-col items-end">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border shadow-sm ${
                isTampered
                  ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
                  : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  isTampered ? 'bg-red-400' : 'bg-emerald-400'
                }`}
              />
              {isTampered ? 'HASH MISMATCH' : 'ON-CHAIN VERIFIED'}
            </span>
            <span className="text-[9px] font-mono text-slate-500 mt-1">
              Sepolia #6,894,210
            </span>
          </div>
        </div>

        {/* Certificate Body */}
        <div className="space-y-4">
          <div className="text-xs text-slate-400 tracking-wide uppercase font-medium">
            This is to certify that
          </div>

          <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            {recipientName}
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            having fulfilled all statutory curriculum and examination requirements has been admitted by Senate to the degree of
          </p>

          {/* Degree Highlight Box */}
          <div className="p-3.5 rounded-2xl bg-[#0e1742]/80 border border-slate-700/60 shadow-inner">
            <div className="text-xs sm:text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-purple-300">
              {degree}
            </div>
            <div className="text-[11px] font-mono text-slate-400 mt-1 flex items-center justify-between">
              <span>Class: First Class (GPA: 4.85 / 5.00)</span>
              <span>Conferred: {graduationDate}</span>
            </div>
          </div>
        </div>

        {/* Cryptographic Footprint & Interactive Verification Meta */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 grid sm:grid-cols-12 gap-4 items-center">
          
          {/* Hash & Serial Info (9 Cols) */}
          <div className="sm:col-span-9 space-y-1.5 font-mono text-[10px]">
            <div className="flex items-center space-x-2">
              <span className="text-slate-500 uppercase tracking-wider">Credential ID:</span>
              <span className="text-cyan-400 font-bold">{credentialNumber}</span>
            </div>

            <div className="flex items-center space-x-2 truncate">
              <span className="text-slate-500 uppercase tracking-wider flex-shrink-0">
                SHA-256 Commit:
              </span>
              <span
                className={`truncate ${
                  isTampered ? 'text-red-400 font-bold line-through' : 'text-slate-400'
                }`}
                title={canonicalHash}
              >
                {canonicalHash.slice(0, 16)}...{canonicalHash.slice(-10)}
              </span>
            </div>

            <div className="flex items-center space-x-2 text-[9px] text-slate-500">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>RFC 8785 Deterministic Canonicalization &bull; Zero Student PII On-Chain</span>
            </div>
          </div>

          {/* Scannable Verification QR Code (3 Cols) */}
          <div className="sm:col-span-3 flex justify-end">
            <Link
              href={`/verify/${credentialNumber}`}
              className="group p-2 rounded-2xl bg-white border border-slate-200 shadow-md hover:scale-105 transition-transform flex flex-col items-center justify-center text-slate-900"
              title="Click to audit live verification"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=https://vericred.web.app/verify/${credentialNumber}`}
                alt="QR Verification Stamp"
                className="w-14 h-14"
              />
              <span className="text-[8px] font-bold font-mono text-slate-800 mt-1 uppercase tracking-tighter group-hover:text-blue-600">
                Audit Proof
              </span>
            </Link>
          </div>

        </div>

      </div>
    </ParallaxCard>
  );
}
