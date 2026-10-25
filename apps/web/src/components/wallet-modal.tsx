'use client';

import React from 'react';
import { useWeb3 } from '../lib/web3-context';
import { soundFx } from '../lib/sound-fx';
import {
  Wallet,
  X,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Power,
  ShieldCheck,
  Zap,
} from 'lucide-react';

export function WalletModal() {
  const { wallet, connectWallet, disconnectWallet, isModalOpen, setIsModalOpen } = useWeb3();
  const [copied, setCopied] = React.useState(false);

  if (!isModalOpen) return null;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    soundFx.playClick();
    setTimeout(() => setCopied(false), 2000);
  };

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        onClick={() => {
          soundFx.playClick();
          setIsModalOpen(false);
        }}
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 z-10 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-teal-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/60">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {wallet.isConnected ? 'Connected Web3 Wallet' : 'Connect Web3 Wallet'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ethereum Sepolia Testnet &bull; Chain 11155111
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFx.playClick();
              setIsModalOpen(false);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {wallet.isConnected && wallet.address ? (
          /* Connected State */
          <div className="py-5 space-y-4">
            {/* Account Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/10 via-teal-500/5 to-transparent border border-blue-500/20 dark:border-blue-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-teal-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Sepolia Active
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {wallet.walletName}
                </span>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-mono">Address</div>
                  <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                    {truncateAddress(wallet.address)}
                  </div>
                </div>

                <button
                  onClick={() => handleCopy(wallet.address!)}
                  className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition active:scale-95 shadow-xs"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Balance & Gas Sponsor */}
              <div className="pt-2 border-t border-blue-500/15 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-500 dark:text-slate-400">Testnet Balance: </span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">{wallet.balance} ETH</span>
                </div>
                <div className="inline-flex items-center gap-1 text-[11px] text-teal-600 dark:text-teal-400 font-semibold">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Gas Sponsoring Active</span>
                </div>
              </div>
            </div>

            {/* External Links */}
            <div className="flex items-center justify-between text-xs">
              <a
                href={`https://sepolia.etherscan.io/address/${wallet.address}`}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 dark:text-teal-400 hover:underline inline-flex items-center gap-1 font-medium"
              >
                <span>View on Sepolia Etherscan</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <a
                href="https://sepoliafaucet.com"
                target="_blank"
                rel="noreferrer"
                className="text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 inline-flex items-center gap-1"
              >
                <span>Get Sepolia Faucet</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {/* Disconnect Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={disconnectWallet}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/50 border border-red-200 dark:border-red-900/60 transition flex items-center justify-center space-x-2"
              >
                <Power className="w-4 h-4" />
                <span>Disconnect Wallet</span>
              </button>
            </div>
          </div>
        ) : (
          /* Disconnected State: Wallet Selector Options */
          <div className="py-5 space-y-3">
            {wallet.error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{wallet.error}</span>
              </div>
            )}

            <button
              onClick={() => connectWallet('metamask')}
              disabled={wallet.isConnecting}
              className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 transition flex items-center justify-between group text-left active:scale-[0.99]"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-lg">
                  🦊
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-teal-400 transition">
                    MetaMask
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Connect browser extension or mobile
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition">
                Connect &rarr;
              </span>
            </button>

            <button
              onClick={() => connectWallet('coinbase')}
              disabled={wallet.isConnecting}
              className="w-full p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 bg-slate-50 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 transition flex items-center justify-between group text-left active:scale-[0.99]"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center font-bold text-lg">
                  🔵
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-teal-400 transition">
                    Coinbase Wallet
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Self-custody Web3 wallet
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition">
                Connect &rarr;
              </span>
            </button>

            <button
              onClick={() => connectWallet('simulated')}
              disabled={wallet.isConnecting}
              className="w-full p-3.5 rounded-2xl border border-teal-500/30 bg-teal-500/5 hover:bg-teal-500/10 transition flex items-center justify-between group text-left active:scale-[0.99]"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold text-base">
                  ⚡
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-300 transition flex items-center gap-1.5">
                    <span>Instant Sepolia Demo Ledger</span>
                    <span className="px-1.5 py-0.2 rounded bg-teal-500/20 text-teal-700 dark:text-teal-300 text-[9px] uppercase font-bold tracking-wider">
                      Zero Extension
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    1-click simulated signer with sponsored gas
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-teal-600 dark:text-teal-400 group-hover:translate-x-0.5 transition">
                Use Demo &rarr;
              </span>
            </button>

            {/* Zero Gas Notice */}
            <div className="pt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-start space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>ERC-2771 Gas Relayers</strong> sponsor all meta-transactions. Verifying diplomas requires zero native gas.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
