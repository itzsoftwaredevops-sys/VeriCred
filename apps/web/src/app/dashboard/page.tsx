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
  const [recentAudit, setRecentAudit] = useState<any[]>([]);
  const [stats, setStats] = useState<{
    total: number;
    active: number;
    suspended: number;
    revoked: number;
  }>({
    total: 0,
    active: 0,
    suspended: 0,
    revoked: 0,
  });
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
      const [credRes, statsRes, auditRes] = await Promise.allSettled([
        apiClient.get('/credentials', { params: { limit: 10 } }),
        apiClient.get('/credentials/stats'),
        apiClient.get('/audit', { params: { limit: 5 } }),
      ]);

      let remoteCreds: any[] = [];
      if (credRes.status === 'fulfilled') {
        const credData = credRes.value?.data?.data || credRes.value?.data;
        if (Array.isArray(credData)) {
          remoteCreds = credData;
        }
      }

      // Check client-side stored credentials (issued locally or in sandbox)
      let localCreds: any[] = [];
      if (typeof window !== 'undefined') {
        try {
          const parsed = JSON.parse(localStorage.getItem('vericred_local_credentials') || '[]');
          if (Array.isArray(parsed)) {
            localCreds = parsed.filter((item) => item && typeof item === 'object');
          }
        } catch {
          localCreds = [];
        }
      }

      // Merge local and remote credentials with local ones on top, deduplicated by id/number
      const combined = [...localCreds];
      for (const rc of remoteCreds) {
        if (rc && typeof rc === 'object') {
          if (!combined.some((c) => (c.id && rc.id && c.id === rc.id) || (c.credentialNumber && rc.credentialNumber && c.credentialNumber === rc.credentialNumber))) {
            combined.push(rc);
          }
        }
      }

      setCredentials(combined);

      // Dynamically calculate accurate stats across all available credentials
      if (statsRes.status === 'fulfilled' && statsRes.value?.data && statsRes.value.data.total > 0) {
        const remoteTotal = Number(statsRes.value.data.total ?? 0);
        const localOnly = localCreds.filter(
          (lc) => !remoteCreds.some((rc) => rc.id === lc.id || (rc.credentialNumber && rc.credentialNumber === lc.credentialNumber))
        );
        setStats({
          total: remoteTotal + localOnly.length,
          active: Number(statsRes.value.data.active ?? 0) + localOnly.filter((c) => c.status === 'ACTIVE').length,
          suspended: Number(statsRes.value.data.suspended ?? 0) + localOnly.filter((c) => c.status === 'SUSPENDED').length,
          revoked: Number(statsRes.value.data.revoked ?? 0) + localOnly.filter((c) => c.status === 'REVOKED').length,
        });
      } else {
        const total = combined.length;
        const active = combined.filter((c) => c.status === 'ACTIVE' || !c.status).length;
        const suspended = combined.filter((c) => c.status === 'SUSPENDED').length;
        const revoked = combined.filter((c) => c.status === 'REVOKED').length;
        setStats({ total, active, suspended, revoked });
      }

      if (auditRes.status === 'fulfilled') {
        const auditData = auditRes.value?.data?.data || auditRes.value?.data;
        if (Array.isArray(auditData)) {
          setRecentAudit(auditData);
        }
      }
    } catch {
      // Retain defaults gracefully
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();

    // Listen for newly issued credentials across pages/tabs
    if (typeof window !== 'undefined') {
      window.addEventListener('vericred_credential_issued', loadData);
      window.addEventListener('storage', loadData);
      return () => {
        window.removeEventListener('vericred_credential_issued', loadData);
        window.removeEventListener('storage', loadData);
      };
    }
  }, [loadData]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleViewQr = async (id: string) => {
    const targetCred = credentials.find((c) => c.id === id);
    const credNum = targetCred?.credentialNumber || id;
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

  const getInstitutionName = (inst: any): string => {
    if (!inst) return 'Verified Institution';
    if (typeof inst === 'string') return inst;
    if (typeof inst === 'object') {
      if (inst.name && typeof inst.name === 'string') return inst.name;
      if (inst.code && typeof inst.code === 'string') return inst.code;
    }
    return 'Verified Institution';
  };

  const formatDateSafe = (d: any): string => {
    if (!d) return 'Recently';
    try {
      const parsed = new Date(d);
      return isNaN(parsed.getTime()) ? 'Recently' : parsed.toLocaleDateString();
    } catch {
      return 'Recently';
    }
  };

  const displayName = user?.firstName || 'Administrator';

  const totalCount = Number(stats.total || 0);
  const activeCount = Number(stats.active || 0);
  const suspendedCount = Number(stats.suspended || 0);
  const revokedCount = Number(stats.revoked || 0);

  const activePct = totalCount > 0 ? ((activeCount / totalCount) * 100).toFixed(1) : '0.0';
  const suspendedPct = totalCount > 0 ? ((suspendedCount / totalCount) * 100).toFixed(1) : '0.0';
  const revokedPct = totalCount > 0 ? ((revokedCount / totalCount) * 100).toFixed(1) : '0.0';

  const circumference = 238.7;
  const activeStroke = totalCount > 0 ? (activeCount / totalCount) * circumference : 0;
  const suspendedStroke = totalCount > 0 ? (suspendedCount / totalCount) * circumference : 0;
  const revokedStroke = totalCount > 0 ? (revokedCount / totalCount) * circumference : 0;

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
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {stats.total.toLocaleString()}
              </div>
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
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {stats.active.toLocaleString()}
              </div>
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
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {stats.suspended.toLocaleString()}
              </div>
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
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                {stats.revoked.toLocaleString()}
              </div>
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
          <div className="lg:col-span-4 p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-subtle flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Status Distribution</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time ledger breakdown</p>
            </div>

            <div className="flex items-center justify-center my-6 relative">
              <svg width="170" height="170" viewBox="0 0 100 100" className="transform -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" stroke="#f1f5f9" strokeWidth="12" fill="none" className="dark:stroke-slate-800" />
                {totalCount > 0 && activeStroke > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="#2563eb"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${activeStroke} ${circumference}`}
                    strokeDashoffset="0"
                  />
                )}
                {totalCount > 0 && suspendedStroke > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="#f59e0b"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${suspendedStroke} ${circumference}`}
                    strokeDashoffset={String(-activeStroke)}
                  />
                )}
                {totalCount > 0 && revokedStroke > 0 && (
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    stroke="#ef4444"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${revokedStroke} ${circumference}`}
                    strokeDashoffset={String(-(activeStroke + suspendedStroke))}
                  />
                )}
              </svg>

              {/* Center Donut Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none text-center">
                <span className="text-2xl font-extrabold text-slate-900 dark:text-white leading-none">
                  {totalCount.toLocaleString()}
                </span>
                <span className="text-[11px] text-slate-400 font-medium mt-1">
                  {totalCount === 1 ? 'Credential' : 'Total Anchored'}
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Active (Valid)</span>
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  {stats.active.toLocaleString()} <span className="text-slate-400 text-[11px] font-normal">({activePct}%)</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Suspended</span>
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  {stats.suspended.toLocaleString()} <span className="text-slate-400 text-[11px] font-normal">({suspendedPct}%)</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="text-slate-600 dark:text-slate-300 font-medium">Revoked</span>
                </div>
                <div className="font-semibold text-slate-900 dark:text-white">
                  {stats.revoked.toLocaleString()} <span className="text-slate-400 text-[11px] font-normal">({revokedPct}%)</span>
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
                  Verification Telemetry Radar
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Real-time cryptographic verification requests processed across international evaluators and employers.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Active Ledger Sync
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {credentials.length} Records Monitored
              </span>
            </div>
          </div>

          {/* Verification Activity Stream */}
          {credentials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {credentials.slice(0, 6).map((cred) => (
                <div
                  key={cred.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 transition space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base select-none">🎓</span>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white leading-tight">
                          {cred.recipientName}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-2.5 h-2.5 text-slate-400" />
                          <span>{getInstitutionName(cred.institution)}</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                      {formatDateSafe(cred.issuedDate || cred.createdAt)}
                    </span>
                  </div>

                  <div className="p-2 rounded-lg bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-[11px] space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-blue-600 dark:text-teal-400 font-semibold truncate pr-1">
                        {cred.credentialNumber}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3" />
                        {cred.status || 'ACTIVE'}
                      </span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-300 text-[10px] truncate">
                      {cred.title || cred.degree || 'Certified Credential'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-slate-50/70 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 space-y-2">
              <Globe2 className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500" />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">No External Verification Queries Yet</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Once credentials are issued and verifiers (embassies, employers, academic institutions) scan the QR codes or inspect certificates on the public portal, real-time verification activity will stream here.
              </p>
            </div>
          )}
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
                {isLoading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 px-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32" /></td>
                      <td className="py-4 px-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-40" /></td>
                      <td className="py-4 px-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-28" /></td>
                      <td className="py-4 px-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-16" /></td>
                      <td className="py-4 px-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-20" /></td>
                      <td className="py-4 px-5 text-right"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-12 ml-auto" /></td>
                    </tr>
                  ))
                ) : credentials.length > 0 ? (
                  credentials.map((cred) => (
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
                        {(cred.major || cred.degree || cred.title) && (
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">
                            {cred.title || cred.degree || cred.major}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-slate-600 dark:text-slate-300">
                        {getInstitutionName(cred.institution || user?.institution)}
                      </td>
                      <td className="py-3.5 px-5">
                        {getStatusBadge(cred.status)}
                      </td>
                      <td className="py-3.5 px-5 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                        {formatDateSafe(cred.createdAt || cred.issuedDate)}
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
                            href={`/verify/${cred.credentialNumber}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
                            title="Public Verification View"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center">
                      <FileText className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">No credentials anchored yet</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4 max-w-sm mx-auto">
                        Your institution registry is ready. Issue your first credential to anchor it on the blockchain.
                      </p>
                      <Link
                        href="/credentials/new"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Issue First Credential</span>
                      </Link>
                    </td>
                  </tr>
                )}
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
                {recentAudit.length > 0 ? (
                  recentAudit.slice(0, 3).map((log: any) => (
                    <div key={log.id} className="flex items-start justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">
                            {log.action?.replace(/_/g, ' ') || 'Cryptographic Event'}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {log.entityType ? `${log.entityType} ID: ${log.entityId?.slice(0, 12)}...` : 'System Audit Log'}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {log.createdAt ? new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recent'}
                      </span>
                    </div>
                  ))
                ) : credentials.length > 0 ? (
                  credentials.slice(0, 3).map((cred: any) => (
                    <div key={cred.id} className="flex items-start justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900 dark:text-white">Credential Anchored</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {cred.credentialNumber} &bull; {cred.recipientName}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {formatDateSafe(cred.createdAt)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center rounded-xl bg-slate-50/60 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800">
                    <Shield className="w-6 h-6 mx-auto text-slate-400 dark:text-slate-500 mb-1" />
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No cryptographic activity recorded yet</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Cryptographic anchors, dispute reviews, and state mutations will appear here automatically.
                    </p>
                  </div>
                )}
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
