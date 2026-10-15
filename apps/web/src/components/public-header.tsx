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
    { label: 'About', href: '/features#about' },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 bg-[#05081b]/85 backdrop-blur-xl border-b border-slate-800/80">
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
                className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center space-x-3.5">
          {showSearch && (
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search documentation..."
                className="w-56 pl-9 pr-12 py-1.5 bg-[#0b102b] border border-slate-700/70 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/80 transition"
              />
              <span className="absolute right-2.5 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-400">
                Ctrl + K
              </span>
            </div>
          )}

          {showSearch && (
            <button
              type="button"
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/60 transition"
              title="Toggle Theme"
            >
              <Sun className="w-4 h-4" />
            </button>
          )}

          {isAuthenticated && user ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl shadow-lg shadow-blue-600/30 transition"
            >
              <LayoutDashboard className="w-3.5 h-3.5 mr-1.5" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 text-xs font-medium text-slate-200 hover:text-white border border-slate-700/80 hover:border-slate-500 rounded-xl transition"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:opacity-95 rounded-xl shadow-lg shadow-blue-500/25 transition"
              >
                Create Account
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 text-slate-300 hover:text-white rounded-lg"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#070b22] border-b border-slate-800 px-4 py-5 space-y-3">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                isActive(item.href)
                  ? 'text-cyan-400 bg-cyan-950/30'
                  : 'text-slate-300 hover:bg-slate-800/40'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-slate-800 flex flex-col space-y-2">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2 text-xs font-semibold text-slate-300 border border-slate-700 rounded-xl"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 rounded-xl"
            >
              Create Account
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
