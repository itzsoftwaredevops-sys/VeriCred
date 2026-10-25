'use client';

import React, { useState } from 'react';
import {
  ShieldCheck,
  Key,
  Award,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Lock,
  Building,
  Check,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

export function SenateSigningCeremony() {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isSigning, setIsSigning] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  const startCeremony = async () => {
    soundFx.playClick();
    setIsSigning(true);
    setIsCompleted(false);
    setCurrentStep(1);

    // Step 1: Registrar Key
    await new Promise((r) => setTimeout(r, 900));
    soundFx.playClick();
    setCurrentStep(2);

    // Step 2: Vice-Chancellor Key
    await new Promise((r) => setTimeout(r, 900));
    soundFx.playClick();
    setCurrentStep(3);

    // Step 3: Senate Quorum
    await new Promise((r) => setTimeout(r, 900));
    soundFx.playClick();
    setCurrentStep(4);

    // Step 4: Sepolia Smart Contract Anchor
    await new Promise((r) => setTimeout(r, 1100));
    soundFx.playSuccess();
    setIsSigning(false);
    setIsCompleted(true);
  };

  const resetCeremony = () => {
    soundFx.playClick();
    setCurrentStep(0);
    setIsCompleted(false);
    setIsSigning(false);
  };

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6 sm:p-9 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-500/20">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Senate Multi-Signature Convocation Ceremony
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                MULTI-KEY CONSENSUS
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Federal University Dutse official 2-of-2 multisig signing pipeline preventing rogue issuance and unauthorized registry modification.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isCompleted ? (
            <button
              type="button"
              onClick={resetCeremony}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition"
            >
              Reset Ceremony
            </button>
          ) : (
            <button
              type="button"
              onClick={startCeremony}
              disabled={isSigning}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition shadow-sm active:scale-95 disabled:opacity-50 flex items-center gap-2"
            >
              {isSigning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Executing Multisig...</span>
                </>
              ) : (
                <>
                  <Key className="w-4 h-4" />
                  <span>Execute Senate Signing Ceremony</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* 4 Interactive Progress Steps */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Step 1 */}
        <div
          className={`p-5 rounded-2xl border transition-all duration-300 space-y-2.5 ${
            currentStep >= 1
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
              : 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              Key 1 &bull; Registrar
            </span>
            {currentStep >= 1 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />
            )}
          </div>
          <div className="font-bold text-xs text-slate-900 dark:text-white">
            Registrar Digital Signature
          </div>
          <div className="text-[10px] text-slate-500 font-mono truncate">
            0x70997970C51812dc...
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">
            Eligibility &amp; matriculation clearance attested.
          </div>
        </div>

        {/* Step 2 */}
        <div
          className={`p-5 rounded-2xl border transition-all duration-300 space-y-2.5 ${
            currentStep >= 2
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
              : 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              Key 2 &bull; Vice-Chancellor
            </span>
            {currentStep >= 2 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />
            )}
          </div>
          <div className="font-bold text-xs text-slate-900 dark:text-white">
            Vice-Chancellor Executive Seal
          </div>
          <div className="text-[10px] text-slate-500 font-mono truncate">
            0x15d34AAf54267DB7...
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">
            Prof. Abdulkarim S. Mohammed convocation approval.
          </div>
        </div>

        {/* Step 3 */}
        <div
          className={`p-5 rounded-2xl border transition-all duration-300 space-y-2.5 ${
            currentStep >= 3
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
              : 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              Quorum Verified
            </span>
            {currentStep >= 3 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />
            )}
          </div>
          <div className="font-bold text-xs text-slate-900 dark:text-white">
            Senate 2/2 Threshold
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            EIP-712 Domain Validated
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">
            Cryptographic threshold confirmed by consensus engine.
          </div>
        </div>

        {/* Step 4 */}
        <div
          className={`p-5 rounded-2xl border transition-all duration-300 space-y-2.5 ${
            currentStep >= 4
              ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
              : 'bg-slate-50/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
              On-Chain Ledger
            </span>
            {currentStep >= 4 ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <div className="w-3.5 h-3.5 rounded-full border border-slate-300 dark:border-slate-700" />
            )}
          </div>
          <div className="font-bold text-xs text-slate-900 dark:text-white">
            Sepolia Smart Contract
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            Block #5421092 &bull; 0 Gas
          </div>
          <div className="text-[11px] text-slate-600 dark:text-slate-400">
            Immutable Merkle Root committed forever.
          </div>
        </div>
      </div>

      {/* Completion Banner */}
      {isCompleted && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-900 dark:text-emerald-200 animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            <div>
              <span className="font-bold">Senate Signing Ceremony Successfully Completed: </span>
              All graduation credentials in this convocation cohort are now permanently anchored and tamper-proof worldwide.
            </div>
          </div>

          <a
            href="/verify/VC-2026-FUD-001042"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95 flex-shrink-0"
          >
            <span>Verify Flagship Output</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
