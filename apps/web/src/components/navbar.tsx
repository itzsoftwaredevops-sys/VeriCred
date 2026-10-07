'use client';

import Link from 'next/link';
import { useAuth } from '../lib/auth-context';
import { ShieldCheck, LogOut, LayoutDashboard, Search, KeyRound } from 'lucide-react';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-semibold">Super Admin</span>;
      case 'INSTITUTION_ADMIN':
        return <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-semibold">Inst Admin</span>;
      case 'ISSUER':
        return <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold">Issuer</span>;
      case 'STUDENT':
        return <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">Student</span>;
      default:
        return null;
    }
  };

  return (
    <header className="border-b bg-white dark:bg-slate-900 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2">
          <ShieldCheck className="h-8 w-8 text-blue-600" />
          <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
            Veri<span className="text-blue-600">Cred</span>
          </span>
        </Link>

        <nav className="flex items-center space-x-4">
          <Link
            href="/verify"
            className="inline-flex items-center text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            <Search className="w-4 h-4 mr-1.5" />
            Public Verification
          </Link>

          {isAuthenticated && user ? (
            <div className="flex items-center space-x-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition"
              >
                <LayoutDashboard className="w-4 h-4 mr-1.5" />
                Dashboard
              </Link>

              <div className="hidden sm:flex items-center space-x-2 border-l pl-3 ml-2 border-slate-200 dark:border-slate-800">
                <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                  {user.firstName} {user.lastName}
                </span>
                {getRoleBadge(user.role)}
              </div>

              <button
                onClick={() => logout()}
                className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-red-600 bg-slate-100 hover:bg-red-50 rounded-md transition"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5 mr-1" />
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition"
            >
              <KeyRound className="w-4 h-4 mr-1.5" />
              Portal Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
