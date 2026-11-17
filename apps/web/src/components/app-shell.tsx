'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { VeriCredLogo } from './vericred-logo';
import { ThemeToggle } from './theme-toggle';
import {
  LayoutDashboard,
  Layout,
  BookOpen,
  Award,
  Building2,
  Users,
  UserCheck,
  CreditCard,
  FileText,
  Settings,
  ChevronDown,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  Shield,
  ShieldCheck,
  ArrowRight,
  ExternalLink,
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
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [credentialsOpen, setCredentialsOpen] = useState(
    pathname.startsWith('/credentials') || pathname.startsWith('/verify'),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [customAvatar, setCustomAvatar] = useState<string | null>(null);

  useEffect(() => {
    const loadAvatar = () => {
      if (typeof window !== 'undefined') {
        setCustomAvatar(localStorage.getItem('vericred_user_avatar'));
      }
    };
    loadAvatar();
    window.addEventListener('vericred_avatar_updated', loadAvatar);
    return () => window.removeEventListener('vericred_avatar_updated', loadAvatar);
  }, []);

  // Authentication Guard: Redirect unauthenticated visitors to login
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, router, pathname]);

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
      desc: 'Cryptographic tamper check passed for Aminu Garba degree.',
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
    { label: 'Issuer & Trust', href: '/dashboard/issuer', icon: ShieldCheck },
    { label: 'Templates', href: '/dashboard/templates', icon: Layout },
    { label: 'Courses & Programs', href: '/dashboard/courses', icon: BookOpen },
    { label: 'Recipients', href: '/dashboard/recipients', icon: UserCheck },
    { label: 'Billing & Credits', href: '/dashboard/billing', icon: CreditCard },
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
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email.split('@')[0]
    : 'Authorized Member';

  const userRole = user?.role === 'SUPER_ADMIN'
    ? 'Super Admin'
    : user?.role === 'INSTITUTION_ADMIN'
    ? 'Institution Admin'
    : user?.role === 'ISSUER'
    ? 'Credential Issuer'
    : 'Student / Graduate';

  // Session verification loading state
  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
        <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center animate-pulse mb-3">
          <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
          Verifying session authorization...
        </p>
      </div>
    );
  }

  // Prevent unauthorized portal rendering while redirecting
  if (!isAuthenticated || !user) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100">
        <p className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
          Redirecting to Institutional Login...
        </p>
      </div>
    );
  }

  return (
    <div className="h-screen flex bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-200">
      
      {/* DESKTOP SIDEBAR - Stationary & Fixed to Viewport */}
      <aside className="hidden lg:flex flex-col w-64 h-full flex-shrink-0 bg-[#102A43] text-slate-300 border-r border-[#1E3A5F] p-5 justify-between select-none overflow-y-auto">
        <div className="space-y-6">
          {/* Logo */}
          <div className="px-1 pt-1 pb-2">
            <VeriCredLogo size="md" theme="dark" />
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              if (item.hasSubmenu) {
                return (
                  <div key={item.label} className="space-y-1">
                    <div
                      onClick={() => setCredentialsOpen(!credentialsOpen)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition select-none ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-300 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                        <span>{item.label}</span>
                      </div>
                      <button
                        type="button"
                        aria-label="Toggle Submenu"
                        className="p-0.5 text-slate-400 hover:text-white"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transform transition-transform duration-200 ${
                            credentialsOpen ? 'rotate-180 text-white' : 'rotate-0'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Submenu Accordion */}
                    {credentialsOpen && item.submenu && (
                      <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-700 ml-4 animate-in fade-in duration-150">
                        {item.submenu.map((sub) => {
                          const subActive = pathname === sub.href;
                          return (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              className={`block px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                subActive
                                  ? 'bg-blue-500/20 text-blue-300 font-semibold'
                                  : 'text-slate-400 hover:text-white hover:bg-white/5'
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
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Feature Card */}
        <div className="p-3.5 rounded-xl bg-[#0B1D30] border border-slate-700/60 text-center space-y-2">
          <div className="flex items-center justify-center space-x-1.5 text-teal-400">
            <Shield className="w-4 h-4" />
            <span className="text-[11px] font-bold tracking-wider uppercase font-mono">Blockchain Anchored</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-tight">
            RFC 8785 Zero-PII Invariance on Sepolia Testnet
          </p>
        </div>
      </aside>

      {/* MOBILE SIDEBAR DRAWER */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-slate-900/60 backdrop-blur-sm">
          <div className="w-64 bg-[#102A43] text-slate-300 p-5 flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <VeriCredLogo size="sm" theme="dark" />
                <button
                  onClick={() => setMobileSidebarOpen(false)}
                  className="p-1 text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);

                  if (item.hasSubmenu) {
                    return (
                      <div key={item.label} className="space-y-1">
                        <div
                          onClick={() => setCredentialsOpen(!credentialsOpen)}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                            active
                              ? 'bg-blue-600 text-white'
                              : 'text-slate-300 hover:bg-white/10'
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
                          <div className="pl-6 pr-1 py-1 space-y-1 border-l-2 border-slate-700 ml-4">
                            {item.submenu.map((sub) => (
                              <Link
                                key={sub.href}
                                href={sub.href}
                                onClick={() => setMobileSidebarOpen(false)}
                                className={`block px-3 py-1.5 rounded-lg text-xs ${
                                  pathname === sub.href
                                    ? 'bg-blue-500/20 text-blue-300 font-semibold'
                                    : 'text-slate-400 hover:text-white'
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
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:bg-white/10'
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
              className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-slate-700 text-xs text-red-400 hover:bg-red-950/30"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        
        {/* TOP BAR */}
        <header className="h-16 sm:h-18 flex-shrink-0 bg-white dark:bg-[#0F172A] border-b border-slate-200/80 dark:border-slate-800 px-4 lg:px-8 flex items-center justify-between relative z-40 shadow-sm transition-colors duration-200">
          
          {/* Left: Mobile Toggle & Global Search */}
          <div className="flex items-center space-x-3 flex-1 max-w-xl">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search credentials, users or institutions..."
                className="w-full pl-10 pr-16 py-2 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition shadow-inner"
              />
              <button
                type="submit"
                className="absolute right-2 top-1.5 px-2 py-0.5 rounded bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[10px] font-mono text-slate-500 dark:text-slate-400 transition"
              >
                ↵
              </button>
            </form>
          </div>

          {/* Right: Notifications & User Profile */}
          <div className="flex items-center space-x-2.5 ml-4">
            <ThemeToggle size="sm" />
            
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setUserMenuOpen(false);
                }}
                className={`relative p-2 rounded-xl border transition ${
                  notificationsOpen
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-800 text-blue-600 dark:text-blue-400'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
                aria-label="View system notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xl p-4 z-50 text-xs animate-in fade-in duration-150">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center space-x-2">
                      <Bell className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="font-bold text-slate-900 dark:text-white text-xs">System Notifications</span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 text-[10px] font-semibold">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto mt-2">
                    {notifications.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={() => setNotificationsOpen(false)}
                        className={`block py-2.5 px-2 rounded-xl transition ${
                          item.unread
                            ? 'bg-blue-50/50 dark:bg-blue-950/30 hover:bg-blue-50 dark:hover:bg-blue-950/50'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="font-semibold text-slate-900 dark:text-slate-100 flex items-center space-x-1.5">
                            {item.unread && (
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0" />
                            )}
                            <span className="text-xs">{item.title}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 flex-shrink-0 ml-2">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug pl-3">
                          {item.desc}
                        </p>
                      </Link>
                    ))}
                  </div>

                  <div className="pt-3 mt-1 border-t border-slate-100 dark:border-slate-800 text-center">
                    <Link
                      href="/audit"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center space-x-1"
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
                className="flex items-center space-x-2.5 cursor-pointer p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                {/* Avatar */}
                {customAvatar ? (
                  <img
                    src={customAvatar}
                    alt="Avatar"
                    className="w-8 h-8 rounded-lg object-cover shadow-sm border border-slate-200 dark:border-slate-700"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                    {displayName.substring(0, 2).toUpperCase()}
                  </div>
                )}
                {/* Details */}
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">{displayName}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">{userRole}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </div>

              {/* User Dropdown */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-xl py-1.5 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white">{displayName}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{user?.email || 'admin@vericred.org'}</div>
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Account Settings
                  </Link>
                  <Link
                    href="/credentials/new"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Issue Credential
                  </Link>
                  <Link
                    href="/docs"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-3 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Documentation
                  </Link>
                  <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      logout();
                      router.push('/login');
                    }}
                    className="w-full text-left px-3 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center space-x-2"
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
                  <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                    {breadcrumbs.map((crumb, idx) => (
                      <React.Fragment key={crumb.label}>
                        {idx > 0 && <span className="text-slate-400 dark:text-slate-600">/</span>}
                        {crumb.href ? (
                          <Link href={crumb.href} className="hover:text-blue-600 dark:hover:text-blue-400 transition">
                            {crumb.label}
                          </Link>
                        ) : (
                          <span className="text-slate-800 dark:text-slate-200 font-medium">{crumb.label}</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                )}
                {title && <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">{title}</h1>}
                {subtitle && <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">{subtitle}</p>}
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
