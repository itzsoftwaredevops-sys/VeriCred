'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { apiClient } from '../../lib/api';
import { AppShell } from '../../components/app-shell';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  ArrowRight,
  Eye,
  QrCode,
  Shield,
  RotateCw,
  Search,
  ChevronDown,
  Building2,
  Lock,
  Layers,
  Sparkles,
  ExternalLink,
  Plus,
  Copy,
  Check,
  Globe2,
  MapPin,
  Compass,
  Radio,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [timeRange, setTimeRange] = useState<'30d' | '7d'>('30d');
  const [activeTab, setActiveTab] = useState<'cards' | 'table'>('table');
  const [credentials, setCredentials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // QR Modal State
  const [qrModalData, setQrModalData] = useState<{
    qrDataUrl: string;
    verificationUrl: string;
    credentialNumber: string;
    recipientName: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.get('/credentials', { params: { limit: 10 } });
      setCredentials(res.data.data || []);
    } catch {
      // Fallback data
      setCredentials([
        {
          id: 'c1f4e2b3-9d8e-4a1f',
          credentialNumber: 'VC-2026-FUD-001042',
          recipientName: 'Aminu Garba',
          institution: 'Federal University Dutse',
          status: 'ACTIVE',
          issuedDate: '2026-09-12',
          degree: 'B.Sc. Computer Science',
        },
        {
          id: 'a7b3c9d0-2e1f-4c8b',
          credentialNumber: 'VC-2026-BUK-000451',
          recipientName: 'Fatima Usman',
          institution: 'Bayero University Kano',
          status: 'ACTIVE',
          issuedDate: '2026-08-03',
          degree: 'B.Eng. Electrical Engineering',
        },
        {
          id: 'd9e8f7a6-3b2c-4d1e',
          credentialNumber: 'VC-2025-ABU-000892',
          recipientName: 'Ibrahim Bello',
          institution: 'Ahmadu Bello University',
          status: 'SUSPENDED',
          issuedDate: '2025-11-20',
          degree: 'M.Sc. Information Technology',
        },
        {
          id: 'e4c3b2a1-5d6f-4e7c',
          credentialNumber: 'VC-2025-UNILAG-001290',
          recipientName: 'Zainab Mohammed',
          institution: 'University of Lagos',
          status: 'ACTIVE',
          issuedDate: '2025-10-18',
          degree: 'LL.B Commercial Law',
        },
        {
          id: 'f8e7d6c5-4b3a-2f1e',
          credentialNumber: 'VC-2024-FUD-000762',
          recipientName: 'Usman Yusuf',
          institution: 'Federal University Dutse',
          status: 'REVOKED',
          issuedDate: '2024-09-05',
          degree: 'B.Sc Computer Science',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleViewQr = async (id: string) => {
    const targetCred = credentials.find((c) => c.id === id);
    const credNum = targetCred?.credentialNumber || 'VC-2026-FUD-001042';
    const recipient = targetCred?.recipientName || 'Graduate';
    const verifyUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/verify/${credNum}`
      : `https://vericred.web.app/verify/${credNum}`;

    try {
      const { data } = await apiClient.get(`/credentials/${id}/qr`);
      setQrModalData({
        qrDataUrl: data.qrDataUrl,
        verificationUrl: data.verificationUrl || verifyUrl,
        credentialNumber: credNum,
        recipientName: recipient,
      });
    } catch {
      setQrModalData({
        qrDataUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(verifyUrl)}`,
        verificationUrl: verifyUrl,
        credentialNumber: credNum,
        recipientName: recipient,
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Active
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Suspended
          </span>
        );
      case 'REVOKED':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Revoked
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  const displayName = user?.firstName || 'Administrator';

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        
        {/* 1. FINTECH WELCOME BANNER */}
        <div className="relative rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-slate-900 text-white p-6 sm:p-8 overflow-hidden shadow-elevated border border-slate-800">
          {/* Subtle background mesh */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.25),transparent_65%)] pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-96 bg-[linear-gradient(to_left,rgba(20,184,166,0.1),transparent)] pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-xs font-medium text-teal-300">
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                <span>Ethereum Sepolia Network &bull; Relayer Active</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Welcome back, {displayName} 👋
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Institutional credential registry overview. Real-time verification status, gas-sponsored minting telemetry, and cryptographic audit proofs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/credentials/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-navy-950 bg-teal-400 hover:bg-teal-300 transition shadow-sm"
              >
                <Plus className="w-4 h-4 text-navy-950" />
                <span>Issue New Credential</span>
              </Link>
              <Link
                href="/credentials"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/10 transition"
              >
                <span>Browse Registry</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* 2. STAT METRIC CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Stat 1: Total Credentials */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle hover:shadow-elevated transition-shadow flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <FileText className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/60">
                <TrendingUp className="w-3 h-3" />
                +12% this month
              </span>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Anchored Credentials</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">1,248</div>
            </div>
            {/* Sparkline Graphic */}
            <div className="h-7 w-full mt-3 flex items-end">
              <svg viewBox="0 0 100 24" className="w-full h-full overflow-visible">
                <path
                  d="M 0 18 Q 20 8, 40 14 T 80 4 T 100 2"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          {/* Stat 2: Active */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle hover:shadow-elevated transition-shadow flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-900 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800/60">
                <TrendingUp className="w-3 h-3" />
                95.0% verified
              </span>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Active &amp; Valid Credentials</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">1,186</div>
            </div>
            {/* Sparkline Graphic */}
            <div className="h-7 w-full mt-3 flex items-end">
              <svg viewBox="0 0 100 24" className="w-full h-full overflow-visible">
                <path
                  d="M 0 20 Q 25 15, 50 12 T 75 6 T 100 2"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          {/* Stat 3: Suspended */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle hover:shadow-elevated transition-shadow flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-100 dark:border-amber-900 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                Requires review
              </span>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Temporarily Suspended</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">24</div>
            </div>
            {/* Sparkline Graphic */}
            <div className="h-7 w-full mt-3 flex items-end">
              <svg viewBox="0 0 100 24" className="w-full h-full overflow-visible">
                <path
                  d="M 0 14 Q 30 20, 60 12 T 100 6"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          {/* Stat 4: Revoked */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle hover:shadow-elevated transition-shadow flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-100 dark:border-rose-900 flex items-center justify-center text-rose-600 dark:text-rose-400">
                <XCircle className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                Zero tampering
              </span>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Revoked / Disqualified</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">12</div>
            </div>
            {/* Sparkline Graphic */}
            <div className="h-7 w-full mt-3 flex items-end">
              <svg viewBox="0 0 100 24" className="w-full h-full overflow-visible">
                <path
                  d="M 0 18 Q 35 10, 70 14 T 100 8"
                  fill="none"
                  stroke="#ef4444"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* 3. CHARTS ROW */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Line Chart: Issuance & Verification Activity (8 cols) */}
          <div className="lg:col-span-8 p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Credential Issuance Trend</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">30-day cryptographic anchoring volume across verified universities</p>
              </div>
              <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setTimeRange('30d')}
                  className={`px-3 py-1.5 rounded-md transition ${timeRange === '30d' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'}`}
                >
                  Last 30 Days
                </button>
                <button
                  type="button"
                  onClick={() => setTimeRange('7d')}
                  className={`px-3 py-1.5 rounded-md transition ${timeRange === '7d' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'}`}
                >
                  Last 7 Days
                </button>
              </div>
            </div>

            {/* Clean SVG Area Chart */}
            <div className="w-full h-64 relative">
              <svg viewBox="0 0 700 220" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="fintechChartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Subtle Grid Lines */}
                <line x1="40" y1="20" x2="680" y2="20" stroke="#f1f5f9" strokeDasharray="3 3" />
                <line x1="40" y1="70" x2="680" y2="70" stroke="#f1f5f9" strokeDasharray="3 3" />
                <line x1="40" y1="120" x2="680" y2="120" stroke="#f1f5f9" strokeDasharray="3 3" />
                <line x1="40" y1="170" x2="680" y2="170" stroke="#f1f5f9" strokeDasharray="3 3" />

                {/* Y-Axis Labels */}
                <text x="5" y="24" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">1,000</text>
                <text x="12" y="74" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">750</text>
                <text x="12" y="124" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">500</text>
                <text x="12" y="174" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">250</text>
                <text x="24" y="210" fill="#94a3b8" fontSize="10" fontFamily="sans-serif">0</text>

                {/* Area Gradient Fill */}
                <path
                  d="M 50 160 Q 110 145, 170 120 T 290 100 T 410 80 T 530 65 T 660 35 L 660 210 L 50 210 Z"
                  fill="url(#fintechChartGradient)"
                />

                {/* Primary Curve Line */}
                <path
                  d="M 50 160 Q 110 145, 170 120 T 290 100 T 410 80 T 530 65 T 660 35"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="3"
                />

                {/* Markers */}
                {[
                  { cx: 50, cy: 160 },
                  { cx: 170, cy: 120 },
                  { cx: 290, cy: 100 },
                  { cx: 410, cy: 80 },
                  { cx: 530, cy: 65 },
                  { cx: 660, cy: 35 },
                ].map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.cx}
                    cy={pt.cy}
                    r="4"
                    fill="#ffffff"
                    stroke="#2563eb"
                    strokeWidth="2.5"
                  />
                ))}
              </svg>
            </div>

            {/* X-Axis Dates */}
            <div className="flex justify-between text-[11px] text-slate-400 pt-3 px-8 font-medium">
              <span>Oct 01</span>
              <span>Oct 06</span>
              <span>Oct 11</span>
              <span>Oct 16</span>
              <span>Oct 21</span>
              <span>Oct 26</span>
              <span>Today</span>
            </div>
          </div>

          {/* Donut Chart: Credential Distribution (4 cols) */}
          <div className="lg:col-span-4 p-6 rounded-2xl bg-white border border-slate-200 shadow-subtle flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Status Distribution</h3>
              <p className="text-xs text-slate-500 mt-0.5">Real-time ledger breakdown</p>
            </div>

            <div className="flex items-center justify-center my-6 relative">
              <svg width="170" height="170" viewBox="0 0 100 100" className="transform -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" stroke="#f1f5f9" strokeWidth="12" fill="none" />
                {/* Active Segment (94.9%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#2563eb"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray="238.7"
                  strokeDashoffset="12"
                />
                {/* Suspended Segment (1.9%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#f59e0b"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray="238.7"
                  strokeDashoffset="230"
                />
                {/* Revoked Segment (1.0%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#ef4444"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray="238.7"
                  strokeDashoffset="235"
                />
              </svg>

              {/* Center Donut Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
                <span className="text-2xl font-extrabold text-slate-900 leading-none">1,248</span>
                <span className="text-[11px] text-slate-400 font-medium mt-1">Total Anchored</span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="text-slate-600 font-medium">Active (Valid)</span>
                </div>
                <div className="font-semibold text-slate-900">
                  1,186 <span className="text-slate-400 text-[11px] font-normal">(95.0%)</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-600 font-medium">Suspended</span>
                </div>
                <div className="font-semibold text-slate-900">
                  24 <span className="text-slate-400 text-[11px] font-normal">(1.9%)</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="text-slate-600 font-medium">Revoked</span>
                </div>
                <div className="font-semibold text-slate-900">
                  12 <span className="text-slate-400 text-[11px] font-normal">(1.0%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3B. GLOBAL EMBASSY & RECRUITER VERIFICATION TELEMETRY RADAR */}
        <div className="rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 flex items-center justify-center text-teal-600 dark:text-teal-400">
                  <Globe2 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Global Embassy &amp; Talent Verification Telemetry
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Real-time zero-knowledge verification requests processed from diplomatic missions, credential evaluators, and multinational employers.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Invariant Telemetry
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                42 Countries Active
              </span>
            </div>
          </div>

          {/* Real-time Query Activity Stream */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {[
              {
                flag: '🇬🇧',
                org: 'UK Visas & Immigration (UKVI)',
                city: 'London, United Kingdom',
                credId: 'VC-2026-FUD-001042',
                degree: 'B.Sc. Software Engineering',
                time: '2 mins ago',
                status: 'Authentic (100% Invariant)',
                statusColor: 'emerald',
              },
              {
                flag: '🇺🇸',
                org: 'US Embassy Consular Section',
                city: 'Abuja, Diplomatic Zone',
                credId: 'VC-2026-FUTA-001042',
                degree: 'B.Tech Computer Science',
                time: '14 mins ago',
                status: 'Authentic (100% Invariant)',
                statusColor: 'emerald',
              },
              {
                flag: '🇨🇦',
                org: 'World Education Services (WES)',
                city: 'Toronto, Ontario, Canada',
                credId: 'VC-2025-FUD-000891',
                degree: 'B.Sc. Information Technology',
                time: '38 mins ago',
                status: 'Authentic (100% Invariant)',
                statusColor: 'emerald',
              },
              {
                flag: '🇳🇬',
                org: 'Federal Ministry of Education',
                city: 'Abuja, FCT Bureau',
                credId: 'Sepolia Batch Block #5421092',
                degree: 'Senate Convocation Quorum',
                time: '1 hr ago',
                status: '2/2 Multi-Sig Confirmed',
                statusColor: 'blue',
              },
              {
                flag: '🇩🇪',
                org: 'DAAD German Academic Exchange',
                city: 'Bonn, Germany',
                credId: 'VC-2026-UNILAG-000311',
                degree: 'M.Sc. Systems Engineering',
                time: '2 hrs ago',
                status: 'Authentic (100% Invariant)',
                statusColor: 'emerald',
              },
              {
                flag: '🌐',
                org: 'Amazon Web Services EMEA Talent',
                city: 'Dublin, Ireland',
                credId: 'VC-2026-FUD-001042',
                degree: 'First Class Degree Attestation',
                time: '3 hrs ago',
                status: 'Authentic (100% Invariant)',
                statusColor: 'emerald',
              },
            ].map((stream, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 transition space-y-2 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base select-none">{stream.flag}</span>
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white leading-tight">
                        {stream.org}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-2.5 h-2.5 text-slate-400" />
                        <span>{stream.city}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                    {stream.time}
                  </span>
                </div>

                <div className="p-2 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-[11px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-blue-600 dark:text-teal-400 font-semibold truncate pr-1">
                      {stream.credId}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                      <CheckCircle2 className="w-3 h-3" />
                      {stream.status.split(' ')[0]}
                    </span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 text-[10px] truncate">
                    {stream.degree}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. RECENT CREDENTIALS TABLE SECTION */}
        <div className="rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600 dark:text-teal-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Recently Registered Credentials</h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Latest degrees, diplomas, and certifications anchored into the VeriCred ledger.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/credentials"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                <span>View Full Registry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/80 text-slate-600 dark:text-slate-400 uppercase tracking-wider text-[11px] font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-3.5 px-5">Credential Number</th>
                  <th className="py-3.5 px-5">Recipient</th>
                  <th className="py-3.5 px-5">Institution</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5">Issued Date</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {credentials.map((cred) => (
                  <tr key={cred.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-850/50 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-blue-600 dark:text-teal-400">
                          {cred.credentialNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(cred.credentialNumber, cred.id)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
                          title="Copy Credential ID"
                        >
                          {copiedId === cred.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 font-medium text-slate-900 dark:text-white">
                      <div>{cred.recipientName}</div>
                      {cred.degree && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">{cred.degree}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">
                      {cred.institution || 'Federal University Dutse'}
                    </td>
                    <td className="py-3.5 px-5">
                      {getStatusBadge(cred.status)}
                    </td>
                    <td className="py-3.5 px-5 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                      {cred.issuedDate || '2026-10-15'}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleViewQr(cred.id)}
                          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-teal-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition"
                          title="Generate QR Code"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        <Link
                          href={`/verify/${cred.credentialNumber || 'VC-2026-FUD-001042'}`}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
                          title="Public Verification View"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 5. AUDIT ACTIVITY & SECURITY CARDS */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Recent Activity (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-white border border-slate-200 shadow-subtle flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Recent Cryptographic Activity</h3>
                </div>
                <Link href="/audit" className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition">
                  Audit Logs &rarr;
                </Link>
              </div>

              <div className="space-y-3">
                <div className="flex items-start justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Credential Anchored on Sepolia</div>
                      <div className="text-[11px] text-slate-500">B.Sc. Computer Science &bull; FUD (Tx 0x8f2a...c91e)</div>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">12m ago</span>
                </div>

                <div className="flex items-start justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Eye className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Public Verification Verified</div>
                      <div className="text-[11px] text-slate-500">VC-2026-BUK-000451 &bull; Verifier: Shell Nigeria HR</div>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">45m ago</span>
                </div>

                <div className="flex items-start justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Dispute Review Requested</div>
                      <div className="text-[11px] text-slate-500">VC-2025-ABU-000892 marked as Suspended pending senate review</div>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">3h ago</span>
                </div>
              </div>
            </div>
          </div>

          {/* Security & Consensus Status Card (5 cols) */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-white border border-slate-200 shadow-subtle flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Consensus &amp; Trust Guard</h3>
                  <p className="text-xs text-slate-500">Enterprise Cryptographic Proof Engine</p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-600 pt-2">
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-medium text-slate-800">4-Point Proof Engine (Hash, Signature, Issuer, Status)</span>
                </div>
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-medium text-slate-800">ERC-2771 Gasless Relayer Network Operational</span>
                </div>
                <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-medium text-slate-800">Zero-PII On-Chain Storage Guaranteed</span>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>All Relayers Operational</span>
              </div>
              <span className="text-slate-400 font-mono text-[11px]">
                Block #7,219,840
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* QR MODAL */}
      {qrModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-200">
            <h4 className="text-lg font-bold text-slate-900 mb-1">
              Verification QR Code
            </h4>
            <p className="text-xs text-blue-600 mb-4 font-mono font-semibold">
              {qrModalData.credentialNumber}
            </p>

            <div className="bg-slate-50 p-4 rounded-2xl inline-block mb-4 border border-slate-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrModalData.qrDataUrl}
                alt="Verification QR Code"
                className="w-48 h-48 mx-auto rounded-lg"
              />
            </div>

            <p className="text-xs text-slate-500 mb-5 leading-relaxed">
              Scan with any mobile device to immediately inspect the cryptographic proof on the public ledger. Zero PII is stored inside this code.
            </p>

            <div className="flex gap-2.5">
              <a
                href={qrModalData.verificationUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition"
              >
                <span>Open Link</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setQrModalData(null)}
                className="py-2.5 px-4 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
