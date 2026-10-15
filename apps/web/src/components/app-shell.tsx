'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { VeriCredLogo } from './vericred-logo';
import { SecurityShieldGlow } from './cyber-3d-illustrations';
import {
  LayoutDashboard,
  Award,
  Building2,
  Users,
  FileText,
  Settings,
  ChevronRight,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  Shield,
  ArrowRight,
} from 'lucide-react';

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  action?: React.ReactNode;
}

export function AppShell({
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Credentials', href: '/credentials', icon: Award, hasSubmenu: true },
    { label: 'Institutions', href: '/institutions', icon: Building2 },
    { label: 'Users', href: '/users', icon: Users },
    { label: 'Audit Logs', href: '/audit', icon: FileText },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  const displayName = user
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Abdulganiyyu M. Muhammad'
    : 'Abdulganiyyu M. Muhammad';

  const userRole = user?.role === 'SUPER_ADMIN'
    ? 'Super Admin'
    : user?.role === 'INSTITUTION_ADMIN'
    ? 'Institution Admin'
    : user?.role === 'ISSUER'
    ? 'Credential Issuer'
    : 'Student';

  return (
    <div className="min-h-screen flex bg-[#05081b] text-slate-100 cyber-bg-radial">
      
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-72 bg-[#060a22]/90 backdrop-blur-2xl border-r border-slate-800/80 p-5 justify-between select-none">
        <div className="space-y-6">
          {/* Logo */}
          <div className="px-2 pt-1 pb-3">
            <VeriCredLogo size="md" />
          </div>

          {/* Nav Items */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-semibold transition ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-blue-600/30'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.hasSubmenu && (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 opacity-60" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Feature Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0b1640] to-[#120f35] border border-cyan-500/20 text-center space-y-3 relative overflow-hidden">
          <div className="flex justify-center -mt-1">
            <SecurityShieldGlow className="scale-90" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white leading-tight">
              Building a More Credible Academic Future
            </h4>
            <p className="text-[10px] text-slate-400 mt-1 leading-tight">
              Powered by Blockchain Technology
            </p>
          </div>
        </div>
      </aside>

      {/* MOBILE SIDEBAR DRAWER */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-slate-950/80 backdrop-blur-sm">
          <div className="w-72 bg-[#060a22] border-r border-slate-800 p-5 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <VeriCredLogo size="sm" />
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileSidebarOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-semibold ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white'
                          : 'text-slate-400 hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </div>
                      {item.hasSubmenu && <ChevronRight className="w-3.5 h-3.5" />}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <button
              onClick={() => logout()}
              className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-slate-800 text-xs text-red-400 hover:bg-red-950/20"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* TOP BAR */}
        <header className="h-20 bg-[#060a22]/80 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 flex items-center justify-between">
          
          {/* Left: Mobile Toggle & Global Search */}
          <div className="flex items-center space-x-4 flex-1 max-w-xl">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-300 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search credentials, users or institutions..."
                className="w-full pl-10 pr-16 py-2 bg-[#0a1136]/90 border border-slate-700/60 focus:border-cyan-400/80 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none transition"
              />
              <span className="absolute right-3 top-2.5 px-1.5 py-0.5 rounded bg-slate-800/80 border border-slate-700 text-[10px] font-mono text-slate-400">
                Ctrl + K
              </span>
            </div>
          </div>

          {/* Right: Notifications & User Profile */}
          <div className="flex items-center space-x-4 ml-4">
            
            {/* Notification Bell */}
            <div className="relative cursor-pointer p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/60 transition">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                3
              </span>
            </div>

            {/* User Profile Pill */}
            <div className="relative">
              <div
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center space-x-3 cursor-pointer p-1.5 rounded-2xl hover:bg-slate-800/40 transition"
              >
                {/* Avatar */}
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-fuchsia-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                  AM
                </div>
                {/* Details */}
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-white">{displayName}</div>
                  <div className="text-[10px] text-slate-400">{userRole}</div>
                </div>
              </div>

              {/* User Dropdown */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#090f2d] border border-slate-800 shadow-xl py-2 z-50 text-xs">
                  <Link
                    href="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800/60"
                  >
                    Account Settings
                  </Link>
                  <Link
                    href="/docs"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800/60"
                  >
                    Documentation
                  </Link>
                  <div className="border-t border-slate-800/80 my-1" />
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                      router.push('/login');
                    }}
                    className="w-full text-left px-4 py-2 text-red-400 hover:bg-red-950/20 flex items-center space-x-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

    </div>
  );
}
