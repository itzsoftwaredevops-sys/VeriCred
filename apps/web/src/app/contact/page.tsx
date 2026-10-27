'use client';

import React from 'react';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import ContactWithGlobe from '../../components/ui/contact-with-globe';
import { ShieldCheck, Building2, Globe2, Clock, CheckCircle } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <PublicHeader showSearch={true} />

      <main className="flex-1">
        {/* Interactive Contact With 3D GlobeWireframe */}
        <ContactWithGlobe />

        {/* Consortium Hubs & Regional Telemetry */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-16 max-w-5xl">
          <div className="grid sm:grid-cols-3 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>African Regional Node</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Federal University Dutse &bull; Abuja National Liaison Office. FUD Innovation &bull; NUC Liaison Desk.
              </p>
              <div className="text-[11px] font-mono text-slate-400">Timezone: WAT (UTC+1)</div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                <Globe2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Global Embassy Desk</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Direct verification channel for foreign diplomatic missions, WES, and international credential evaluators.
              </p>
              <div className="text-[11px] font-mono text-slate-400">Response SLA: &lt; 4 Hours</div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Smart Contract Governance</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Ethereum Sepolia Ledger &bull; Contract: 0x01658...2Eb8F. Multi-Sig Convocation Authority Protocol.
              </p>
              <div className="text-[11px] font-mono text-slate-400">Network: Sepolia (11155111)</div>
            </div>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
