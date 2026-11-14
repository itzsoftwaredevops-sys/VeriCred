'use client';

import React, { useState } from 'react';
import {
  Terminal,
  Play,
  Copy,
  Check,
  Zap,
  Code2,
  Cpu,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { soundFx } from '../lib/sound-fx';

export function ApiPlayground() {
  const [activeLang, setActiveLang] = useState<'curl' | 'js' | 'python'>('curl');
  const [activeEndpoint, setActiveEndpoint] = useState<'verify' | 'institution'>('verify');
  const [isRunning, setIsRunning] = useState(false);
  const [responseOutput, setResponseOutput] = useState<string | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const curlCode =
    activeEndpoint === 'verify'
      ? `curl -X POST https://api.vericred.org/v1/credentials/verify \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer vc_live_demoKey2026" \\
  -d '{"credentialNumber": "VC-2026-FUD-001042"}'`
      : `curl -X GET https://api.vericred.org/v1/institutions/FUD \\
  -H "Authorization: Bearer vc_live_demoKey2026"`;

  const jsCode =
    activeEndpoint === 'verify'
      ? `import axios from 'axios';

const { data } = await axios.post(
  'https://api.vericred.org/v1/credentials/verify',
  { credentialNumber: 'VC-2026-FUD-001042' },
  { headers: { Authorization: 'Bearer vc_live_demoKey2026' } }
);
console.log('Cryptographic Verdict:', data.verdict);`
      : `import axios from 'axios';

const { data } = await axios.get(
  'https://api.vericred.org/v1/institutions/FUD',
  { headers: { Authorization: 'Bearer vc_live_demoKey2026' } }
);
console.log('Authority Status:', data.isActive);`;

  const pythonCode =
    activeEndpoint === 'verify'
      ? `import requests

res = requests.post(
    "https://api.vericred.org/v1/credentials/verify",
    json={"credentialNumber": "VC-2026-FUD-001042"},
    headers={"Authorization": "Bearer vc_live_demoKey2026"}
)
print("Verdict:", res.json()["verdict"])`
      : `import requests

res = requests.get(
    "https://api.vericred.org/v1/institutions/FUD",
    headers={"Authorization": "Bearer vc_live_demoKey2026"}
)
print("Institution:", res.json()["name"])`;

  const getCodeSnippet = () => {
    if (activeLang === 'curl') return curlCode;
    if (activeLang === 'js') return jsCode;
    return pythonCode;
  };

  const handleExecute = async () => {
    soundFx.playClick();
    setIsRunning(true);
    setResponseOutput(null);
    setLatency(null);

    await new Promise((r) => setTimeout(r, 450));

    if (activeEndpoint === 'verify') {
      setResponseOutput(
        JSON.stringify(
          {
            status: 200,
            verdict: 'VERIFIED',
            isAuthentic: true,
            checkedAt: new Date().toISOString(),
            credential: {
              credentialNumber: 'VC-2026-FUD-001042',
              title: 'Bachelor of Science in Computer Science',
              institution: {
                name: 'Federal University Dutse',
                code: 'FUD',
                issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
              },
              degreeClass: 'First Class Honours',
              confermentDate: '2026-09-12',
            },
            blockchainProof: {
              network: 'Ethereum Sepolia (11155111)',
              contract: process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3',
              txHash: '0x7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b',
              blockNumber: 5421092,
              zeroPiiCanonicalDigest: '0x7a8b9c0d1e2f3a4b...',
            },
          },
          null,
          2
        )
      );
    } else {
      setResponseOutput(
        JSON.stringify(
          {
            status: 200,
            code: 'FUD',
            name: 'Federal University Dutse',
            accreditation: 'NUC_APPROVED_FEDERAL_UNIVERSITY',
            isActive: true,
            issuerWallet: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
            smartContract: process.env.NEXT_PUBLIC_REGISTRY_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3',
            totalAnchoredCredentials: 1042,
          },
          null,
          2
        )
      );
    }

    setLatency(19);
    setIsRunning(false);
    soundFx.playSuccess();
  };

  const handleCopy = () => {
    soundFx.playClick();
    navigator.clipboard.writeText(getCodeSnippet());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6 sm:p-8 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-500/20">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Interactive Enterprise API Gateway &amp; Playground
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                REST v1
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Integrate instant degree provenance verification into Greenhouse, BambooHR, Workday, or custom HR portals.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExecute}
          disabled={isRunning}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm active:scale-95 disabled:opacity-50"
        >
          {isRunning ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Play className="w-4 h-4 fill-current" />
          )}
          <span>Execute API Request</span>
        </button>
      </div>

      {/* Endpoint & Language Selectors */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveEndpoint('verify')}
            className={`px-3 py-1.5 rounded-lg font-mono font-semibold transition ${
              activeEndpoint === 'verify'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            POST /v1/credentials/verify
          </button>
          <button
            type="button"
            onClick={() => setActiveEndpoint('institution')}
            className={`px-3 py-1.5 rounded-lg font-mono font-semibold transition ${
              activeEndpoint === 'institution'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            GET /v1/institutions/FUD
          </button>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
          {(['curl', 'js', 'python'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setActiveLang(l)}
              className={`px-3 py-1 rounded-lg uppercase font-mono text-[11px] font-bold transition ${
                activeLang === l
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {l === 'curl' ? 'cURL' : l === 'js' ? 'Node.js' : 'Python'}
            </button>
          ))}
        </div>
      </div>

      {/* Code Request Area */}
      <div className="relative rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden font-mono text-xs">
        <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-[11px] text-slate-400">
          <span>Request Snippet ({activeLang.toUpperCase()})</span>
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1 hover:text-white transition"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre className="p-4 text-emerald-400 overflow-x-auto leading-relaxed select-all">
          {getCodeSnippet()}
        </pre>
      </div>

      {/* Live Response Panel */}
      {responseOutput && (
        <div className="space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
              <span>HTTP 200 OK</span>
              {latency && (
                <span className="text-slate-400 font-normal">
                  ({latency}ms &bull; Zero Server Cold Start)
                </span>
              )}
            </span>
            <span className="text-[10px] text-slate-400 uppercase">
              Content-Type: application/json
            </span>
          </div>

          <div className="rounded-2xl bg-slate-950 border border-emerald-500/30 overflow-hidden font-mono text-xs">
            <pre className="p-4 text-blue-300 overflow-x-auto max-h-[280px] leading-relaxed select-all">
              {responseOutput}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
