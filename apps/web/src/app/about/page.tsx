'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import {
  ShieldCheck,
  Award,
  Lock,
  Building2,
  Cpu,
  GraduationCap,
  Users,
  CheckCircle2,
  ArrowRight,
  Terminal,
  FileText,
  Boxes,
  Zap,
  Globe,
  Share2,
  Shield,
  Check,
} from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      title: 'Deterministic RFC 8785 Canonicalization',
      subtitle: 'Mathematical Invariance',
      desc: 'Eliminates hash mismatches caused by key reordering, spacing, or JSON formatting differences. Guarantees that any external auditor evaluating the same credential computes the exact identical cryptographic commitment.',
      icon: Cpu,
      color: 'bg-blue-50 text-blue-600 border-blue-200',
    },
    {
      title: 'Zero-PII On-Chain Anchoring',
      subtitle: 'Privacy By Design',
      desc: 'No student name, date of birth, matriculation number, or course grades ever touch the blockchain. Only a one-way 32-byte cryptographic root hash is committed, strictly complying with GDPR and NDPR laws.',
      icon: Lock,
      color: 'bg-teal-50 text-teal-600 border-teal-200',
    },
    {
      title: 'Zero-Gas Registrar Relayer Pattern',
      subtitle: 'Frictionless University UX',
      desc: 'University registrars and examination officers can issue, anchor, and manage credentials with a single click without managing browser extension wallets, seed phrases, or cryptocurrency balances.',
      icon: Zap,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    },
    {
      title: 'Independent 4-Point Verification Audit',
      subtitle: 'Instant Public Proof',
      desc: 'Employers and credential evaluators can verify certificates instantly across 4 independent cryptographic dimensions: Institutional Registry Existence, RFC 8785 Integrity, Blockchain Proof, and Status.',
      icon: ShieldCheck,
      color: 'bg-purple-50 text-purple-600 border-purple-200',
    },
  ];

  const partners = [
    { name: 'Federal University Dutse (Flagship)', code: 'FUD', state: 'Jigawa, Nigeria' },
    { name: 'Federal University of Technology, Akure', code: 'FUTA', state: 'Ondo, Nigeria' },
    { name: 'University of Lagos', code: 'UNILAG', state: 'Lagos, Nigeria' },
    { name: 'Ahmadu Bello University', code: 'ABU', state: 'Zaria, Nigeria' },
    { name: 'Bayero University, Kano', code: 'BUK', state: 'Kano, Nigeria' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <PublicHeader />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="py-16 sm:py-24 bg-white dark:bg-[#080B10] border-b border-slate-200/80 dark:border-slate-800 transition-colors">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
              <span>About VeriCred</span>
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
              <span>Higher Education Trust Infrastructure</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight max-w-4xl mx-auto">
              Eliminating Credential Forgery with{' '}
              <span className="text-blue-600 dark:text-blue-400">
                Verifiable Cryptography
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-3xl mx-auto leading-relaxed">
              VeriCred solves the persistent global crisis of certificate forgery, slow manual transcript verification, and employer credential fraud. By fusing deterministic RFC 8785 canonicalization with Ethereum smart contracts, we establish permanent, tamper-evident academic truth while protecting student privacy.
            </p>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/verify"
                className="px-6 py-3 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition"
              >
                Launch Verification Engine
              </Link>
              <Link
                href="/docs"
                className="px-6 py-3 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-subtle"
              >
                Inspect Architecture Specs
              </Link>
            </div>
          </div>
        </section>

        {/* 4 CORE ARCHITECTURAL PILLARS */}
        <section className="py-20 container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest block mb-2">
              Engineering Foundations
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              The 4 Architectural Guarantees
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              How VeriCred achieves mathematically tamper-proof verification with zero user friction.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="p-8 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle hover:shadow-elevated transition flex flex-col justify-between"
                >
                  <div>
                    <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-6 shadow-sm ${pillar.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-1">
                      {pillar.subtitle}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
                    <span>Architectural Guarantee #{idx + 1}</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ACCREDITED UNIVERSITY NETWORK */}
        <section className="py-16 bg-white dark:bg-[#080B10] border-y border-slate-200/80 dark:border-slate-800 transition-colors">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest block mb-2">
                University Consortium
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Accredited University Coalition
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                Interoperable institutional nodes connecting Student Information Systems (SIS) directly to the Ethereum registry.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {partners.map((uni, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-[#131D31] transition flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs mb-3 border border-blue-200 dark:border-blue-800">
                      {uni.code}
                    </div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                      {uni.name}
                    </h3>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{uni.state}</div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Pilot Node Active
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* RESEARCH & ENGINEERING PEDIGREE */}
        <section className="py-20 container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400 shadow-sm">
            <GraduationCap className="w-8 h-8" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Software Engineering Research &amp; Industrial Architecture
          </h2>

          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            VeriCred was architected and engineered by <strong>Abdulganiyyu Mustapha Muhammad</strong> as an institutional-grade decentralized academic qualification protocol under advanced Software Engineering principles. Designed for federated university consortia, verified across comprehensive cryptographic test suites, and anchored to the Ethereum Sepolia network.
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 dark:text-slate-400 font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>100 Automated Tests Passed</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Ethereum Sepolia Anchored</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Open Source MIT License</span>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
