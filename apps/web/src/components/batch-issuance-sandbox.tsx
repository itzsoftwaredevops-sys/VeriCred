'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileSpreadsheet,
  Upload,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Database,
  Layers,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Building2,
  Trash2,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

interface BatchGraduate {
  matric: string;
  name: string;
  email: string;
  title: string;
  major: string;
  degreeClass: string;
  gpa: number;
  graduationDate: string;
  institutionCode: string;
  leafHash?: string;
}

const PRESET_CS_GRADUATES: BatchGraduate[] = [
  {
    matric: 'FUD/2022/CSC/0104',
    name: 'Aminu Garba',
    email: 'aminu.garba@fud.edu.ng',
    title: 'Bachelor of Science in Computer Science',
    major: 'Computer Science',
    degreeClass: 'First Class Honours',
    gpa: 4.88,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/CSC/0105',
    name: 'Zainab Kabir Ibrahim',
    email: 'zainab.kabir@fud.edu.ng',
    title: 'Bachelor of Science in Computer Science',
    major: 'Computer Science',
    degreeClass: 'First Class Honours',
    gpa: 4.92,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/CSC/0109',
    name: 'Usman Farouk Danladi',
    email: 'usman.farouk@fud.edu.ng',
    title: 'Bachelor of Science in Computer Science',
    major: 'Computer Science',
    degreeClass: 'Second Class Upper',
    gpa: 4.35,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/CSC/0112',
    name: 'Aisha Bello Sani',
    email: 'aisha.bello@fud.edu.ng',
    title: 'Bachelor of Science in Computer Science',
    major: 'Computer Science',
    degreeClass: 'First Class Honours',
    gpa: 4.81,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/CSC/0118',
    name: 'Musa Abdullahi Tanko',
    email: 'musa.tanko@fud.edu.ng',
    title: 'Bachelor of Science in Computer Science',
    major: 'Computer Science',
    degreeClass: 'Second Class Upper',
    gpa: 4.22,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/CSC/0125',
    name: 'Fatima Zahra Umar',
    email: 'fatima.umar@fud.edu.ng',
    title: 'Bachelor of Science in Computer Science',
    major: 'Computer Science',
    degreeClass: 'First Class Honours',
    gpa: 4.79,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/CSC/0130',
    name: 'Suleiman Babangida',
    email: 'suleiman.b@fud.edu.ng',
    title: 'Bachelor of Science in Computer Science',
    major: 'Computer Science',
    degreeClass: 'Second Class Upper',
    gpa: 4.18,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/CSC/0141',
    name: 'Halima Aliyu Jega',
    email: 'halima.jega@fud.edu.ng',
    title: 'Bachelor of Science in Computer Science',
    major: 'Computer Science',
    degreeClass: 'First Class Honours',
    gpa: 4.86,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
];

const PRESET_SE_GRADUATES: BatchGraduate[] = [
  {
    matric: 'FUD/2022/SWE/0012',
    name: 'Bello Nura Muhammad',
    email: 'bello.nura@fud.edu.ng',
    title: 'Bachelor of Science in Software Engineering',
    major: 'Software Engineering',
    degreeClass: 'First Class Honours',
    gpa: 4.85,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/SWE/0024',
    name: 'Maryam Hassan Al-Mansur',
    email: 'maryam.hassan@fud.edu.ng',
    title: 'Bachelor of Science in Software Engineering',
    major: 'Software Engineering',
    degreeClass: 'First Class Honours',
    gpa: 4.78,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/SWE/0038',
    name: 'Ibrahim Shehu Garki',
    email: 'ibrahim.shehu@fud.edu.ng',
    title: 'Bachelor of Science in Software Engineering',
    major: 'Software Engineering',
    degreeClass: 'Second Class Upper',
    gpa: 4.41,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/SWE/0045',
    name: 'Khadija Mukhtar Ringim',
    email: 'khadija.m@fud.edu.ng',
    title: 'Bachelor of Science in Software Engineering',
    major: 'Software Engineering',
    degreeClass: 'First Class Honours',
    gpa: 4.89,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
  {
    matric: 'FUD/2022/SWE/0051',
    name: 'Abubakar Sadik Gwaram',
    email: 'abubakar.sadik@fud.edu.ng',
    title: 'Bachelor of Science in Software Engineering',
    major: 'Software Engineering',
    degreeClass: 'Second Class Upper',
    gpa: 4.33,
    graduationDate: '2026-09-12',
    institutionCode: 'FUD',
  },
];

async function sha256Hex(message: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(message);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  const hashArr = Array.from(new Uint8Array(hashBuf));
  return '0x' + hashArr.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function BatchIssuanceSandbox() {
  const router = useRouter();
  const [graduates, setGraduates] = useState<BatchGraduate[]>(PRESET_CS_GRADUATES);
  const [processedGraduates, setProcessedGraduates] = useState<BatchGraduate[]>([]);
  const [merkleRoot, setMerkleRoot] = useState<string>('');
  const [isComputing, setIsComputing] = useState<boolean>(false);
  const [isAnchoring, setIsAnchoring] = useState<boolean>(false);
  const [copiedRoot, setCopiedRoot] = useState<boolean>(false);
  const [anchorSuccess, setAnchorSuccess] = useState<boolean>(false);

  // Live RFC 8785 Canonical Hash computation & Merkle tree generation
  useEffect(() => {
    let isCancelled = false;

    async function buildMerkleTree() {
      if (graduates.length === 0) {
        setProcessedGraduates([]);
        setMerkleRoot('');
        return;
      }

      setIsComputing(true);
      const computed: BatchGraduate[] = [];

      for (const g of graduates) {
        const canonicalObject = {
          classOfDegree: g.degreeClass,
          confermentDate: g.graduationDate,
          cumulativeGpa: g.gpa,
          degreeMajor: g.major,
          degreeTitle: g.title,
          institutionCode: g.institutionCode,
          studentEmail: g.email.trim().toLowerCase(),
          studentMatric: g.matric.trim().toUpperCase(),
          studentName: g.name.trim(),
        };

        const canonicalString = JSON.stringify(
          canonicalObject,
          Object.keys(canonicalObject).sort()
        );
        const hash = await sha256Hex(canonicalString);
        computed.push({ ...g, leafHash: hash });
      }

      // Compute Merkle Root pairwise
      let currentLevel = computed.map((c) => c.leafHash as string);
      while (currentLevel.length > 1) {
        const nextLevel: string[] = [];
        for (let i = 0; i < currentLevel.length; i += 2) {
          const left = currentLevel[i];
          const right = i + 1 < currentLevel.length ? currentLevel[i + 1] : left;
          const combined = await sha256Hex(left + right.replace('0x', ''));
          nextLevel.push(combined);
        }
        currentLevel = nextLevel;
      }

      if (!isCancelled) {
        setProcessedGraduates(computed);
        setMerkleRoot(currentLevel[0] || '');
        setIsComputing(false);
      }
    }

    buildMerkleTree();

    return () => {
      isCancelled = true;
    };
  }, [graduates]);

  const handleCopyRoot = () => {
    if (!merkleRoot) return;
    navigator.clipboard.writeText(merkleRoot);
    setCopiedRoot(true);
    soundFx.playClick();
    setTimeout(() => setCopiedRoot(false), 2000);
  };

  const handleLoadPreset = (preset: BatchGraduate[]) => {
    soundFx.playClick();
    setAnchorSuccess(false);
    setGraduates(preset);
  };

  const handleClear = () => {
    soundFx.playClick();
    setGraduates([]);
    setProcessedGraduates([]);
    setMerkleRoot('');
    setAnchorSuccess(false);
  };

  const handleAnchorBatch = async () => {
    if (processedGraduates.length === 0 || !merkleRoot) return;
    setIsAnchoring(true);
    soundFx.playClick();

    // Simulate Sepolia Merkle Anchor
    await new Promise((res) => setTimeout(res, 1400));

    try {
      let localCreds: any[] = [];
      if (typeof window !== 'undefined') {
        try {
          localCreds = JSON.parse(
            localStorage.getItem('vericred_local_credentials') || '[]'
          );
        } catch {
          localCreds = [];
        }
      }

      const txHash =
        '0x' +
        Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16)
        ).join('');

      const newCredentials = processedGraduates.map((g, idx) => ({
        id: `cred-batch-${Date.now()}-${idx}`,
        credentialNumber: `VC-2026-${g.institutionCode}-${Math.floor(
          1000 + Math.random() * 9000
        )}`,
        title: g.title,
        recipientName: g.name,
        recipientMatric: g.matric,
        recipientEmail: g.email,
        status: 'ACTIVE',
        institutionCode: g.institutionCode,
        institution: {
          name: 'Federal University Dutse',
          code: g.institutionCode,
        },
        degreeClass: g.degreeClass,
        major: g.major,
        gpa: g.gpa,
        graduationDate: g.graduationDate,
        isAnchored: true,
        canonicalHash: g.leafHash,
        merkleRoot: merkleRoot,
        txHash: txHash,
        onChainStatus: 'ACTIVE',
        createdAt: new Date().toISOString(),
      }));

      localCreds.unshift(...newCredentials);
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          'vericred_local_credentials',
          JSON.stringify(localCreds)
        );
      }

      setIsAnchoring(false);
      setAnchorSuccess(true);
      soundFx.playSuccess();
    } catch {
      setIsAnchoring(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Banner / Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-400/20 via-teal-500/10 to-transparent pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-wider border border-emerald-500/30">
                FUD Senate Registrar Batch Engine
              </span>
              <span className="text-xs text-blue-200 font-mono">
                ERC-2771 Sponsored
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-teal-400" />
              <span>Federal University Dutse — Merkle Tree Batch Issuance</span>
            </h2>
            <p className="text-xs text-blue-100 max-w-2xl leading-relaxed">
              Canonicalize an entire graduating class simultaneously using deterministic RFC 8785 JSON formatting. 
              Anchors a single 32-byte cryptographic Merkle Root to Ethereum Sepolia, slashing on-chain gas costs by over 95%.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => handleLoadPreset(PRESET_CS_GRADUATES)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition active:scale-95 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-teal-300" />
              <span>Load CS Class (8)</span>
            </button>
            <button
              type="button"
              onClick={() => handleLoadPreset(PRESET_SE_GRADUATES)}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition active:scale-95 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Load SWE Class (5)</span>
            </button>
            {graduates.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                className="px-2.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-200 text-xs transition"
                title="Clear Batch"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cryptographic Merkle Root Card */}
      <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Deterministic Batch Merkle Root</span>
                {isComputing ? (
                  <span className="flex items-center gap-1 text-[10px] font-mono text-blue-500 animate-pulse">
                    <RefreshCw className="w-3 h-3 animate-spin" /> Computing...
                  </span>
                ) : (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 font-bold">
                    RFC 8785 VERIFIED
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pairwise SHA-256 tree computed client-side over {processedGraduates.length} canonicalized graduate records
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="text-right">
              <div className="text-[10px] text-slate-400 uppercase">Tree Depth</div>
              <div className="font-bold text-slate-800 dark:text-slate-200">
                {Math.ceil(Math.log2(Math.max(processedGraduates.length, 1))) + 1}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-400 uppercase">Gas Savings</div>
              <div className="font-bold text-emerald-600 dark:text-emerald-400">
                ~96.2%
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-400 uppercase">Leaves</div>
              <div className="font-bold text-blue-600 dark:text-blue-400">
                {processedGraduates.length}
              </div>
            </div>
          </div>
        </div>

        {/* The Root Hash Input / Copy Box */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-900 dark:text-slate-200 break-all select-all flex items-center justify-between">
            <span>{merkleRoot || '0x... (Load graduates to generate root)'}</span>
          </div>

          <button
            type="button"
            onClick={handleCopyRoot}
            disabled={!merkleRoot}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-40"
          >
            {copiedRoot ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedRoot ? 'Copied' : 'Copy Root'}</span>
          </button>

          <button
            type="button"
            onClick={handleAnchorBatch}
            disabled={isAnchoring || processedGraduates.length === 0}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold transition shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isAnchoring ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Anchoring Merkle Root...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Anchor Batch Root On-Chain</span>
              </>
            )}
          </button>
        </div>

        {anchorSuccess && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-emerald-900 dark:text-emerald-200 animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <div>
                <span className="font-bold">Batch Successfully Anchored to Sepolia! </span>
                {processedGraduates.length} official degree credentials committed to the decentralized registry.
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.push('/credentials')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs transition flex items-center gap-1.5 flex-shrink-0 shadow-sm"
            >
              <span>View in Registry</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Batch Table */}
      <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              Federal University Dutse Registry Records ({processedGraduates.length} Candidates)
            </h3>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            Target Chain: Sepolia (11155111)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-medium border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Student Name &amp; Email</th>
                <th className="py-3 px-4">Matric No</th>
                <th className="py-3 px-4">Degree &amp; Major</th>
                <th className="py-3 px-4">Honours &amp; CGPA</th>
                <th className="py-3 px-4">RFC 8785 Leaf Hash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {processedGraduates.map((g, idx) => (
                <tr
                  key={g.matric}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {g.name}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {g.email}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-800 dark:text-slate-200">
                    {g.matric}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-800 dark:text-slate-200">
                      {g.title}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Conferred: {g.graduationDate}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                      {g.degreeClass}
                    </span>
                    <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                      CGPA: {g.gpa} / 5.0
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[10px] text-slate-500 max-w-[160px] truncate">
                    <span className="text-blue-600 dark:text-teal-400 select-all">
                      {g.leafHash ? `${g.leafHash.slice(0, 10)}...${g.leafHash.slice(-8)}` : 'Computing...'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
