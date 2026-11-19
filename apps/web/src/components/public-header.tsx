'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { useWeb3 } from '../lib/web3-context';
import { soundFx } from '../lib/sound-fx';
import { VeriCredLogo } from './vericred-logo';
import { ThemeToggle } from './theme-toggle';
import { CommandPalette } from './command-palette';
import { WalletModal } from './wallet-modal';
import {
  Search,
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Wallet,
  Volume2,
  VolumeX,
  LogOut,
} from 'lucide-react';

interface PublicHeaderProps {
  showSearch?: boolean;
}

export function PublicHeader({ showSearch = true }: PublicHeaderProps) {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const { wallet, setIsModalOpen: openWalletModal } = useWeb3();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [soundMuted, setSoundMuted] = useState(false);

  useEffect(() => {
    setSoundMuted(soundFx.isMute());
  }, []);

  const handleToggleSound = () => {
    const next = soundFx.toggleMute();
    setSoundMuted(next);
    if (!next) {
      soundFx.playSuccess();
    }
  };

  // Global ⌘K / Ctrl+K keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        soundFx.playClick();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Prevent background scrolling when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Features', href: '/features' },
    { label: 'Public Verifier', href: '/verify' },
    { label: 'Documentation', href: '/docs' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#0B0F17]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-200 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="container mx-auto px-4 lg:px-8 h-18 sm:h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <div className="flex-shrink-0 flex items-center space-x-3">
            <VeriCredLogo size="md" theme="auto" />
          </div>

          {/* Center Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative px-3.5 py-2 text-xs lg:text-sm font-medium rounded-lg transition-all duration-150 ${
                    active
                      ? 'text-blue-600 dark:text-blue-400 font-semibold bg-blue-50/70 dark:bg-blue-950/40'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="hidden sm:flex items-center space-x-2.5">
            {showSearch && (
              <button
                type="button"
                onClick={() => {
                  soundFx.playClick();
                  setCommandPaletteOpen(true);
                }}
                className="relative flex items-center w-40 lg:w-48 pl-8 pr-11 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 rounded-lg text-xs text-slate-500 dark:text-slate-400 transition shadow-inner text-left cursor-pointer group"
                title="Search credentials, universities, or actions (⌘K)"
              >
                <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 absolute left-2.5 pointer-events-none transition" />
                <span className="truncate text-slate-500 dark:text-slate-400">Search or ⌘K...</span>
                <span className="absolute right-1.5 px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[9px] font-mono text-slate-500 dark:text-slate-400 shadow-xs">
                  ⌘K
                </span>
              </button>
            )}

            {/* Interactive Theme Switcher */}
            <ThemeToggle size="sm" />

            {/* Audio Feedback FX Switch */}
            <button
              type="button"
              onClick={handleToggleSound}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition active:scale-95 shadow-xs"
              title={soundMuted ? 'Sound FX Muted (Click to unmute)' : 'Sound FX Active (Click to mute)'}
              aria-label={soundMuted ? 'Unmute Audio' : 'Mute Audio'}
            >
              {soundMuted ? (
                <VolumeX className="w-4 h-4 text-rose-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-500" />
              )}
            </button>

            {/* Web3 Wallet Trigger Pill */}
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                openWalletModal(true);
              }}
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition active:scale-95 shadow-xs ${
                wallet.isConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500'
              }`}
              title={wallet.isConnected ? `Connected: ${wallet.address}` : 'Connect Web3 Wallet (Sepolia)'}
            >
              {wallet.isConnected && wallet.address ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-mono">{wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}</span>
                </>
              ) : (
                <>
                  <Wallet className="w-3.5 h-3.5 text-blue-600 dark:text-teal-400" />
                  <span>Connect Wallet</span>
                </>
              )}
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center space-x-2">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] rounded-xl shadow-sm transition transform hover:-translate-y-0.5"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 mr-1.5" />
                  <span>Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    soundFx.playClick();
                    await logout();
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 transition shadow-sm"
                  title="Sign out of current account"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-[0.98] transition shadow-sm"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center space-x-1 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] rounded-xl shadow-sm hover:shadow transition transform hover:-translate-y-0.5"
                >
                  <span>Portal Access</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile Actions: Search + Audio + Theme Toggle + Menu Button */}
          <div className="flex items-center space-x-1.5 md:hidden">
            <button
              type="button"
              onClick={() => {
                soundFx.playClick();
                setCommandPaletteOpen(true);
              }}
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
              aria-label="Open search palette"
              title="Open Spotlight Search (⌘K)"
            >
              <Search className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={handleToggleSound}
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
              title={soundMuted ? 'Unmute Sound' : 'Mute Sound'}
              aria-label="Toggle Sound"
            >
              {soundMuted ? <VolumeX className="w-4.5 h-4.5 text-rose-500" /> : <Volume2 className="w-4.5 h-4.5 text-emerald-500" />}
            </button>
            <ThemeToggle size="sm" />
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity animate-fadeIn"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer Content */}
          <div className="relative w-full max-h-[90vh] overflow-y-auto bg-white dark:bg-[#0F172A] border-b border-slate-200 dark:border-slate-800 px-5 pt-4 pb-6 shadow-2xl flex flex-col space-y-4 animate-slideDown text-slate-900 dark:text-slate-100">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <VeriCredLogo size="sm" theme="auto" />
              <div className="flex items-center space-x-2">
                <ThemeToggle size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <nav className="flex flex-col space-y-1">
              {navLinks.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      active
                        ? 'text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/40 font-bold'
                        : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col space-y-2">
              {isAuthenticated && user ? (
                <div className="space-y-2">
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 px-4 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] rounded-xl shadow-sm flex items-center justify-center space-x-2"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Go to Dashboard</span>
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      soundFx.playClick();
                      await logout();
                    }}
                    className="w-full text-center py-2 px-4 text-xs font-semibold text-rose-600 dark:text-rose-400 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center space-x-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out ({user.firstName || user.email})</span>
                  </button>
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-[0.98] shadow-sm"
                  >
                    Sign In to Portal
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 px-4 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] rounded-xl shadow-sm flex items-center justify-center space-x-1.5"
                  >
                    <span>Portal Access</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </>
              )}
            </div>

            <div className="pt-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
              <span>Federal University Dutse • Verified Gateway</span>
            </div>
          </div>
        </div>
      )}

      {/* ⌘K Global Spotlight Search Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* Web3 Wallet Connection Modal */}
      <WalletModal />
    </>
  );
}
