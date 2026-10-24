'use client';

import React from 'react';
import Link from 'next/link';
import { ParallaxCard } from './parallax-card';
import { Award, Lock, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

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
      maxTilt={10}
      scale={1.01}
      glareColor="rgba(37, 99, 235, 0.12)"
      className="w-full max-w-xl mx-auto rounded-2xl"
    >
      <div className={`relative rounded-2xl bg-white border-2 ${
        isTampered ? 'border-red-400 shadow-red-100' : 'border-slate-200 shadow-xl'
      } p-6 sm:p-8 text-left select-none overflow-hidden transition-colors duration-300`}>
        
        {/* Subtle Watermark Guilloche / Seal Pattern */}
        <div className="absolute -right-8 -bottom-8 w-56 h-56 rounded-full border-[1.5px] border-slate-100 pointer-events-none opacity-50" />
        <div className="absolute -right-3 -bottom-3 w-44 h-44 rounded-full border-[1.5px] border-slate-100 pointer-events-none opacity-50" />

        {/* Certificate Header Bar */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4 mb-5">
          <div className="flex items-center space-x-3">
            {/* University Crest / Seal */}
            <div className="w-11 h-11 rounded-xl bg-[#102A43] text-white flex items-center justify-center shadow-sm">
              <Award className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <div className="text-[10px] font-mono tracking-wider text-blue-600 uppercase font-bold">
                Official Digital Credential
              </div>
              <h3 className="text-xs sm:text-sm font-extrabold text-[#102A43] tracking-tight leading-tight">
                {institution}
              </h3>
            </div>
          </div>

          {/* Real-Time Blockchain Verification Badge */}
          <div className="flex flex-col items-end">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border shadow-sm ${
                isTampered
                  ? 'bg-red-50 text-red-700 border-red-200 animate-pulse'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                  isTampered ? 'bg-red-600' : 'bg-emerald-600'
                }`}
              />
              {isTampered ? 'HASH MISMATCH' : 'ON-CHAIN VERIFIED'}
            </span>
            <span className="text-[9px] font-mono text-slate-400 mt-1">
              Sepolia #6,894,210
            </span>
          </div>
        </div>

        {/* Certificate Body */}
        <div className="space-y-3">
          <div className="text-[11px] text-slate-500 tracking-wide uppercase font-semibold">
            This is to certify that
          </div>

          <div className={`text-xl sm:text-2xl font-extrabold tracking-tight ${
            isTampered ? 'text-red-900' : 'text-[#102A43]'
          }`}>
            {recipientName}
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            having fulfilled all statutory curriculum and examination requirements has been admitted by Senate to the degree of
          </p>

          {/* Degree Highlight Box */}
          <div className={`p-3 rounded-xl border ${
            isTampered 
              ? 'bg-red-50/60 border-red-200' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="text-xs sm:text-sm font-bold text-slate-900">
              {degree}
            </div>
            <div className="text-[11px] font-mono text-slate-500 mt-1 flex items-center justify-between">
              <span>Class: First Class Honours (GPA: 4.85 / 5.00)</span>
              <span>Conferred: {graduationDate}</span>
            </div>
          </div>
        </div>

        {/* Cryptographic Footprint & Verification Meta */}
        <div className="mt-5 pt-4 border-t border-slate-100 grid sm:grid-cols-12 gap-3 items-center">
          
          {/* Hash & Serial Info (9 Cols) */}
          <div className="sm:col-span-9 space-y-1 font-mono text-[10px]">
            <div className="flex items-center space-x-2">
              <span className="text-slate-400 uppercase tracking-wider">Credential ID:</span>
              <span className="text-blue-600 font-bold">{credentialNumber}</span>
            </div>

            <div className="flex items-center space-x-2 truncate">
              <span className="text-slate-400 uppercase tracking-wider flex-shrink-0">
                SHA-256 Commit:
              </span>
              <span
                className={`truncate ${
                  isTampered ? 'text-red-600 font-bold line-through' : 'text-slate-600'
                }`}
                title={canonicalHash}
              >
                {canonicalHash.slice(0, 16)}...{canonicalHash.slice(-10)}
              </span>
            </div>

            <div className="flex items-center space-x-1.5 text-[9px] text-slate-500 pt-0.5">
              <Lock className="w-3 h-3 text-emerald-600" />
              <span>RFC 8785 Canonical &bull; Zero Student PII On-Chain</span>
            </div>
          </div>

          {/* Scannable Verification QR Code (3 Cols) */}
          <div className="sm:col-span-3 flex justify-end">
            <Link
              href={`/verify/${credentialNumber}`}
              className="group p-1.5 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-blue-500 transition-all flex flex-col items-center justify-center text-slate-900"
              title="Click to audit live verification"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=https://vericred.web.app/verify/${credentialNumber}`}
                alt="QR Verification Stamp"
                className="w-12 h-12"
              />
              <span className="text-[8px] font-bold font-mono text-slate-600 mt-0.5 uppercase group-hover:text-blue-600">
                Audit Proof
              </span>
            </Link>
          </div>

        </div>

      </div>
    </ParallaxCard>
  );
}
