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
  ChevronDown,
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
  title,
  subtitle,
  breadcrumbs,
  action,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [credentialsOpen, setCredentialsOpen] = useState(
    pathname.startsWith('/credentials') || pathname.startsWith('/verify'),
  );
  const [searchQuery, setSearchQuery] = useState('');

  const [notifications, setNotifications] = useState([
    {
      id: '1',
      title: 'Sepolia Anchor Confirmed',
      desc: 'Batch VC-2025-001 mined on block #5421092 with RFC 8785 digest.',
      time: '5m ago',
      unread: true,
      href: '/credentials',
    },
    {
      id: '2',
      title: 'Federal University Dutse Node Active',
      desc: 'FUD accredited registry node confirmed on smart contract.',
      time: '25m ago',
      unread: true,
      href: '/institutions',
    },
    {
      id: '3',
      title: 'Audit Log Recorded',
      desc: 'Cryptographic tamper check passed for Chinedu Adeleke degree.',
      time: '1h ago',
      unread: true,
      href: '/audit',
    },
  ]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/credentials?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    {
      label: 'Credentials',
      href: '/credentials',
      icon: Award,
      hasSubmenu: true,
      submenu: [
        { label: 'All Records', href: '/credentials' },
        { label: 'Issue Credential', href: '/credentials/new' },
        { label: 'Public Verifier', href: '/verify' },
        { label: 'Sample Diploma', href: '/credentials/demo' },
      ],
    },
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

              if (item.hasSubmenu) {
                return (
                  <div key={item.label} className="space-y-1">
                    <div
                      onClick={() => setCredentialsOpen(!credentialsOpen)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-semibold cursor-pointer transition select-none ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-lg shadow-blue-600/30'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-4 h-4 ${active ? 'text-cyan-300' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      <button
                        type="button"
                        aria-label="Toggle Credentials Submenu"
                        className="p-1 -mr-1 text-slate-400 hover:text-white transition"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transform transition-transform duration-200 ${
                            credentialsOpen ? 'rotate-180 text-cyan-300' : 'rotate-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Submenu Accordion */}
                    {credentialsOpen && item.submenu && (
                      <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-800/80 ml-5 animate-in fade-in slide-in-from-top-1 duration-150">
                        {item.submenu.map((sub) => {
                          const subActive = pathname === sub.href;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              className={`block px-3 py-2 rounded-xl text-[11px] font-medium transition ${
                                subActive
                                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-semibold'
                                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                              }`}
                            >
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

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

                  if (item.hasSubmenu) {
                    return (
                      <div key={item.label} className="space-y-1">
                        <div
                          onClick={() => setCredentialsOpen(!credentialsOpen)}
                          className={`flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-semibold cursor-pointer ${
                            active
                              ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white'
                              : 'text-slate-400 hover:bg-slate-800/50'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </div>
                          <ChevronDown
                            className={`w-3.5 h-3.5 transform transition-transform ${
                              credentialsOpen ? 'rotate-180' : 'rotate-0'
                            }`}
                          />
                        </div>

                        {credentialsOpen && item.submenu && (
                          <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-800 ml-5">
                            {item.submenu.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setMobileSidebarOpen(false)}
                                className={`block px-3 py-2 rounded-xl text-xs ${
                                  pathname === sub.href
                                    ? 'bg-cyan-500/20 text-cyan-300 font-semibold'
                                    : 'text-slate-400 hover:text-slate-200'
                                }`}
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  }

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
        <header className="h-20 bg-[#060a22]/80 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 flex items-center justify-between relative z-40">
          
          {/* Left: Mobile Toggle & Global Search */}
          <div className="flex items-center space-x-4 flex-1 max-w-xl">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-300 hover:text-white"
            >
              <Menu className="w-6 h-6" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search credentials, users or institutions..."
                className="w-full pl-10 pr-16 py-2 bg-[#0a1136]/90 border border-slate-700/60 focus:border-cyan-400/80 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none transition"
              />
              <button
                type="submit"
                className="absolute right-2.5 top-2 px-2 py-0.5 rounded bg-slate-800/80 hover:bg-cyan-900/60 border border-slate-700 hover:border-cyan-500/40 text-[10px] font-mono text-slate-400 hover:text-cyan-300 transition"
              >
                Enter
              </button>
            </form>
          </div>

          {/* Right: Notifications & User Profile */}
          <div className="flex items-center space-x-4 ml-4">
            
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setUserMenuOpen(false);
                }}
                className={`relative p-2.5 rounded-xl border transition ${
                  notificationsOpen
                    ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                    : 'bg-[#0a1136]/60 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
                aria-label="View system notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#090f2d] border border-cyan-500/30 shadow-[0_10px_40px_rgba(0,0,0,0.8)] p-4 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center space-x-2">
                      <Bell className="w-4 h-4 text-cyan-400" />
                      <span className="font-bold text-white text-xs">System Notifications</span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 text-[10px] font-semibold">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[11px] text-cyan-400 hover:underline font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-white/[0.06] max-h-72 overflow-y-auto mt-2">
                    {notifications.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setNotificationsOpen(false)}
                        className={`block py-2.5 px-2 rounded-xl transition ${
                          item.unread ? 'bg-cyan-950/20 hover:bg-cyan-900/30' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="font-semibold text-white flex items-center space-x-1.5">
                            {item.unread && (
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
                            )}
                            <span className="text-xs">{item.title}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 flex-shrink-0 ml-2">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-snug pl-3">
                          {item.desc}
                        </p>
                      </Link>
                    ))}
                  </div>

                  <div className="pt-3 mt-1 border-t border-white/10 text-center">
                    <Link
                      href="/audit"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-[11px] font-semibold text-cyan-400 hover:underline inline-flex items-center space-x-1"
                    >
                      <span>View Full Forensic Audit Logs</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile Pill */}
            <div className="relative">
              <div
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                  setNotificationsOpen(false);
                }}
                className="flex items-center space-x-3 cursor-pointer p-1.5 rounded-2xl hover:bg-slate-800/40 transition"
              >
                {/* Avatar */}
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-fuchsia-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
                  {displayName.substring(0, 2).toUpperCase()}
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
                    href="/credentials/new"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2 text-slate-300 hover:text-white hover:bg-slate-800/60"
                  >
                    Issue Credential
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
          {(title || breadcrumbs || action) && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                {breadcrumbs && (
                  <div className="flex items-center space-x-2 text-xs text-slate-400 mb-1">
                    {breadcrumbs.map((crumb, idx) => (
                      <React.Fragment key={crumb.label}>
                        {idx > 0 && <span className="text-slate-600">/</span>}
                        {crumb.href ? (
                          <Link href={crumb.href} className="hover:text-cyan-400 transition">
                            {crumb.label}
                          </Link>
                        ) : (
                          <span className="text-white font-medium">{crumb.label}</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
                {title && <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">{title}</h1>}
                {subtitle && <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">{subtitle}</p>}
              </div>
              {action && <div className="flex-shrink-0">{action}</div>}
            </div>
          )}

          {children}
        </main>
      </div>

    </div>
  );
}
