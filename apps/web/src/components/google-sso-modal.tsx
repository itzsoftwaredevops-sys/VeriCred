'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { X, Loader2, ArrowRight, User } from 'lucide-react';
import { GoogleIcon } from './google-icon';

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
            <GoogleIcon size={22} />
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

            {/* Account 2: FUD Institutional Account */}
            <button
              type="button"
              onClick={() => handleSelectAccount('aminu.garba@fud.edu.ng', 'Aminu Garba')}
              className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50/50 border border-slate-200 hover:border-emerald-300 transition flex items-center justify-between text-left group"
            >
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-xs shadow-sm">
                  A
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition">
                    Aminu Garba
                  </div>
                  <div className="text-[11px] text-slate-500">
                    aminu.garba@fud.edu.ng
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                FUD SSO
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
                    placeholder="e.g. you@gmail.com or you@fud.edu.ng"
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
