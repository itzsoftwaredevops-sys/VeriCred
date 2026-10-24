'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { X, Loader2, ArrowRight, User } from 'lucide-react';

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
      await new Promise((resolve) => setTimeout(resolve, 600));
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-7 overflow-hidden text-slate-900">
        {/* Top Accent Strip */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-amber-400 via-emerald-500 to-blue-600" />
        
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isAuthenticating}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center pt-2 pb-4 border-b border-slate-100">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 shadow-sm mb-2.5">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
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
          <h3 className="text-base sm:text-lg font-bold text-[#102A43] tracking-tight">
            Sign in with Google
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 max-w-xs mx-auto">
            Choose an account to continue to <span className="text-blue-600 font-semibold">VeriCred</span>
          </p>
        </div>

        {/* Loading Overlay */}
        {isAuthenticating && (
          <div className="py-8 text-center space-y-2.5">
            <Loader2 className="w-7 h-7 text-blue-600 animate-spin mx-auto" />
            <p className="text-xs font-semibold text-slate-900">
              Authenticating with Google Identity Services...
            </p>
            <p className="text-[11px] text-slate-500 font-mono">
              Connecting {selectedAccount}
            </p>
          </div>
        )}

        {/* Account List */}
        {!isAuthenticating && (
          <div className="py-3.5 space-y-2">
            {/* Account 1: Primary Account */}
            <button
              type="button"
              onClick={() =>
                handleSelectAccount('agmuhammadmustapha@gmail.com', 'Abdulganiyyu Mustapha Muhammad')
              }
              className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50/50 border border-slate-200 hover:border-blue-300 transition flex items-center justify-between text-left group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs shadow-sm">
                  A
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition">
                    Abdulganiyyu Mustapha
                  </div>
                  <div className="text-[11px] text-slate-500">
                    agmuhammadmustapha@gmail.com
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                Primary
              </span>
            </button>

            {/* Account 2: FUTA Institutional Account */}
            <button
              type="button"
              onClick={() => handleSelectAccount('chinedu@futa.edu.ng', 'Chinedu Adeleke')}
              className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 transition flex items-center justify-between text-left group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-xs shadow-sm">
                  C
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition">
                    Chinedu Adeleke
                  </div>
                  <div className="text-[11px] text-slate-500">
                    chinedu@futa.edu.ng
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                FUTA SSO
              </span>
            </button>

            {/* Custom Account Input Toggle */}
            {!showCustomInput ? (
              <button
                type="button"
                onClick={() => setShowCustomInput(true)}
                className="w-full p-2.5 rounded-xl bg-transparent hover:bg-slate-50 border border-dashed border-slate-300 transition flex items-center space-x-3 text-left"
              >
                <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                  <User className="w-4 h-4" />
                </div>
                <div className="text-xs font-medium text-slate-700">
                  Use another Google or University account
                </div>
              </button>
            ) : (
              <form onSubmit={handleCustomSubmit} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="text-xs font-semibold text-slate-800 flex items-center justify-between">
                  <span>Enter Account Details</span>
                  <button
                    type="button"
                    onClick={() => setShowCustomInput(false)}
                    className="text-[10px] text-slate-500 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">Your Full Name:</label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="e.g. Mustapha Muhammad"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-600 block mb-1">Google or Academic Email:</label>
                  <input
                    type="email"
                    required
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="e.g. you@gmail.com or you@futa.edu.ng"
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-sm"
                >
                  <span>Continue with this account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>
        )}

        {/* Footer info */}
        <div className="pt-2.5 border-t border-slate-100 text-center">
          <p className="text-[10px] text-slate-400 leading-relaxed">
            By signing in, Google shares your name, email address, and profile with VeriCred. Zero sensitive academic PII is stored on public networks.
          </p>
        </div>
      </div>
    </div>
  );
}
