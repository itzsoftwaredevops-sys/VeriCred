'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { GoogleSsoModal } from '../../components/google-sso-modal';
import { GoogleIcon } from '../../components/google-icon';
import { useAuth } from '../../lib/auth-context';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Sparkles,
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
    <div className="flex flex-col min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-blue-600 selection:text-white">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center p-4 py-12 lg:py-20">
        <div className="w-full max-w-md">
          {/* Card Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-50 text-blue-600 mb-3 border border-blue-200 shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#102A43]">
              Institutional Portal Login
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Sign in with your university credentials or student account
            </p>
          </div>

          {/* Login Form */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-md p-6 sm:p-8 relative">
            {error && (
              <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-2.5 text-red-700 text-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. registrar@fud.edu.ng"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition shadow-inner"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono">Demo: Password123!</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition shadow-inner"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition flex items-center justify-center space-x-1.5 shadow-sm hover:shadow transform hover:-translate-y-0.5 mt-2"
              >
                <span>{isSubmitting ? 'Authenticating...' : 'Sign In to Portal'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {/* OR Divider */}
              <div className="flex items-center space-x-3 py-1 mt-1">
                <div className="flex-1 h-[1px] bg-slate-200" />
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">OR</span>
                <div className="flex-1 h-[1px] bg-slate-200" />
              </div>

              {/* Sign in with Google */}
              <button
                type="button"
                onClick={() => setIsGoogleModalOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 active:scale-[0.98] transition flex items-center justify-center space-x-2.5 shadow-sm"
              >
                <GoogleIcon size={18} />
                <span>Sign in with Google</span>
              </button>
            </form>

            <div className="mt-4 pt-3 border-t border-slate-100 text-center text-xs text-slate-500">
              New student or graduate?{' '}
              <Link href="/register" className="font-semibold text-blue-600 hover:underline">
                Create an account
              </Link>
            </div>

            {/* SIWES Demo Accounts Quick Fill */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <div className="flex items-center space-x-1.5 text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Demo Accounts (1-Click Fill)</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleQuickLogin('registrar@fud.edu.ng')}
                  className="p-2.5 text-left rounded-xl bg-slate-50 hover:bg-blue-50/60 active:scale-[0.98] border border-slate-200 hover:border-blue-300 transition"
                >
                  <div className="font-semibold text-slate-900">FUD Registrar</div>
                  <div className="text-[10px] text-blue-600 font-mono">Role: ISSUER</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@fud.edu.ng')}
                  className="p-2.5 text-left rounded-xl bg-slate-50 hover:bg-blue-50/60 active:scale-[0.98] border border-slate-200 hover:border-blue-300 transition"
                >
                  <div className="font-semibold text-slate-900">FUD Admin</div>
                  <div className="text-[10px] text-indigo-600 font-mono">Role: INST_ADMIN</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('aminu.garba@fud.edu.ng')}
                  className="p-2.5 text-left rounded-xl bg-slate-50 hover:bg-emerald-50/60 active:scale-[0.98] border border-slate-200 hover:border-emerald-300 transition"
                >
                  <div className="font-semibold text-slate-900">Aminu Garba</div>
                  <div className="text-[10px] text-emerald-600 font-mono">Role: STUDENT</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickLogin('admin@vericred.org')}
                  className="p-2.5 text-left rounded-xl bg-slate-50 hover:bg-purple-50/60 active:scale-[0.98] border border-slate-200 hover:border-purple-300 transition"
                >
                  <div className="font-semibold text-slate-900">Super Admin</div>
                  <div className="text-[10px] text-purple-600 font-mono">Role: SUPER_ADMIN</div>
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
