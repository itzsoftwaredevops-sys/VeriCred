'use client';

import React, { useState, useEffect } from 'react';
import {
  Cpu,
  ShieldCheck,
  ShieldAlert,
  Binary,
  RotateCw,
  Sparkles,
  Zap,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Copy,
  Check,
  FileCode,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

const DEFAULT_CREDENTIAL = {
  classOfDegree: 'First Class Honours',
  confermentDate: '2026-09-12',
  cumulativeGpa: 4.88,
  degreeMajor: 'Computer Science',
  degreeTitle: 'Bachelor of Science in Computer Science',
  institutionCode: 'FUD',
  studentEmail: 'aminu.garba@fud.edu.ng',
  studentMatric: 'FUD/2022/CSC/0104',
  studentName: 'Aminu Garba',
};

async function sha256Hex(str: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  const hashArr = Array.from(new Uint8Array(hashBuf));
  return '0x' + hashArr.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function CryptographicLabSandbox() {
  const [data, setData] = useState(DEFAULT_CREDENTIAL);
  const [isTampered, setIsTampered] = useState(false);
  const [tamperedField, setTamperedField] = useState<'gpa' | 'name' | 'degree'>('gpa');
  const [canonicalString, setCanonicalString] = useState('');
  const [computedHash, setComputedHash] = useState('');
  const [expectedHash, setExpectedHash] = useState('');
  const [copiedHash, setCopiedHash] = useState(false);

  // Compute canonical hash
  useEffect(() => {
    async function compute() {
      // Clean object
      const targetObj: any = { ...data };
      if (isTampered) {
        if (tamperedField === 'gpa') targetObj.cumulativeGpa = 5.0;
        if (tamperedField === 'name') targetObj.studentName = 'Aminu Garba (Hon.)';
        if (tamperedField === 'degree') targetObj.classOfDegree = 'First Class Distinction';
      }

      // RFC 8785: Keys sorted lexicographically, no whitespace between tokens
      const sortedKeys = Object.keys(targetObj).sort();
      const canonical = JSON.stringify(targetObj, sortedKeys);
      setCanonicalString(canonical);

      const hash = await sha256Hex(canonical);
      setComputedHash(hash);
    }

    compute();
  }, [data, isTampered, tamperedField]);

  // Baseline expected hash
  useEffect(() => {
    async function baseline() {
      const sortedKeys = Object.keys(DEFAULT_CREDENTIAL).sort();
      const canonical = JSON.stringify(DEFAULT_CREDENTIAL, sortedKeys);
      const hash = await sha256Hex(canonical);
      setExpectedHash(hash);
    }
    baseline();
  }, []);

  const handleToggleTamper = () => {
    const nextState = !isTampered;
    setIsTampered(nextState);
    if (nextState) {
      soundFx.playTamperWarning();
    } else {
      soundFx.playSuccess();
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(true);
    soundFx.playClick();
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const isMatching = computedHash === expectedHash;

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-500/20">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Interactive Cryptographic Lab &amp; Tamper Playground
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                RFC 8785 JCS
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulate live byte manipulation and observe why forging academic credentials on Ethereum is mathematically impossible.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleTamper}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 active:scale-95 shadow-sm ${
              isTampered
                ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {isTampered ? (
              <>
                <AlertTriangle className="w-4 h-4 text-white" />
                <span>Reset to Authentic Senate Record</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Simulate Rogue Tampering</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tamper Control Bar */}
      {isTampered && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-rose-900 dark:text-rose-200 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0" />
            <div>
              <span className="font-bold">Tamper Mode Active: </span>
              Select which degree parameter to fraudulently manipulate:
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setTamperedField('gpa');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                tamperedField === 'gpa'
                  ? 'bg-rose-600 text-white font-bold'
                  : 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300'
              }`}
            >
              Inflate CGPA (4.88 &rarr; 5.0)
            </button>
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setTamperedField('name');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                tamperedField === 'name'
                  ? 'bg-rose-600 text-white font-bold'
                  : 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300'
              }`}
            >
              Alter Graduate Name
            </button>
          </div>
        </div>
      )}

      {/* Two Column Cryptographic Pipeline */}
      <div className="grid md:grid-cols-2 gap-6 items-stretch">
        {/* LEFT: Canonical JSON */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <FileCode className="w-4 h-4 text-blue-600" />
              <span>Deterministic RFC 8785 Canonical JSON</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {canonicalString.length} bytes UTF-8
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200 break-all h-44 overflow-y-auto select-all">
            {canonicalString}
          </div>
          <p className="text-[11px] text-slate-400">
            Keys sorted lexicographically (ASCII), unescaped Unicode, zero extraneous spaces.
          </p>
        </div>

        {/* RIGHT: SHA-256 Digest & Verdict */}
        <div className="space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <Binary className="w-4 h-4 text-indigo-600" />
                <span>Computed 256-Bit SHA-256 Digest</span>
              </span>
              <button
                type="button"
                onClick={() => handleCopy(computedHash)}
                className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                {copiedHash ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copiedHash ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className={`p-4 rounded-2xl border font-mono text-xs break-all transition-colors duration-200 ${
              isMatching
                ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-50/60 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
            }`}>
              {computedHash}
            </div>
          </div>

          {/* Real-time Verdict */}
          <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
            isMatching
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-300'
          }`}>
            <div className="flex items-center space-x-3">
              {isMatching ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 flex-shrink-0" />
              )}
              <div>
                <div className="font-bold text-xs uppercase tracking-wider font-mono">
                  {isMatching ? 'CRYPTOGRAPHIC MATCH &bull; 100% AUTHENTIC' : 'TAMPER DETECTED &bull; CORRUPTED RECORD'}
                </div>
                <div className="text-[11px] opacity-90">
                  {isMatching
                    ? 'Digest exactly matches Ethereum Sepolia smart contract state.'
                    : 'Avalanche effect triggered: digest does not match on-chain anchor.'}
                </div>
              </div>
            </div>

            <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
              isMatching
                ? 'bg-emerald-600 text-white'
                : 'bg-rose-600 text-white'
            }`}>
              {isMatching ? 'VALID' : 'FAILED'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
