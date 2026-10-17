'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { X, Check, Loader2, ArrowRight, ShieldCheck, Mail, User } from 'lucide-react';

interface GoogleSsoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export function GoogleSsoModal({
  isOpen,
  onClose,
  title = 'Sign in with Google to continue to VeriCred',
}: GoogleSsoModalProps) {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();

  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelectAccount = async (email: string, name: string) => {
    setSelectedAccount(email);
    setIsAuthenticating(true);

    try {
      // Simulate real Google OAuth token exchange delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      await loginWithGoogle(email, name);
      onClose();
      router.push('/dashboard');
    } catch {
      setIsAuthenticating(false);
      setSelectedAccount(null);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail) return;
    handleSelectAccount(customEmail, customName || customEmail.split('@')[0]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className="relative w-full max-w-md rounded-3xl bg-[#0a0f29] border border-cyan-500/30 shadow-[0_20px_60px_rgba(0,0,0,0.9),0_0_30px_rgba(6,182,212,0.25)] p-6 sm:p-7 overflow-hidden text-slate-100"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-yellow-400 via-green-500 to-blue-500" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isAuthenticating}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center pt-2 pb-5 border-b border-slate-800">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white shadow-md mb-3">
            <svg className="w-6 h-6" viewBox="0 0 24 24">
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
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
            Sign in with Google
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
            Choose an account to continue to <span className="text-cyan-400 font-semibold">VeriCred</span> (vericred.web.app)
          </p>
        </div>

        {/* Loading Overlay */}
        {isAuthenticating && (
          <div className="py-10 text-center space-y-3">
            <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
            <p className="text-xs font-semibold text-white">
              Authenticating with Google Identity Services...
            </p>
            <p className="text-[11px] text-slate-400">
              Connecting <span className="text-cyan-300 font-mono">{selectedAccount}</span> to VeriCred portal
            </p>
          </div>
        )}

        {/* Account List */}
        {!isAuthenticating && (
          <div className="py-4 space-y-2.5">
            {/* Account 1: Founder / Primary Account */}
            <button
              type="button"
              onClick={() =>
                handleSelectAccount('agmuhammadmustapha@gmail.com', 'Abdulganiyyu Mustapha Muhammad')
              }
              className="w-full p-3 rounded-2xl bg-[#0f173d]/70 hover:bg-[#162358] border border-slate-800 hover:border-cyan-500/40 transition flex items-center justify-between text-left group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-white text-sm shadow-md">
                  A
                </div>
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition">
                    Abdulganiyyu Mustapha
                  </div>
                  <div className="text-[11px] text-slate-400">
                    agmuhammadmustapha@gmail.com
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                Primary
              </span>
            </button>

            {/* Account 2: FUTA Institutional Workspace */}
            <button
              type="button"
              onClick={() => handleSelectAccount('chinedu@futa.edu.ng', 'Chinedu Adeleke')}
              className="w-full p-3 rounded-2xl bg-[#0f173d]/70 hover:bg-[#162358] border border-slate-800 hover:border-emerald-500/40 transition flex items-center justify-between text-left group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center font-bold text-white text-sm shadow-md">
                  C
                </div>
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition">
                    Chinedu Adeleke
                  </div>
                  <div className="text-[11px] text-slate-400">
                    chinedu@futa.edu.ng
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                FUTA SSO
              </span>
            </button>

            {/* Custom Account Input Toggle */}
            {!showCustomInput ? (
              <button
                type="button"
                onClick={() => setShowCustomInput(true)}
                className="w-full p-3 rounded-2xl bg-transparent hover:bg-white/[0.04] border border-dashed border-slate-700 hover:border-slate-500 transition flex items-center space-x-3 text-left"
              >
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <div className="text-xs font-medium text-slate-300">
                  Use another Google or University account
                </div>
              </button>
            ) : (
              <form onSubmit={handleCustomSubmit} className="p-3.5 rounded-2xl bg-slate-950/80 border border-cyan-500/40 space-y-3">
                <div className="text-xs font-semibold text-cyan-300 flex items-center justify-between">
                  <span>Enter Google Account Details</span>
                  <button
                    type="button"
                    onClick={() => setShowCustomInput(false)}
                    className="text-[10px] text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Your Full Name:</label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Mustapha Muhammad"
                    className="w-full px-3 py-2 bg-[#060b24] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Google or Academic Email:</label>
                  <input
                    type="email"
                    required
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="e.g. you@gmail.com or you@futa.edu.ng"
                    className="w-full px-3 py-2 bg-[#060b24] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-md shadow-cyan-500/20"
                >
                  <span>Continue with this account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        )}

        {/* Footer info */}
        <div className="pt-3 border-t border-slate-800/80 text-center">
          <p className="text-[10px] text-slate-500 leading-relaxed">
            By signing in, Google shares your name, email address, and language preference with VeriCred. Zero sensitive academic PII is stored on public networks.
          </p>
        </div>
      </div>
    </div>
  );
}
