'use client';

import React, { useState } from 'react';
import {
  Calculator,
  TrendingUp,
  Clock,
  ShieldCheck,
  Building2,
  DollarSign,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

export function UniversityRoiCalculator() {
  const [studentCount, setStudentCount] = useState<number>(18000); // FUD scale

  // Assumptions based on NUC Nigerian Higher Education benchmarks:
  // - Annual graduates ~ 22% of total population
  // - Average 2.8 verification/transcript requests per graduate over 3 years
  // - Cost per physical courier & secure parchment paper ~ ₦4,500 ($5.50)
  // - Average staff time per verification ~ 40 minutes (0.67 hrs)

  const annualGraduates = Math.round(studentCount * 0.22);
  const annualVerificationRequests = Math.round(annualGraduates * 2.8);
  const paperAndCourierSavedNgn = annualVerificationRequests * 4500;
  const paperAndCourierSavedUsd = Math.round(paperAndCourierSavedNgn / 1450);
  const staffHoursSaved = Math.round(annualVerificationRequests * 0.67);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStudentCount(parseInt(e.target.value, 10));
  };

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6 sm:p-9 space-y-7 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                University Consortium Institutional ROI &amp; Savings Calculator
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                ENTERPRISE MODEL
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Calculate tangible annual financial and labor savings by replacing physical transcripts and courier dispatches with VeriCred on-chain proofs.
            </p>
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          <div className="text-[10px] uppercase font-mono text-slate-400">Target University</div>
          <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
            e.g. Federal University Dutse
          </div>
        </div>
      </div>

      {/* Slider Control */}
      <div className="space-y-3 p-5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Total Enrolled Student Population:
          </label>
          <span className="text-lg font-extrabold text-blue-600 dark:text-teal-400 font-mono">
            {studentCount.toLocaleString()} Students
          </span>
        </div>

        <input
          type="range"
          min="3000"
          max="60000"
          step="1000"
          value={studentCount}
          onChange={handleSliderChange}
          className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />

        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
          <span>3,000 (Small College)</span>
          <span>18,000 (Federal Univ Dutse)</span>
          <span>60,000 (Major State Mega-Campus)</span>
        </div>
      </div>

      {/* 4 Impact Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Money Saved */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-mono">
              Annual Paper &amp; Courier Saved
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">
            ₦{(paperAndCourierSavedNgn / 1000000).toFixed(1)}M
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Approx. ~${paperAndCourierSavedUsd.toLocaleString()} USD/yr
          </div>
        </div>

        {/* Card 2: Staff Hours */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-500/10 to-indigo-500/5 border border-blue-500/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 font-mono">
              Registrar Hours Saved
            </span>
            <Clock className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">
            {staffHoursSaved.toLocaleString()} hrs
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Zero physical registry search delays
          </div>
        </div>

        {/* Card 3: Verification Speed */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-500/10 to-pink-500/5 border border-purple-500/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 font-mono">
              Audit Latency
            </span>
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono">
            &lt; 1.4s
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Down from 28-day courier turnaround
          </div>
        </div>

        {/* Card 4: Forged Degrees */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 font-mono">
              Certificate Fraud Risk
            </span>
            <ShieldCheck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
            0% (ELIMINATED)
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Mathematical 256-bit collision safety
          </div>
        </div>
      </div>

      {/* Bottom CTA for University Leadership */}
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2.5 text-slate-600 dark:text-slate-300">
          <Building2 className="w-4 h-4 text-blue-600" />
          <span>
            Are you a University Vice-Chancellor, Registrar, or Director of ICT?
          </span>
        </div>

        <a
          href="/institutions"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95 flex-shrink-0"
        >
          <span>Request Consortium Onboarding</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
