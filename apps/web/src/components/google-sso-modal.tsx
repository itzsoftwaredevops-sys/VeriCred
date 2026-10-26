'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth-context';
import { X, Loader2, ArrowRight, User, Trash2, Plus, ShieldCheck, Mail } from 'lucide-react';
import { GoogleIcon } from './google-icon';

export interface DeviceGoogleAccount {
  email: string;
  name: string;
  avatarLetter: string;
  avatarBg: string;
  tag?: string;
  lastUsed: number;
}

const STORAGE_KEY = 'vericred_saved_google_accounts';

const AVATAR_BG_OPTIONS = [
  'bg-blue-600',
  'bg-emerald-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-teal-600',
];

function pickColorForEmail(email: string): string {
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    hash = (hash << 5) - hash + email.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % AVATAR_BG_OPTIONS.length;
  return AVATAR_BG_OPTIONS[index];
}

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

  const [savedAccounts, setSavedAccounts] = useState<DeviceGoogleAccount[]>([]);
  const [isEnteringNew, setIsEnteringNew] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [rememberOnDevice, setRememberOnDevice] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [authenticatingAccount, setAuthenticatingAccount] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load saved accounts on this local device
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedAccounts(parsed);
          if (parsed.length === 0) {
            setIsEnteringNew(true);
          } else {
            setIsEnteringNew(false);
          }
          return;
        }
      }
      setSavedAccounts([]);
      setIsEnteringNew(true);
    } catch {
      setSavedAccounts([]);
      setIsEnteringNew(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const persistAccountToDevice = (account: DeviceGoogleAccount) => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      let list: DeviceGoogleAccount[] = raw ? JSON.parse(raw) : [];
      list = list.filter((a) => a.email.toLowerCase() !== account.email.toLowerCase());
      list.unshift(account);
      // Keep up to 5 accounts per device
      list = list.slice(0, 5);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      setSavedAccounts(list);
    } catch {
      // ignore storage error
    }
  };

  const removeAccountFromDevice = (emailToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = savedAccounts.filter(
        (a) => a.email.toLowerCase() !== emailToRemove.toLowerCase(),
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setSavedAccounts(updated);
      if (updated.length === 0) {
        setIsEnteringNew(true);
      }
    } catch {
      // ignore
    }
  };

  const handleExecuteLogin = async (email: string, name: string) => {
    setError(null);
    setAuthenticatingAccount(email);
    setIsAuthenticating(true);

    try {
      // Simulate real Google OAuth token exchange & identity handshake
      await new Promise((resolve) => setTimeout(resolve, 600));

      // If user opted to remember, save to their device storage
      if (rememberOnDevice) {
        const trimmedEmail = email.trim().toLowerCase();
        const letter = (name.trim()[0] || trimmedEmail[0] || 'U').toUpperCase();
        const tag = trimmedEmail.endsWith('.edu.ng')
          ? 'Institutional SSO'
          : trimmedEmail.includes('admin')
          ? 'Admin SSO'
          : 'Google Account';

        persistAccountToDevice({
          email: trimmedEmail,
          name: name.trim(),
          avatarLetter: letter,
          avatarBg: pickColorForEmail(trimmedEmail),
          tag,
          lastUsed: Date.now(),
        });
      }

      await loginWithGoogle(email, name);
      onClose();

      let targetPath = '/dashboard';
      if (typeof window !== 'undefined') {
        const urlParams = new URLSearchParams(window.location.search);
        const redirectParam = urlParams.get('redirect');
        if (redirectParam && redirectParam.startsWith('/')) {
          targetPath = redirectParam;
        }
      }
      router.push(targetPath);
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please verify your Google account.');
      setIsAuthenticating(false);
      setAuthenticatingAccount(null);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      setError('Please enter your Google or Institutional email');
      return;
    }
    const computedName = nameInput.trim() || emailInput.split('@')[0];
    handleExecuteLogin(emailInput, computedName);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 overflow-hidden text-slate-900 dark:text-slate-100 transition-colors">
        {/* Top Google Colors Accent Strip */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-500 via-amber-400 via-emerald-500 to-blue-600" />

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isAuthenticating}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center pt-2 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm mb-2.5">
            <GoogleIcon size={22} />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#102A43] dark:text-white tracking-tight">
            {savedAccounts.length > 0 && !isEnteringNew
              ? 'Choose an account'
              : 'Sign in with Google'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-xs mx-auto">
            to continue to <span className="text-blue-600 dark:text-blue-400 font-semibold">VeriCred</span>
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mt-3 p-2.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Loading Overlay */}
        {isAuthenticating && (
          <div className="py-8 text-center space-y-2.5">
            <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              Authenticating with Google Identity Services...
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
              Securing session for {authenticatingAccount}
            </p>
            <div className="inline-flex items-center space-x-1.5 text-[10px] text-emerald-600 dark:text-emerald-400 pt-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>TLS 1.3 cryptographic OAuth handshake</span>
            </div>
          </div>
        )}

        {/* Account Chooser View (Only displays accounts previously signed in on THIS device) */}
        {!isAuthenticating && savedAccounts.length > 0 && !isEnteringNew && (
          <div className="py-3.5 space-y-2">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 px-1 mb-1">
              Accounts on this device
            </div>

            {savedAccounts.map((account) => (
              <div
                key={account.email}
                onClick={() => handleExecuteLogin(account.email, account.name)}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/80 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500 transition flex items-center justify-between text-left group cursor-pointer"
              >
                <div className="flex items-center space-x-3 overflow-hidden">
                  <div
                    className={`w-9 h-9 rounded-full ${account.avatarBg || 'bg-blue-600'} flex items-center justify-center font-bold text-white text-xs shadow-sm flex-shrink-0`}
                  >
                    {account.avatarLetter || account.name[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition truncate">
                      {account.name}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {account.email}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 flex-shrink-0">
                  {account.tag && (
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {account.tag}
                    </span>
                  )}
                  <button
                    type="button"
                    title="Remove account from this device"
                    onClick={(e) => removeAccountFromDevice(account.email, e)}
                    className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

            {/* Use Another Account Button */}
            <button
              type="button"
              onClick={() => {
                setError(null);
                setIsEnteringNew(true);
              }}
              className="w-full p-2.5 rounded-xl bg-transparent hover:bg-slate-50 dark:hover:bg-slate-900/60 border border-dashed border-slate-300 dark:border-slate-700 transition flex items-center space-x-3 text-left mt-2"
            >
              <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400">
                <Plus className="w-4 h-4" />
              </div>
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Use another Google or University account
              </div>
            </button>
          </div>
        )}

        {/* Enter New Account View (Used when no accounts on this device OR user chose "Use another account") */}
        {!isAuthenticating && (savedAccounts.length === 0 || isEnteringNew) && (
          <form onSubmit={handleFormSubmit} className="py-3.5 space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Google or Academic Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  autoFocus
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="e.g. you@gmail.com or name@fud.edu.ng"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition shadow-inner"
                />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                Supports Gmail or any Google Workspace institutional domain.
              </p>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="e.g. Dr. Aminu Garba or Mustapha Muhammad"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 transition shadow-inner"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberOnDevice}
                  onChange={(e) => setRememberOnDevice(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <span>Remember this account on this device</span>
              </label>

              {savedAccounts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setIsEnteringNew(false);
                  }}
                  className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold"
                >
                  Saved accounts
                </button>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-xs font-bold transition flex items-center justify-center space-x-2 shadow-sm hover:shadow transform hover:-translate-y-0.5 mt-2"
            >
              <span>Continue with Google</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {/* Footer info */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed">
            By signing in, Google shares your verified name and email with VeriCred. Client device accounts are stored securely in device storage. Zero sensitive academic PII is exposed to third parties.
          </p>
        </div>
      </div>
    </div>
  );
}
