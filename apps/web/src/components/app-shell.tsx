'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import {
  ShieldCheck,
  LayoutDashboard,
  Award,
  Building2,
  Users,
  FileText,
  Settings,
  BookOpen,
  Search,
  LogOut,
  Menu,
  X,
  Bell,
  ChevronRight,
  PlusCircle,
  ExternalLink,
  ShieldAlert,
  GraduationCap,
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
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white animate-pulse">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="text-xs text-slate-500 font-medium">Verifying Session Authorization...</span>
        </div>
      </div>
    );
  }

  // Determine role-based visibility
  const isSuperAdmin = user.role === 'SUPER_ADMIN';
  const isInstAdmin = user.role === 'INSTITUTION_ADMIN';
  const isIssuer = user.role === 'ISSUER';
  const isStudent = user.role === 'STUDENT';

  const canManageInstitutions = isSuperAdmin || isInstAdmin;
  const canManageUsers = isSuperAdmin || isInstAdmin;
  const canViewAuditLogs = isSuperAdmin || isInstAdmin;
  const canIssueCredentials = isSuperAdmin || isInstAdmin || isIssuer;

  const navigationItems = [
    {
      label: 'Overview',
      href: '/dashboard',
      icon: LayoutDashboard,
      show: true,
    },
    {
      label: isStudent ? 'My Credentials' : 'Credentials',
      href: '/credentials',
      icon: Award,
      show: true,
    },
    {
      label: 'Institutions',
      href: '/institutions',
      icon: Building2,
      show: canManageInstitutions,
    },
    {
      label: 'User Directory',
      href: '/users',
      icon: Users,
      show: canManageUsers,
    },
    {
      label: 'Audit Logs',
      href: '/audit',
      icon: FileText,
      show: canViewAuditLogs,
    },
    {
      label: 'Account Settings',
      href: '/settings',
      icon: Settings,
      show: true,
    },
    {
      label: 'Documentation',
      href: '/docs',
      icon: BookOpen,
      show: true,
    },
  ];

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return (
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-800">
            Super Admin
          </span>
        );
      case 'INSTITUTION_ADMIN':
        return (
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            Institution Admin
          </span>
        );
      case 'ISSUER':
        return (
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            Authorized Issuer
          </span>
        );
      case 'STUDENT':
        return (
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Student / Holder
          </span>
        );
      default:
        return null;
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 h-screen z-30">
        {/* Brand */}
        <div className="h-16 px-6 flex items-center border-b border-slate-100 dark:border-slate-800 justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">
              Veri<span className="text-blue-600">Cred</span>
            </span>
          </Link>
          <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
            v1.0
          </span>
        </div>

        {/* Institution Context Badge */}
        {user.institution && (
          <div className="px-4 py-3 mx-3 my-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-blue-600 dark:text-blue-400 block mb-0.5">
              Current Institution
            </span>
            <div className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">
              {user.institution.name}
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              Code: {user.institution.code}
            </span>
          </div>
        )}

        {/* Quick Action Button for Issuers */}
        {canIssueCredentials && (
          <div className="px-4 mb-2">
            <Link
              href="/credentials/new"
              className="w-full flex items-center justify-center py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition space-x-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Issue Credential</span>
            </Link>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {navigationItems
            .filter((item) => item.show)
            .map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/dashboard'
                  ? pathname === '/dashboard'
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center px-3 py-2 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mr-2.5 ${
                      isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
        </nav>

        {/* Public Verifier Link */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800">
          <Link
            href="/verify"
            className="flex items-center justify-between p-2 rounded-lg text-xs text-slate-500 hover:text-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            <div className="flex items-center space-x-2">
              <Search className="w-3.5 h-3.5" />
              <span>Public 4-Point Verifier</span>
            </div>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </Link>
        </div>

        {/* User Card & Sign Out in Footer */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300 flex-shrink-0">
              {user.firstName[0]}
              {user.lastName[0]}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                {user.firstName} {user.lastName}
              </div>
              <div className="text-[10px] text-slate-500 truncate">{user.email}</div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition flex-shrink-0"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-full bg-white dark:bg-slate-900 h-full flex flex-col z-10 shadow-xl">
            <div className="h-16 px-6 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
              <Link href="/" className="flex items-center space-x-2">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
                <span className="font-bold text-lg">VeriCred</span>
              </Link>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-100 dark:border-slate-800">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {user.firstName} {user.lastName}
              </div>
              <div className="text-[11px] text-slate-500 mb-2">{user.email}</div>
              {getRoleBadge(user.role)}
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navigationItems
                .filter((item) => item.show)
                .map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.href === '/dashboard'
                      ? pathname === '/dashboard'
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileSidebarOpen(false)}
                      className={`flex items-center px-3 py-2.5 rounded-xl text-xs font-semibold ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 mr-2.5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
            </nav>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center py-2 px-3 text-xs font-semibold text-red-600 bg-red-50 dark:bg-red-950/30 rounded-lg hover:bg-red-100 transition"
              >
                <LogOut className="w-4 h-4 mr-1.5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP BAR */}
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md sticky top-0 z-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumbs */}
            {breadcrumbs && breadcrumbs.length > 0 ? (
              <nav className="flex items-center space-x-1.5 text-xs text-slate-500">
                <Link href="/dashboard" className="hover:text-blue-600">
                  Portal
                </Link>
                {breadcrumbs.map((crumb, idx) => (
                  <React.Fragment key={idx}>
                    <ChevronRight className="w-3 h-3 text-slate-400" />
                    {crumb.href ? (
                      <Link href={crumb.href} className="hover:text-blue-600 font-medium">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-slate-900 dark:text-slate-200 font-semibold truncate max-w-[150px] sm:max-w-xs">
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
            ) : (
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                VeriCred Institutional Network
              </span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {/* Action button if supplied */}
            {action && <div>{action}</div>}

            {/* Role Badge */}
            <div className="hidden sm:block">{getRoleBadge(user.role)}</div>

            {/* Status / Alert Indicator */}
            <div className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 relative" title="System operational - Sepolia connected">
              <Bell className="w-4 h-4" />
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 absolute top-1.5 right-1.5" />
            </div>

            {/* Profile Dropdown Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  {user.firstName[0]}
                </div>
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg py-2 z-50 text-xs">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {user.firstName} {user.lastName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                  </div>
                  <Link
                    href="/settings"
                    onClick={() => setShowUserDropdown(false)}
                    className="flex items-center px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    <Settings className="w-3.5 h-3.5 mr-2 text-slate-400" />
                    Account Settings
                  </Link>
                  <Link
                    href="/docs"
                    onClick={() => setShowUserDropdown(false)}
                    className="flex items-center px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    <BookOpen className="w-3.5 h-3.5 mr-2 text-slate-400" />
                    Documentation
                  </Link>
                  <div className="border-t border-slate-100 dark:border-slate-800 my-1" />
                  <button
                    onClick={() => {
                      setShowUserDropdown(false);
                      handleSignOut();
                    }}
                    className="w-full flex items-center px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 text-left"
                  >
                    <LogOut className="w-3.5 h-3.5 mr-2" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* PAGE HEADER */}
        {title && (
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">{subtitle}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MAIN BODY */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
