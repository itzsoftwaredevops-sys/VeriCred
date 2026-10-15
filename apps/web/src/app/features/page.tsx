'use client';

import React from 'react';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { Credential3DPedestal, Laptop3DIllustration } from '../../components/cyber-3d-illustrations';
import {
  ShieldCheck,
  Zap,
  Users,
  Lock,
  FileText,
  Building2,
  Boxes,
  Database,
  Code2,
  CheckCircle2,
  Shield,
  Layers,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export default function FeaturesPage() {
  const featureCards = [
    {
      id: 'auth',
      title: 'Secure Authentication',
      icon: Lock,
      iconBg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      description:
        'JWT-based authentication with refresh tokens, role-based access control and encrypted passwords.',
      checkpoints: [
        'JWT & Refresh Tokens',
        'Role-Based Access Control',
        'Secure Password Hashing',
      ],
    },
    {
      id: 'cred-mgmt',
      title: 'Credential Management',
      icon: FileText,
      iconBg: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      description:
        'Issue, manage and track academic credentials with a complete lifecycle and audit trail.',
      checkpoints: [
        'Credential Creation & Issuance',
        'Lifecycle Management (Draft → Active → ...)',
        'Audit Events & Logs',
      ],
    },
    {
      id: 'crypto',
      title: 'Cryptographic Integrity',
      icon: ShieldCheck,
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      description:
        'Deterministic hashing using RFC 8785 canonicalization and SHA-256 for tamper-evident credentials.',
      checkpoints: [
        'RFC 8785 Canonical JSON',
        'SHA-256 Hashing',
        'Tamper Detection',
      ],
    },
    {
      id: 'institution',
      title: 'Institution Management',
      icon: Building2,
      iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
      description:
        'Manage institutions, issuers and authorized users with complete data isolation.',
      checkpoints: [
        'Institution Registration',
        'Isolated Data Access',
        'Multi-Tenant Architecture',
      ],
    },
    {
      id: 'user-mgmt',
      title: 'User Management',
      icon: Users,
      iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
      description:
        'Create and manage users with defined roles and permissions.',
      checkpoints: [
        'Multiple User Roles',
        'Permission Controls',
        'User Activity Tracking',
      ],
    },
    {
      id: 'blockchain',
      title: 'Blockchain Integration',
      icon: Boxes,
      iconBg: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
      description:
        'Leverage Ethereum and Hardhat for transparent and verifiable credential anchoring.',
      checkpoints: [
        'Ethereum Sepolia (planned)',
        'Smart Contract Support (planned)',
        'Backend Relayer Architecture (in progress)',
      ],
    },
    {
      id: 'database',
      title: 'Reliable Database',
      icon: Database,
      iconBg: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
      description:
        'PostgreSQL with Prisma ORM for secure and efficient data storage and management.',
      checkpoints: [
        'PostgreSQL Database',
        'Prisma ORM',
        'Data Integrity & Backup',
      ],
    },
    {
      id: 'modern-web',
      title: 'Modern Web Experience',
      icon: Code2,
      iconBg: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
      description:
        'Built with React, TypeScript and modern web technologies for a seamless experience.',
      checkpoints: [
        'Responsive Design',
        'Fast Performance',
        'Intuitive User Interface',
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#05081b] text-slate-100 cyber-bg-radial">
      <PublicHeader />

      <main className="flex-1 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
          
          {/* HERO SECTION */}
          <div className="grid lg:grid-cols-12 gap-10 items-center mb-20 lg:mb-24">
            
            {/* Left Content */}
            <div className="lg:col-span-5 space-y-6">
              <div className="inline-flex items-center space-x-2 text-xs font-bold tracking-widest text-cyan-400 uppercase">
                <span>OUR FEATURES</span>
                <span className="w-8 h-[2px] bg-cyan-400" />
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
                Everything you need for{' '}
                <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 bg-clip-text text-transparent">
                  secu.re credential verification
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-lg">
                VeriCred combines blockchain technology, cryptography and modern software engineering to provide a trusted, transparent and efficient academic credential verification network.
              </p>

              <div className="pt-2">
                <Link
                  href="/register"
                  className="inline-flex items-center px-6 py-3 text-xs font-bold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 rounded-xl shadow-lg shadow-blue-500/25 hover:opacity-95 transition"
                >
                  <span>Explore Platform</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </div>
            </div>

            {/* Center 3D Pedestal Graphic */}
            <div className="lg:col-span-4 flex justify-center">
              <Credential3DPedestal className="scale-105" />
            </div>

            {/* Right Side Highlights */}
            <div className="lg:col-span-3 space-y-6">
              
              {/* Highlight 1 */}
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 flex-shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white mb-1">Tamper-Proof</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Immutable records on blockchain technology
                  </p>
                </div>
              </div>

              {/* Highlight 2 */}
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 flex-shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white mb-1">Instant Verification</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Verify credentials in seconds, anytime, anywhere.
                  </p>
                </div>
              </div>

              {/* Highlight 3 */}
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 flex-shrink-0">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white mb-1">Builds Trust</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    For institutions, employers and individuals.
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* 8 FEATURE CARDS GRID (2 Rows of 4 Cards) */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20 lg:mb-24">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.id}
                  className="p-6 rounded-3xl bg-[#090f2d]/85 backdrop-blur-xl border border-slate-800/80 hover:border-cyan-500/40 hover:shadow-[0_0_30px_-5px_rgba(6,182,212,0.15)] transition flex flex-col justify-between"
                >
                  <div>
                    {/* Icon */}
                    <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-5 ${card.iconBg}`}>
                      <Icon className="w-6 h-6" />
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-white mb-2.5">
                      {card.title}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-slate-400 leading-relaxed mb-6">
                      {card.description}
                    </p>
                  </div>

                  {/* Checkpoints */}
                  <div className="pt-4 border-t border-slate-800/80 space-y-2">
                    {card.checkpoints.map((pt, idx) => (
                      <div key={idx} className="flex items-center space-x-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                        <span className="text-[11px] font-medium">{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* BOTTOM BANNER: "WHY VERICRED?" */}
          <div className="rounded-3xl bg-gradient-to-r from-[#091136] via-[#0d1645] to-[#120f38] border border-slate-800 p-8 sm:p-12 relative overflow-hidden">
            {/* Ambient Back Glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="grid lg:grid-cols-12 gap-8 items-center">
              
              {/* Left Column: Why VeriCred text */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                    <Shield className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-400 block">
                      WHY VERICRED?
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      More than just verification
                    </h3>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  VeriCred isn&apos;t just a platform &mdash; it&apos;s a step towards a more transparent, secure and trustworthy academic future. By combining blockchain, cryptography and modern technology, we&apos;re building a system that protects the value of education and gives confidence to everyone.
                </p>
              </div>

              {/* Middle Column: Stats / Indicators */}
              <div className="lg:col-span-3 space-y-4 py-2 border-y lg:border-y-0 lg:border-x border-slate-800/80 lg:px-6">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-cyan-400 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">100%</div>
                    <div className="text-[11px] text-slate-400">Data Integrity</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Real-time</div>
                    <div className="text-[11px] text-slate-400">Verification</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <Boxes className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Decentralized</div>
                    <div className="text-[11px] text-slate-400">Architecture</div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-pink-500/10 text-pink-400 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">Future-Ready</div>
                    <div className="text-[11px] text-slate-400">Technology</div>
                  </div>
                </div>
              </div>

              {/* Right Column: 3D Laptop Graphic */}
              <div className="lg:col-span-4 flex justify-center">
                <Laptop3DIllustration />
              </div>

            </div>
          </div>

        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
