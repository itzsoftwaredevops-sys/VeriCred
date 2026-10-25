'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '../lib/theme-context';
import { useWeb3 } from '../lib/web3-context';
import { soundFx } from '../lib/sound-fx';
import {
  Search,
  ShieldCheck,
  Building2,
  FileText,
  Boxes,
  Zap,
  Lock,
  Moon,
  Sun,
  Wallet,
  ArrowRight,
  ExternalLink,
  GraduationCap,
  Sparkles,
  Command,
  X,
} from 'lucide-react';

interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Credentials' | 'Actions' | 'Navigation' | 'Documentation';
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { resolvedTheme, toggleTheme } = useTheme();
  const { setIsModalOpen: openWalletModal } = useWeb3();

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
      setQuery('');
    }
  }, [isOpen]);

  const items: PaletteItem[] = [
    // Fast Actions
    {
      id: 'verify-page',
      title: 'Execute 4-Point Cryptographic Audit',
      subtitle: 'Audit a diploma certificate serial or SHA-256 fingerprint',
      category: 'Actions',
      icon: ShieldCheck,
      badge: 'Zero Auth',
      action: () => {
        router.push('/verify');
        onClose();
      },
    },
    {
      id: 'connect-wallet',
      title: 'Connect Web3 Wallet',
      subtitle: 'Connect MetaMask, Coinbase, or Instant Sepolia Demo Ledger',
      category: 'Actions',
      icon: Wallet,
      badge: 'Sepolia',
      action: () => {
        onClose();
        openWalletModal(true);
      },
    },
    {
      id: 'toggle-theme',
      title: `Switch to ${resolvedTheme === 'dark' ? 'Light' : 'Dark'} Mode`,
      subtitle: 'Toggle global interface appearance theme',
      category: 'Actions',
      icon: resolvedTheme === 'dark' ? Sun : Moon,
      action: () => {
        toggleTheme();
        onClose();
      },
    },

    // Sample Credentials (One-Click Audit)
    {
      id: 'sample-fud',
      title: 'Federal University Dutse (FUD) Diploma',
      subtitle: 'VC-2026-FUD-001042 • B.Sc. Computer Science • First Class Honours',
      category: 'Credentials',
      icon: GraduationCap,
      badge: 'FUD Flagship',
      action: () => {
        soundFx.playSuccess();
        router.push('/verify/VC-2026-FUD-001042');
        onClose();
      },
    },
    {
      id: 'sample-futa',
      title: 'Federal University of Technology Akure (FUTA) Diploma',
      subtitle: 'VC-2026-FUTA-001042 • B.Eng. Electrical & Electronics',
      category: 'Credentials',
      icon: GraduationCap,
      badge: 'Consortium',
      action: () => {
        soundFx.playSuccess();
        router.push('/verify/VC-2026-FUTA-001042');
        onClose();
      },
    },

    // Navigation
    {
      id: 'nav-institutions',
      title: 'University Coalition Registry',
      subtitle: 'Inspect accredited universities, signing nodes, and public authority keys',
      category: 'Navigation',
      icon: Building2,
      action: () => {
        router.push('/institutions');
        onClose();
      },
    },
    {
      id: 'nav-features',
      title: 'Cryptographic Protocol Features',
      subtitle: 'Deep-dive into RFC 8785 canonicalization and ERC-2771 meta-transactions',
      category: 'Navigation',
      icon: Zap,
      action: () => {
        router.push('/features');
        onClose();
      },
    },
    {
      id: 'nav-docs',
      title: 'Architecture & Developer Guides',
      subtitle: 'REST API, Sepolia smart contracts, and verification SDK integration',
      category: 'Documentation',
      icon: FileText,
      action: () => {
        router.push('/docs');
        onClose();
      },
    },
    {
      id: 'nav-pricing',
      title: 'Institutional Pricing & Subsidies',
      subtitle: 'Explore university licensing tiers and subsidized student verification',
      category: 'Navigation',
      icon: Boxes,
      action: () => {
        router.push('/pricing');
        onClose();
      },
    },
    {
      id: 'nav-about',
      title: 'About VeriCred & Consortium Pedigree',
      subtitle: 'Our mission to eliminate academic credential fraud across Africa',
      category: 'Navigation',
      icon: Lock,
      action: () => {
        router.push('/about');
        onClose();
      },
    },
    {
      id: 'nav-register',
      title: 'Student & Staff Portal Registration',
      subtitle: 'Create a decentralized account linked to your academic institution',
      category: 'Navigation',
      icon: ArrowRight,
      action: () => {
        router.push('/register');
        onClose();
      },
    },
  ];

  // Filter items by search query
  const filteredItems = items.filter((item) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        soundFx.playClick();
        filteredItems[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      soundFx.playClick();
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 sm:px-6 animate-in fade-in duration-150">
      {/* Backdrop */}
      <div
        onClick={() => {
          soundFx.playClick();
          onClose();
        }}
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-md transition-opacity"
      />

      {/* Palette Container */}
      <div
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-2xl rounded-3xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden z-10 flex flex-col max-h-[80vh]"
      >
        {/* Search Header Bar */}
        <div className="flex items-center px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 gap-3">
          <Search className="w-5 h-5 text-slate-400 dark:text-slate-500 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search credentials, universities, actions, or guides..."
            className="flex-1 bg-transparent text-sm sm:text-base font-medium text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
          />
          {query ? (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
              ESC
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-slate-500 dark:text-slate-400">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <div className="text-sm font-semibold">No results found for &ldquo;{query}&rdquo;</div>
              <div className="text-xs mt-1">Try searching for &ldquo;FUD&rdquo;, &ldquo;Verify&rdquo;, or &ldquo;Docs&rdquo;</div>
            </div>
          ) : (
            filteredItems.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    soundFx.playClick();
                    item.action();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-white border border-blue-200 dark:border-blue-900/60'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-900/50 text-slate-700 dark:text-slate-300 border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0 pr-2">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isSelected
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-4.5 h-4.5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-bold truncate text-slate-900 dark:text-white">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="px-1.5 py-0.2 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-teal-300 text-[10px] font-bold tracking-tight">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex-shrink-0 flex items-center text-xs text-slate-400">
                    <span className="text-[10px] uppercase font-mono mr-2 hidden sm:inline text-slate-400/80">
                      {item.category}
                    </span>
                    <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'translate-x-0.5 text-blue-600 dark:text-teal-400' : 'opacity-40'}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Palette Footer Bar */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center space-x-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-mono">↑↓</kbd> Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-mono">↵</kbd> Select
            </span>
          </div>

          <div className="flex items-center gap-1 font-mono text-[10px] text-teal-600 dark:text-teal-400">
            <Sparkles className="w-3 h-3" />
            <span>VeriCred Engine 1.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
