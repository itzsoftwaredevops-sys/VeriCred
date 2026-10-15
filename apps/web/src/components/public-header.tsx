'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { VeriCredLogo } from './vericred-logo';
import {
  Search,
  Menu,
  X,
  Sun,
  LayoutDashboard,
  ArrowRight,
} from 'lucide-react';

interface PublicHeaderProps {
  showSearch?: boolean;
}

export function PublicHeader({ showSearch = false }: PublicHeaderProps) {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Features', href: '/features' },
    { label: 'Documentation', href: '/docs' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'About', href: '/about' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 bg-black/75 backdrop-blur-2xl border-b border-white/[0.08] transition-all">
      <div className="container mx-auto px-4 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex-shrink-0">
          <VeriCredLogo size="md" />
        </div>

        {/* Center Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1 lg:space-x-6">
          {navLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative px-3.5 py-2 text-xs uppercase tracking-wider font-semibold transition-all duration-200 ${
                  active
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-3.5 right-3.5 h-[2px] bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 rounded-full shadow-[0_0_12px_rgba(6,182,212,0.9)]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center space-x-3.5">
          {showSearch && (
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search credentials..."
                className="w-56 pl-9 pr-12 py-1.5 bg-zinc-900/80 border border-white/10 rounded-xl text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-cyan-400/80 transition shadow-inner"
              />
              <span className="absolute right-2.5 px-1.5 py-0.5 rounded bg-zinc-800 border border-white/10 text-[10px] font-mono text-zinc-400">
                ⌘K
              </span>
            </div>
          )}

          {showSearch && (
            <button
              type="button"
              className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition"
              title="Toggle Theme"
            >
              <Sun className="w-4 h-4" />
            </button>
          )}

          {isAuthenticated && user ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:opacity-95 rounded-xl shadow-lg shadow-cyan-500/20 border border-cyan-400/30 transition transform hover:-translate-y-0.5"
            >
              <LayoutDashboard className="w-3.5 h-3.5 mr-1.5" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white border border-white/10 hover:border-white/25 rounded-xl bg-white/[0.03] backdrop-blur-md transition transform hover:-translate-y-0.5"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 hover:brightness-110 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.35)] border border-cyan-300/40 transition transform hover:-translate-y-0.5"
              >
                Launch Protocol
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-zinc-300 hover:text-white rounded-lg"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-2xl border-b border-white/10 px-4 py-5 space-y-3">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                isActive(item.href)
                  ? 'text-cyan-400 bg-cyan-950/40 border border-cyan-500/20'
                  : 'text-zinc-300 hover:bg-white/5'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-white/10 flex flex-col space-y-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2 text-xs font-semibold text-zinc-300 border border-white/10 rounded-xl bg-white/[0.04]"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 rounded-xl shadow-lg shadow-cyan-500/25"
            >
              Launch Protocol
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
