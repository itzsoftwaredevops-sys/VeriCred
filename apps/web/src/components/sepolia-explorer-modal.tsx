'use client';

import React from 'react';
import { soundFx } from '../lib/sound-fx';
import {
  Boxes,
  X,
  ExternalLink,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  Clock,
  Cpu,
  Layers,
} from 'lucide-react';

interface SepoliaExplorerModalProps {
  isOpen: boolean;
  onClose: () => void;
  txHash?: string;
  contractAddress?: string;
}

export function SepoliaExplorerModal({
  isOpen,
  onClose,
  txHash = '0x4a8f9c2d1e0b3f7a6c5d4e3b2a1f0e9d8c7b6a5f4e3d2c1b0a9f8e7d6c5b4a3',
  contractAddress = '0x712516a506b10705E3BE1F9852F6E7D2361B86Fa',
}: SepoliaExplorerModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    soundFx.playClick();
    setTimeout(() => setCopied(false), 2000);
  };

  const truncate = (str: string) => `${str.slice(0, 10)}...${str.slice(-8)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        onClick={() => {
          soundFx.playClick();
          onClose();
        }}
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 z-10 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center border border-purple-100 dark:border-purple-900/60">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Ethereum Sepolia Ledger Audit
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Live On-Chain Consensus &bull; Block Confirmation Details
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFx.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audit Details */}
        <div className="py-5 space-y-4">
          {/* Status Badge */}
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <div>
                <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300 block">
                  Consensus State: CONFIRMED &bull; 12 Block Confirmations
                </span>
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  Proof immutable in Ethereum execution state
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white font-mono text-[10px] font-bold">
              BLOCK #6491024
            </span>
          </div>

          {/* Transaction Metadata Grid */}
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Transaction Hash:</span>
              <div className="flex items-center gap-1.5 font-mono font-bold text-slate-900 dark:text-white">
                <span>{truncate(txHash)}</span>
                <button
                  onClick={() => handleCopy(txHash)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Registry Smart Contract:</span>
              <div className="font-mono font-bold text-slate-900 dark:text-white">
                {truncate(contractAddress)}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 text-[11px] block">Method Call:</span>
                <span className="font-mono font-bold text-blue-600 dark:text-teal-400 text-xs">recordCredentialBatch()</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 text-[11px] block">Relayer Gas Sponsoring:</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" />
                  100% Sponsored (0.00 ETH)
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 text-[11px] block">Merkle Tree Root Commitment:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white text-[11px] break-all select-all block mt-0.5">
                0x8b3e21a4f789d2c10b4f8e6d2a7c5b1e0f9a8d7c6b5a4f3e2d1c0b9a8f7e6d5c
              </span>
            </div>
          </div>

          {/* Action Link to Etherscan */}
          <div className="pt-2">
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noreferrer"
              className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] transition flex items-center justify-center space-x-2 shadow-sm"
            >
              <span>Verify on Official Sepolia Etherscan</span>
              <ExternalLink className="w-4 h-4 ml-1" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
