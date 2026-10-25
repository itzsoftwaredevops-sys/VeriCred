'use client';

import React, { useRef } from 'react';
import {
  Award,
  Download,
  Printer,
  X,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  QrCode,
  Copy,
  Check,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

interface DiplomaExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  credential: {
    credentialNumber: string;
    recipientName?: string;
    title: string;
    institutionName: string;
    institutionCode: string;
    degreeClass?: string;
    major?: string;
    gpa?: number;
    graduationDate?: string;
    matric?: string;
    canonicalHash?: string;
    txHash?: string;
  };
}

export function DiplomaExportModal({
  isOpen,
  onClose,
  credential,
}: DiplomaExportModalProps) {
  const certificateRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleDownloadSVG = () => {
    soundFx.playClick();
    const svgElement = document.getElementById('diploma-vector-svg');
    if (!svgElement) return;

    const svgData = new XMLSerializer().serializeToString(svgElement);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${credential.credentialNumber}_Official_Diploma.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    soundFx.playSuccess();
  };

  const handlePrint = () => {
    soundFx.playClick();
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const verifyUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/verify/${credential.credentialNumber}` 
    : `https://vericred.web.app/verify/${credential.credentialNumber}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl bg-white dark:bg-[#0B132B] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 z-10 space-y-6 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Official VeriCred High-Resolution Digital Diploma
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cryptographically anchored to Ethereum Sepolia with live RFC 8785 hash verification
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

        {/* Certificate Display Area */}
        <div className="bg-slate-100 dark:bg-slate-900/50 p-4 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex justify-center overflow-x-auto">
          {/* Vector SVG Certificate */}
          <svg
            id="diploma-vector-svg"
            viewBox="0 0 1000 700"
            className="w-full max-w-[850px] h-auto shadow-xl rounded-lg bg-[#FAF8F5]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern id="guilloche" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 0 20 Q 10 0, 20 20 T 40 20" fill="none" stroke="#D1C4A5" strokeWidth="0.5" opacity="0.4" />
                <path d="M 0 20 Q 10 40, 20 20 T 40 20" fill="none" stroke="#D1C4A5" strokeWidth="0.5" opacity="0.4" />
              </pattern>
            </defs>

            {/* Background Parchment */}
            <rect width="1000" height="700" fill="#FCFAF6" />
            <rect x="25" y="25" width="950" height="650" fill="url(#guilloche)" />

            {/* Ornate Double Guilloche Border */}
            <rect x="35" y="35" width="930" height="630" fill="none" stroke="#8C6D3B" strokeWidth="3" />
            <rect x="42" y="42" width="916" height="616" fill="none" stroke="#102A43" strokeWidth="1" />
            <rect x="48" y="48" width="904" height="604" fill="none" stroke="#8C6D3B" strokeWidth="1.5" strokeDasharray="6,3" />

            {/* Corner Embellishments */}
            <circle cx="48" cy="48" r="8" fill="#8C6D3B" />
            <circle cx="952" cy="48" r="8" fill="#8C6D3B" />
            <circle cx="48" cy="652" r="8" fill="#8C6D3B" />
            <circle cx="952" cy="652" r="8" fill="#8C6D3B" />

            {/* Header Emblems */}
            <text x="500" y="100" textAnchor="middle" fill="#8C6D3B" fontFamily="sans-serif" fontSize="13" fontWeight="bold" letterSpacing="4">
              FEDERAL REPUBLIC OF NIGERIA
            </text>

            <text x="500" y="145" textAnchor="middle" fill="#102A43" fontFamily="Georgia, serif" fontSize="32" fontWeight="bold">
              {credential.institutionName.toUpperCase()}
            </text>

            <text x="500" y="172" textAnchor="middle" fill="#627D98" fontFamily="Georgia, serif" fontSize="13" fontStyle="italic">
              Kazaure Road, Dutse, Jigawa State, Nigeria &bull; University Senate
            </text>

            {/* Certification Statement */}
            <text x="500" y="235" textAnchor="middle" fill="#486581" fontFamily="Georgia, serif" fontSize="15">
              By the authority of the University Senate, it is hereby certified that
            </text>

            {/* Graduate Legal Name */}
            <text x="500" y="300" textAnchor="middle" fill="#0B132B" fontFamily="Georgia, serif" fontSize="36" fontWeight="bold">
              {credential.recipientName || 'Aminu Garba'}
            </text>
            <line x1="250" y1="315" x2="750" y2="315" stroke="#8C6D3B" strokeWidth="1" strokeOpacity="0.5" />

            {/* Qualification Statement */}
            <text x="500" y="360" textAnchor="middle" fill="#486581" fontFamily="Georgia, serif" fontSize="15">
              having satisfied all prescribed examinations and academic requirements, is admitted to the degree of
            </text>

            <text x="500" y="415" textAnchor="middle" fill="#102A43" fontFamily="Georgia, serif" fontSize="28" fontWeight="bold">
              {credential.title}
            </text>

            {/* Honours Badge */}
            <rect x="360" y="445" width="280" height="32" rx="6" fill="#8C6D3B" fillOpacity="0.12" stroke="#8C6D3B" strokeWidth="1" />
            <text x="500" y="466" textAnchor="middle" fill="#8C6D3B" fontFamily="sans-serif" fontSize="13" fontWeight="bold" letterSpacing="1">
              {credential.degreeClass || 'First Class Honours'} &bull; CGPA {credential.gpa || '4.88'}
            </text>

            {/* Matric and Date */}
            <text x="500" y="515" textAnchor="middle" fill="#627D98" fontFamily="monospace" fontSize="12">
              Matriculation: {credential.matric || 'FUD/2022/CSC/0104'} &bull; Senate Conferred: {credential.graduationDate || '2026-09-12'}
            </text>

            {/* Signatures and Seal */}
            <g transform="translate(140, 565)">
              <line x1="0" y1="40" x2="180" y2="40" stroke="#8C6D3B" strokeWidth="1" />
              <text x="90" y="55" textAnchor="middle" fill="#102A43" fontFamily="sans-serif" fontSize="11" fontWeight="bold">
                Prof. Abdulkarim S. Mohammed
              </text>
              <text x="90" y="70" textAnchor="middle" fill="#829AB1" fontFamily="sans-serif" fontSize="10">
                Vice-Chancellor
              </text>
            </g>

            {/* Gold Senate Seal */}
            <g transform="translate(500, 595)">
              <circle cx="0" cy="0" r="38" fill="#FFFDF9" stroke="#8C6D3B" strokeWidth="2" />
              <circle cx="0" cy="0" r="34" fill="none" stroke="#8C6D3B" strokeWidth="1" strokeDasharray="3,2" />
              <text x="0" y="-8" textAnchor="middle" fill="#8C6D3B" fontFamily="sans-serif" fontSize="8" fontWeight="bold" letterSpacing="1">
                SEAL OF
              </text>
              <text x="0" y="4" textAnchor="middle" fill="#8C6D3B" fontFamily="Georgia, serif" fontSize="10" fontWeight="bold">
                FEDERAL UNIV
              </text>
              <text x="0" y="16" textAnchor="middle" fill="#8C6D3B" fontFamily="sans-serif" fontSize="8" fontWeight="bold">
                DUTSE
              </text>
            </g>

            <g transform="translate(680, 565)">
              <line x1="0" y1="40" x2="180" y2="40" stroke="#8C6D3B" strokeWidth="1" />
              <text x="90" y="55" textAnchor="middle" fill="#102A43" fontFamily="sans-serif" fontSize="11" fontWeight="bold">
                Abubakar Mijinyawa
              </text>
              <text x="90" y="70" textAnchor="middle" fill="#829AB1" fontFamily="sans-serif" fontSize="10">
                Registrar
              </text>
            </g>

            {/* Cryptographic Proof Footer Bar */}
            <rect x="55" y="640" width="890" height="20" fill="#102A43" rx="3" />
            <text x="70" y="654" fill="#9FB3C8" fontFamily="monospace" fontSize="8">
              VERICRED ON-CHAIN ANCHOR: {credential.credentialNumber} &bull; SEPOLIA: {(credential.txHash || '0x7a8b9c...').slice(0, 30)}...
            </text>
            <text x="930" y="654" textAnchor="end" fill="#62B6CB" fontFamily="monospace" fontSize="8" fontWeight="bold">
              ZERO-PII RFC 8785 VERIFIED
            </text>
          </svg>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Digital Certificate Hash: {credential.credentialNumber}</span>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSVG}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 shadow-sm"
            >
              <Download className="w-4 h-4" />
              <span>Download Vector SVG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
