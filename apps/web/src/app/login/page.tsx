'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { GoogleSsoModal } from '../../components/google-sso-modal';
import { useAuth } from '../../lib/auth-context';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Sparkles,
  UserCheck,
  Building,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Invalid credentials or connection error. Please verify your email and password.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickLogin = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setError(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-black text-slate-100 cyber-bg-radial">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center p-4 py-16 lg:py-24">
        <div className="w-full max-w-md">
          {/* Card Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-cyan-950/40 text-cyan-400 mb-4 border border-cyan-500/30 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Institutional Portal Login
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Sign in with your university credentials or student account
            </p>
          </div>

          {/* Login Form */}
          <div className="bg-black/60 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.8)] p-6 sm:p-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-blue-500/5 to-fuchsia-500/5 pointer-events-none" />
            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 flex items-start space-x-2.5 text-red-400 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 relative z-10">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. registrar@futa.edu.ng"
                    className="w-full pl-9 pr-3 py-2.5 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/50 shadow-inner"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-zinc-300">
                    Password
                  </label>
                  <span className="text-[11px] text-zinc-500">Default dev: Password123!</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2.5 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-cyan-400/80 focus:ring-1 focus:ring-cyan-400/50 shadow-inner"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:brightness-110 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1.5 shadow-[0_0_20px_rgba(6,182,212,0.3)] border border-cyan-300/30 transform hover:-translate-y-0.5 mt-2"
              >
                <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Portal'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* OR Divider */}
              <div className="flex items-center space-x-3 py-1 mt-2">
                <div className="flex-1 h-[1px] bg-white/10" />
                <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">OR</span>
                <div className="flex-1 h-[1px] bg-white/10" />
              </div>

              {/* Sign in with Google */}
              <button
                type="button"
                onClick={() => setIsGoogleModalOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-200 bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] transition flex items-center justify-center space-x-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.56 0 2.97.55 4.08 1.45l3.05-3.05C17.27 1.7 14.81 1 12 1 7.46 1 3.59 3.58 1.69 7.34l3.66 2.84C6.23 7.34 8.87 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.68 2.86c2.14-1.98 3.74-4.89 3.74-8.68z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.35 14.82c-.24-.71-.38-1.47-.38-2.26s.14-1.55.38-2.26L1.69 7.46C.61 9.61 0 12.03 0 14.56s.61 4.95 1.69 7.1l3.66-2.84z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.68-2.86c-1.07.73-2.46 1.16-4.25 1.16-3.13 0-5.77-2.34-6.65-5.18L1.69 16c1.9 3.76 5.77 6.34 10.31 6.34z"
                  />
                </svg>
                <span>Sign in with Google</span>
              </button>
            </form>

            <div className="mt-4 pt-3 border-t border-white/[0.08] text-center text-xs text-zinc-400 relative z-10">
              New student or graduate?{' '}
              <Link href="/register" className="font-semibold text-cyan-400 hover:underline">
                Create an account
              </Link>
            </div>

            {/* SIWES Demo Accounts Quick Fill */}
            <div className="mt-6 pt-5 border-t border-white/[0.08] relative z-10">
              <div className="flex items-center space-x-1.5 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>SIWES Defense Demo Accounts (1-Click Fill)</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('registrar@futa.edu.ng')}
                  className="p-2.5 text-left rounded-xl bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-500/30 transition"
                >
                  <div className="font-semibold text-cyan-200">FUTA Registrar</div>
                  <div className="text-[10px] text-cyan-400">Role: ISSUER</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@futa.edu.ng')}
                  className="p-2.5 text-left rounded-xl bg-fuchsia-950/40 hover:bg-fuchsia-900/40 border border-fuchsia-500/30 transition"
                >
                  <div className="font-semibold text-fuchsia-200">FUTA Admin</div>
                  <div className="text-[10px] text-fuchsia-400">Role: INST_ADMIN</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('chinedu@futa.edu.ng')}
                  className="p-2.5 text-left rounded-xl bg-emerald-950/40 hover:bg-emerald-900/40 border border-emerald-500/30 transition"
                >
                  <div className="font-semibold text-emerald-200">Chinedu Adeleke</div>
                  <div className="text-[10px] text-emerald-400">Role: STUDENT</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@vericred.org')}
                  className="p-2.5 text-left rounded-xl bg-red-950/40 hover:bg-red-900/40 border border-red-500/30 transition"
                >
                  <div className="font-semibold text-red-200">Super Admin</div>
                  <div className="text-[10px] text-red-400">Role: SUPER_ADMIN</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <GoogleSsoModal
        isOpen={isGoogleModalOpen}
        onClose={() => setIsGoogleModalOpen(false)}
        title="Sign in with Google to continue to VeriCred"
      />

      <PublicFooter />
    </div>
  );
}
