'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { apiClient } from '../../lib/api';
import { AppShell } from '../../components/app-shell';
import { Diploma3DRibbon, SecurityShieldGlow } from '../../components/cyber-3d-illustrations';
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
  MoreVertical,
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [timeRange, setTimeRange] = useState<'30d' | '7d'>('30d');
  const [activeTab, setActiveTab] = useState<'cards' | 'table'>('cards');
  const [credentials, setCredentials] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // QR Modal State
  const [qrModalData, setQrModalData] = useState<{
    qrDataUrl: string;
    verificationUrl: string;
    credentialNumber: string;
    recipientName: string;
  } | null>(null);

  // Status Change Modal State
  const [statusModalData, setStatusModalData] = useState<{
    id: string;
    currentStatus: string;
    targetStatus: 'ACTIVE' | 'SUSPENDED' | 'REVOKED';
    reason: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.get('/credentials', { params: { limit: 10 } });
      setCredentials(res.data.data || []);
    } catch {
      // Fallback data matching Image 4
      setCredentials([
        {
          id: 'c1f4e2b3-9d8e-4a1f',
          credentialNumber: 'VC-2025-001',
          recipientName: 'Aminu Garba',
          institution: 'FUD',
          status: 'ACTIVE',
          issuedDate: '2025-09-12',
        },
        {
          id: 'a7b3c9d0-2e1f-4c8b',
          credentialNumber: 'VC-2024-045',
          recipientName: 'Fatima Usman',
          institution: 'Bayero University',
          status: 'ACTIVE',
          issuedDate: '2024-12-03',
        },
        {
          id: 'd9e8f7a6-3b2c-4d1e',
          credentialNumber: 'VC-2024-032',
          recipientName: 'Ibrahim Bello',
          institution: 'ABU Zaria',
          status: 'SUSPENDED',
          issuedDate: '2024-11-20',
        },
        {
          id: 'e4c3b2a1-5d6f-4e7c',
          credentialNumber: 'VC-2023-087',
          recipientName: 'Zainab Mohammed',
          institution: 'UNILAG',
          status: 'ACTIVE',
          issuedDate: '2023-10-18',
        },
        {
          id: 'f8e7d6c5-4b3a-2f1e',
          credentialNumber: 'VC-2023-076',
          recipientName: 'Usman Yusuf',
          institution: 'FUTA',
          status: 'REVOKED',
          issuedDate: '2023-09-05',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleViewQr = async (id: string) => {
    try {
      const { data } = await apiClient.get(`/credentials/${id}/qr`);
      const targetCred = credentials.find((c) => c.id === id);
      setQrModalData({
        qrDataUrl: data.qrDataUrl,
        verificationUrl: data.verificationUrl,
        credentialNumber: targetCred?.credentialNumber || 'VC-2026-FUTA-001042',
        recipientName: targetCred?.recipientName || 'Graduate',
      });
    } catch {
      setQrModalData({
        qrDataUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=https://vericred.web.app/verify/VC-2026-FUTA-001042`,
        verificationUrl: `https://vericred.web.app/verify/VC-2026-FUTA-001042`,
        credentialNumber: 'VC-2026-FUTA-001042',
        recipientName: 'Chinedu Adeleke',
      });
    }
  };

  const getStatusPill = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            Active
          </span>
        );
      case 'SUSPENDED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-amber-500/20 text-amber-400 border border-amber-500/30">
            Suspended
          </span>
        );
      case 'REVOKED':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-red-500/20 text-red-400 border border-red-500/30">
            Revoked
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-slate-500/20 text-slate-400 border border-slate-500/30">
            {status}
          </span>
        );
    }
  };

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto">
        
        {/* 1. WELCOME BANNER CARD (Image 3 & 4) */}
        <div className="relative rounded-3xl bg-gradient-to-r from-[#091238] via-[#0d1645] to-[#1a124a] border border-cyan-500/20 p-6 sm:p-8 overflow-hidden shadow-2xl shadow-blue-950/40">
          
          {/* Subtle Cyber Waves Overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(168,85,247,0.18),transparent_60%)] pointer-events-none" />

          <div className="relative z-10 grid lg:grid-cols-12 gap-6 items-center">
            
            {/* Left Welcome Text */}
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Welcome back, Abdulganiyyu! 👋
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                  Here&apos;s what&apos;s happening with your VeriCred system today.
                </p>
                <div className="text-[11px] font-mono text-cyan-400 mt-2 flex items-center space-x-2">
                  <span>Thursday, 9 October 2026</span>
                  <span>|</span>
                  <span>10:24 AM</span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/credentials"
                  className="inline-flex items-center px-5 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-fuchsia-600 hover:opacity-95 shadow-lg shadow-blue-600/30 transition space-x-2"
                >
                  <span>View All Credentials</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={() => setActiveTab(activeTab === 'cards' ? 'table' : 'cards')}
                  className="px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-300 bg-[#090f2d]/80 border border-slate-700/70 hover:text-white transition"
                >
                  {activeTab === 'cards' ? 'Switch to Table View' : 'Switch to Overview'}
                </button>
              </div>
            </div>

            {/* Right Graphic & Ribbon Badge */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
              <Diploma3DRibbon className="scale-105" />
              <div className="text-[11px] font-bold tracking-wider text-slate-300 uppercase mt-2">
                Secure. Transparent. Decentralized.
              </div>
            </div>

          </div>
        </div>

        {/* 2. STAT METRIC CARDS (Image 3: 4 cards) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          {/* Stat 1: Total Credentials */}
          <div className="p-5 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md hover:border-cyan-500/30 transition space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <FileText className="w-5 h-5" />
              </div>
              <div className="flex items-center text-[11px] font-semibold text-emerald-400 space-x-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+12% vs last month</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-400">Total Credentials</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">1,248</div>
            </div>

            {/* Sparkline Graphic */}
            <div className="h-6 w-full flex items-end">
              <svg viewBox="0 0 100 24" className="w-full h-full overflow-visible">
                <path
                  d="M 0 18 Q 20 8, 40 14 T 80 4 T 100 2"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          {/* Stat 2: Active Credentials */}
          <div className="p-5 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md hover:border-emerald-500/30 transition space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="flex items-center text-[11px] font-semibold text-emerald-400 space-x-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+11% vs last month</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-400">Active Credentials</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">1,186</div>
            </div>

            {/* Sparkline Graphic */}
            <div className="h-6 w-full flex items-end">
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
          <div className="p-5 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md hover:border-amber-500/30 transition space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex items-center text-[11px] font-semibold text-emerald-400 space-x-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+2% vs last month</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-400">Suspended</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">24</div>
            </div>

            {/* Sparkline Graphic */}
            <div className="h-6 w-full flex items-end">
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
          <div className="p-5 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md hover:border-red-500/30 transition space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400">
                <XCircle className="w-5 h-5" />
              </div>
              <div className="flex items-center text-[11px] font-semibold text-emerald-400 space-x-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+1% vs last month</span>
              </div>
            </div>

            <div>
              <div className="text-xs font-medium text-slate-400">Revoked</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">12</div>
            </div>

            {/* Sparkline Graphic */}
            <div className="h-6 w-full flex items-end">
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

        {/* 3. CHARTS ROW (Image 3: Credentials Overview + Credential Status Distribution) */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Credentials Overview Line Chart (8 Cols) */}
          <div className="lg:col-span-8 p-6 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-sm font-bold text-white">Credentials Overview</h3>
              </div>
              <div className="relative">
                <button
                  type="button"
                  className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#0b1338] border border-slate-700/80 text-xs font-semibold text-slate-200"
                >
                  <span>Last 30 Days</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            </div>

            {/* High-Fidelity SVG Curved Line Chart */}
            <div className="w-full h-64 relative">
              <svg viewBox="0 0 700 220" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#00f2fe" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Grid Lines */}
                <line x1="40" y1="20" x2="680" y2="20" stroke="#1e293b" strokeDasharray="3 3" opacity="0.6" />
                <line x1="40" y1="70" x2="680" y2="70" stroke="#1e293b" strokeDasharray="3 3" opacity="0.6" />
                <line x1="40" y1="120" x2="680" y2="120" stroke="#1e293b" strokeDasharray="3 3" opacity="0.6" />
                <line x1="40" y1="170" x2="680" y2="170" stroke="#1e293b" strokeDasharray="3 3" opacity="0.6" />

                {/* Y-Axis Labels */}
                <text x="5" y="24" fill="#64748b" fontSize="10" fontFamily="monospace">1,000</text>
                <text x="12" y="74" fill="#64748b" fontSize="10" fontFamily="monospace">750</text>
                <text x="12" y="124" fill="#64748b" fontSize="10" fontFamily="monospace">500</text>
                <text x="12" y="174" fill="#64748b" fontSize="10" fontFamily="monospace">250</text>
                <text x="24" y="210" fill="#64748b" fontSize="10" fontFamily="monospace">0</text>

                {/* Area Gradient Fill */}
                <path
                  d="M 50 160 Q 110 145, 170 120 T 290 100 T 410 80 T 530 65 T 660 35 L 660 210 L 50 210 Z"
                  fill="url(#chartGradient)"
                />

                {/* Main Glowing Curve Line */}
                <path
                  d="M 50 160 Q 110 145, 170 120 T 290 100 T 410 80 T 530 65 T 660 35"
                  fill="none"
                  stroke="#00f2fe"
                  strokeWidth="3.5"
                  className="drop-shadow-[0_0_10px_rgba(0,242,254,0.6)]"
                />

                {/* Dots along the curve */}
                {[
                  { cx: 50, cy: 160 },
                  { cx: 110, cy: 145 },
                  { cx: 170, cy: 120 },
                  { cx: 230, cy: 130 },
                  { cx: 290, cy: 100 },
                  { cx: 350, cy: 110 },
                  { cx: 410, cy: 80 },
                  { cx: 470, cy: 90 },
                  { cx: 530, cy: 65 },
                  { cx: 590, cy: 70 },
                  { cx: 660, cy: 35 },
                ].map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.cx}
                    cy={pt.cy}
                    r="4"
                    fill="#05081b"
                    stroke="#00f2fe"
                    strokeWidth="2.5"
                  />
                ))}
              </svg>
            </div>

            {/* X-Axis Dates */}
            <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-3 px-8">
              <span>Sep 10</span>
              <span>Sep 13</span>
              <span>Sep 16</span>
              <span>Sep 19</span>
              <span>Sep 22</span>
              <span>Sep 25</span>
              <span>Sep 28</span>
              <span>Oct 01</span>
              <span>Oct 04</span>
              <span>Oct 07</span>
              <span>Oct 09</span>
            </div>
          </div>

          {/* Credential Status Distribution Donut Chart (4 Cols) */}
          <div className="lg:col-span-4 p-6 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md flex flex-col justify-between">
            <h3 className="text-sm font-bold text-white mb-4">
              Credential Status Distribution
            </h3>

            <div className="flex items-center justify-center my-4 relative">
              <svg width="180" height="180" viewBox="0 0 100 100" className="transform -rotate-90">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" stroke="#1e293b" strokeWidth="12" fill="none" />
                {/* Active Segment (94.9%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  stroke="#00f2fe"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray="238.7"
                  strokeDashoffset="12"
                  className="drop-shadow-[0_0_8px_rgba(0,242,254,0.6)]"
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
                <span className="text-xl font-extrabold text-white leading-none">1,248</span>
                <span className="text-[10px] text-slate-400 font-medium mt-0.5">Total</span>
              </div>
            </div>

            {/* Donut Legend */}
            <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  <span className="text-slate-300">Active</span>
                </div>
                <div className="font-mono text-slate-300">
                  <strong className="text-white">1,186</strong> 94.9%
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="text-slate-300">Suspended</span>
                </div>
                <div className="font-mono text-slate-300">
                  <strong className="text-white">24</strong> 1.9%
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                  <span className="text-slate-300">Revoked</span>
                </div>
                <div className="font-mono text-slate-300">
                  <strong className="text-white">12</strong> 1.0%
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* 4. RECENT CREDENTIALS TABLE (from Image 4) */}
        {activeTab === 'table' ? (
          <div className="p-6 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Recent Credentials</h3>
              </div>
              <Link href="/credentials" className="text-xs text-cyan-400 hover:underline">
                View All &rarr;
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#0b1338] text-slate-400 uppercase tracking-wider text-[10px] font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Credential Number</th>
                    <th className="py-3 px-4">Recipient</th>
                    <th className="py-3 px-4">Institution</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Issued Date</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {credentials.map((cred) => (
                    <tr key={cred.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 truncate max-w-[120px]">
                        {cred.id}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-cyan-400">
                        {cred.credentialNumber}
                      </td>
                      <td className="py-3 px-4 font-medium text-white">
                        {cred.recipientName}
                      </td>
                      <td className="py-3 px-4 text-slate-300">
                        {cred.institution || 'FUTA'}
                      </td>
                      <td className="py-3 px-4">
                        {getStatusPill(cred.status)}
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                        {cred.issuedDate || '2026-10-15'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleViewQr(cred.id)}
                            className="p-1.5 text-slate-400 hover:text-cyan-400 transition"
                            title="View QR Code"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                          <Link
                            href={`/verify/${cred.credentialNumber || 'VC-2026-FUTA-001042'}`}
                            className="p-1.5 text-slate-400 hover:text-white transition"
                            title="Verify Credential"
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
        ) : (
          /* 5. BOTTOM ROW: RECENT ACTIVITY & SECURITY CARD (Image 3) */
          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Recent Activity (7 Cols) */}
            <div className="lg:col-span-7 p-6 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-white">Recent Activity</h3>
                  <Link href="/audit" className="text-xs text-cyan-400 hover:underline">
                    View All &rarr;
                  </Link>
                </div>

                <div className="space-y-3.5">
                  {/* Activity 1 */}
                  <div className="flex items-start justify-between p-3 rounded-2xl bg-[#0a1236]/70 border border-slate-800/80">
                    <div className="flex items-start space-x-3">
                      <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">New credential issued</div>
                        <div className="text-[11px] text-slate-400">B.Sc. Computer Science - FUD</div>
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 flex items-center space-x-1.5">
                      <span>2 hours ago</span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    </div>
                  </div>

                  {/* Activity 2 */}
                  <div className="flex items-start justify-between p-3 rounded-2xl bg-[#0a1236]/70 border border-slate-800/80">
                    <div className="flex items-start space-x-3">
                      <div className="w-7 h-7 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Eye className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Credential verified</div>
                        <div className="text-[11px] text-slate-400">VC-2026-FUD-00123</div>
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 flex items-center space-x-1.5">
                      <span>3 hours ago</span>
                      <span className="w-2 h-2 rounded-full bg-blue-400" />
                    </div>
                  </div>

                  {/* Activity 3 */}
                  <div className="flex items-start justify-between p-3 rounded-2xl bg-[#0a1236]/70 border border-slate-800/80">
                    <div className="flex items-start space-x-3">
                      <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Credential suspended</div>
                        <div className="text-[11px] text-slate-400">Under review - Suspected irregularity</div>
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 flex items-center space-x-1.5">
                      <span>5 hours ago</span>
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                    </div>
                  </div>

                  {/* Activity 4 */}
                  <div className="flex items-start justify-between p-3 rounded-2xl bg-[#0a1236]/70 border border-slate-800/80">
                    <div className="flex items-start space-x-3">
                      <div className="w-7 h-7 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <XCircle className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">Credential revoked</div>
                        <div className="text-[11px] text-slate-400">Policy violation</div>
                      </div>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 flex items-center space-x-1.5">
                      <span>1 day ago</span>
                      <span className="w-2 h-2 rounded-full bg-red-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* VeriCred Security Card (5 Cols) */}
            <div className="lg:col-span-5 p-6 rounded-3xl bg-[#090e29]/85 border border-slate-800/90 shadow-md flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    <SecurityShieldGlow className="scale-75 -my-2" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">VeriCred Security</h3>
                    <p className="text-[11px] text-slate-400">Enterprise Blockchain Integrity</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs text-slate-300 pt-2">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span>Blockchain-powered verification</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span>Cryptographic data integrity</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span>Role-based access control</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                    <span>Immutable audit trail</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-[11px]">
                <div className="flex items-center space-x-2 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-semibold">System Online</span>
                </div>
                <span className="text-slate-500 font-mono">
                  Last updated: Oct 09, 2026 • 10:24 AM
                </span>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* QR MODAL */}
      {qrModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05081b]/80 backdrop-blur-md">
          <div className="bg-[#090f2d] rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-800">
            <h4 className="text-base font-bold text-white mb-1">
              Verification QR Code
            </h4>
            <p className="text-xs text-cyan-400 mb-4 font-mono">
              {qrModalData.credentialNumber}
            </p>

            <div className="bg-white p-4 rounded-2xl inline-block mb-4 shadow-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrModalData.qrDataUrl}
                alt="Verification QR Code"
                className="w-48 h-48 mx-auto"
              />
            </div>

            <p className="text-[11px] text-slate-400 mb-5 leading-relaxed">
              Scan with any mobile camera to verify this credential across all 4 cryptographic points. Zero student PII is embedded in this code.
            </p>

            <div className="flex space-x-2">
              <a
                href={qrModalData.verificationUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 px-3 bg-gradient-to-r from-blue-600 to-fuchsia-600 text-white rounded-xl text-xs font-semibold hover:opacity-90 transition"
              >
                Open Verification
              </a>
              <button
                onClick={() => setQrModalData(null)}
                className="py-2.5 px-4 border border-slate-700 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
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
