'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { PublicFooter } from '../../components/public-footer';
import { VeriCredLogo } from '../../components/vericred-logo';
import { GoogleSsoModal } from '../../components/google-sso-modal';
import { GoogleIcon } from '../../components/google-icon';
import { apiClient } from '../../lib/api';
import { useAuth } from '../../lib/auth-context';
import {
  ShieldCheck,
  Zap,
  Share2,
  GraduationCap,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
  Shield,
  Network,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    matricNumber: '',
    password: '',
    confirmPassword: '',
    role: 'STUDENT' as 'STUDENT' | 'INSTITUTION' | 'ISSUER' | 'VERIFIER',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Split full name into first and last name
      const names = formData.fullName.trim().split(' ');
      const firstName = names[0] || 'User';
      const lastName = names.slice(1).join(' ') || 'Member';

      // Map UI role to backend role
      const backendRole = formData.role === 'INSTITUTION' ? 'INSTITUTION_ADMIN' : formData.role;
      const normalizedEmail = formData.email.trim().toLowerCase();

      try {
        await apiClient.post('/auth/register', {
          firstName,
          lastName,
          email: normalizedEmail,
          password: formData.password,
          role: backendRole,
          institutionCode: 'FUD',
          matricNumber: formData.matricNumber.trim().toUpperCase() || undefined,
        });
      } catch (apiErr: any) {
        // If server returned a business logic conflict like email already exists, report it
        if (apiErr.response && apiErr.response.status === 409) {
          throw apiErr;
        }

        // When backend is offline or network fails, register in local storage demo mode
        const localUsers = JSON.parse(localStorage.getItem('vericred_local_users') || '[]');
        const existing = localUsers.find((u: any) => u.email.toLowerCase() === normalizedEmail);
        if (existing) {
          throw new Error('An account with this email address already exists.');
        }

        const newUserProfile = {
          id: 'user-' + Date.now(),
          email: normalizedEmail,
          firstName,
          lastName,
          role: backendRole,
          matricNumber: formData.matricNumber.trim().toUpperCase() || null,
          institutionId: 'inst-fud',
          institution: {
            id: 'inst-fud',
            name: 'Federal University Dutse',
            code: 'FUD',
            issuerAddress: '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65',
          },
        };

        localUsers.push({
          email: normalizedEmail,
          password: formData.password,
          user: newUserProfile,
        });
        localStorage.setItem('vericred_local_users', JSON.stringify(localUsers));
      }

      setSuccess(true);

      // Attempt automatic login
      try {
        await login(normalizedEmail, formData.password);
        setTimeout(() => {
          router.push('/dashboard');
        }, 800);
      } catch {
        router.push('/login?registered=true');
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        (Array.isArray(err.response?.data?.message)
          ? err.response.data.message.join(', ')
          : 'Registration failed. Please check your details or try again.');
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 selection:bg-blue-600 selection:text-white">
      <PublicHeader />

      <main className="flex-1 container mx-auto px-4 lg:px-8 py-10 lg:py-16 flex items-center justify-center">
        <div className="w-full max-w-7xl grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* LEFT COLUMN: HERO INFORMATION */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
            <div>
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 text-xs font-bold tracking-wider text-blue-600 dark:text-blue-400 uppercase mb-3">
                <ShieldCheck className="w-4 h-4" />
                <span>JOIN VERICRED NETWORK</span>
              </div>

              {/* Hero Title */}
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#102A43] dark:text-white leading-tight">
                Create Your Account on the{' '}
                <span className="text-blue-600 dark:text-teal-400">
                  Trusted Academic Network
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Experience a secure, transparent, and decentralized platform to issue, manage, and verify academic credentials using RFC 8785 canonicalization and Ethereum smart contracts.
              </p>
            </div>

            {/* 4 Feature Cards */}
            <div className="grid grid-cols-2 gap-3">
              {/* Card 1 */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">Secure</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Zero-PII on-chain proof
                </div>
              </div>

              {/* Card 2 */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-2">
                  <Zap className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">Transparent</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Public instant audit
                </div>
              </div>

              {/* Card 3 */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-2">
                  <Share2 className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">Decentralized</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Sepolia anchored
                </div>
              </div>

              {/* Card 4 */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mb-0.5">Future-Ready</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Tamper-proof diplomas
                </div>
              </div>
            </div>

            {/* Bottom Indicator */}
            <div className="pt-2 text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center space-x-2">
              <span>Zero-PII Privacy</span>
              <span>•</span>
              <span>RFC 8785 Canonicalizer</span>
              <span>•</span>
              <span>Zero Gas Relayer</span>
            </div>
          </div>

          {/* RIGHT COLUMN: REGISTRATION FORM CARD */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-md p-6 sm:p-8">
              {/* Form Heading */}
              <div className="text-left mb-5">
                <h2 className="text-xl sm:text-2xl font-bold text-[#102A43] dark:text-white tracking-tight">Create an Account</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Fill in your details to get started</p>
              </div>

              {/* Error / Success Feedback */}
              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-2.5 text-xs text-red-700">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start space-x-2.5 text-xs text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>Account created successfully! Redirecting...</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                
                {/* Full Name & Email Address Row */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="text"
                        required
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="e.g. Aminu Garba"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition shadow-inner"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type="email"
                        required
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="e.g. aminu.garba@fud.edu.ng"
                        className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition shadow-inner"
                      />
                    </div>
                  </div>
                </div>

                {/* Matriculation Number */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Matriculation / Staff ID <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional for general users)</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="text"
                      name="matricNumber"
                      value={formData.matricNumber}
                      onChange={handleChange}
                      placeholder="e.g. FUD/2022/CSC/0104"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition shadow-inner"
                    />
                  </div>
                </div>

                {/* Password & Confirm Password Row */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="At least 8 characters"
                        className="w-full pl-9 pr-9 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Confirm Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm password"
                        className="w-full pl-9 pr-9 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition shadow-inner"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                        aria-label="Toggle confirm password visibility"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Select Your Role Grid */}
                <div className="pt-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Select Your Role
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    
                    {/* Role 1: Student */}
                    <div
                      onClick={() => setFormData({ ...formData, role: 'STUDENT' })}
                      className={`cursor-pointer p-2.5 rounded-xl border text-left relative transition ${
                        formData.role === 'STUDENT'
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {formData.role === 'STUDENT' && (
                        <div className="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-blue-600 flex items-center justify-center text-white">
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                      )}
                      <User className="w-4 h-4 text-blue-600 dark:text-blue-400 mb-1" />
                      <div className="text-xs font-bold text-slate-900 dark:text-white">Student</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        View & share credentials
                      </div>
                    </div>

                    {/* Role 2: Institution */}
                    <div
                      onClick={() => setFormData({ ...formData, role: 'INSTITUTION' })}
                      className={`cursor-pointer p-2.5 rounded-xl border text-left relative transition ${
                        formData.role === 'INSTITUTION'
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {formData.role === 'INSTITUTION' && (
                        <div className="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-blue-600 flex items-center justify-center text-white">
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                      )}
                      <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 mb-1" />
                      <div className="text-xs font-bold text-slate-900 dark:text-white">Institution</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        Manage university portal
                      </div>
                    </div>

                    {/* Role 3: Issuer */}
                    <div
                      onClick={() => setFormData({ ...formData, role: 'ISSUER' })}
                      className={`cursor-pointer p-2.5 rounded-xl border text-left relative transition ${
                        formData.role === 'ISSUER'
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {formData.role === 'ISSUER' && (
                        <div className="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-blue-600 flex items-center justify-center text-white">
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                      )}
                      <Shield className="w-4 h-4 text-teal-600 dark:text-teal-400 mb-1" />
                      <div className="text-xs font-bold text-slate-900 dark:text-white">Issuer</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        Issue diploma batches
                      </div>
                    </div>

                    {/* Role 4: Verifier */}
                    <div
                      onClick={() => setFormData({ ...formData, role: 'VERIFIER' })}
                      className={`cursor-pointer p-2.5 rounded-xl border text-left relative transition ${
                        formData.role === 'VERIFIER'
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-500 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {formData.role === 'VERIFIER' && (
                        <div className="absolute top-2 right-2 w-3.5 h-3.5 rounded-full bg-blue-600 flex items-center justify-center text-white">
                          <CheckCircle2 className="w-3 h-3" />
                        </div>
                      )}
                      <Network className="w-4 h-4 text-amber-600 dark:text-amber-400 mb-1" />
                      <div className="text-xs font-bold text-slate-900 dark:text-white">Verifier</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">
                        Employer / Embassy
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-4 rounded-xl font-bold text-xs text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.98] shadow-sm hover:shadow transition flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    <User className="w-4 h-4" />
                    <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </button>
                </div>

                {/* OR Divider */}
                <div className="flex items-center space-x-3 py-0.5">
                  <div className="flex-1 h-[1px] bg-slate-200 dark:bg-slate-800" />
                  <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">OR</span>
                  <div className="flex-1 h-[1px] bg-slate-200 dark:bg-slate-800" />
                </div>

                {/* Sign up with Google */}
                <button
                  type="button"
                  onClick={() => setIsGoogleModalOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-[0.98] transition flex items-center justify-center space-x-2.5 shadow-sm"
                >
                  <GoogleIcon size={18} />
                  <span>Sign up with Google</span>
                </button>

                {/* Already have an account */}
                <div className="pt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  Already have an account?{' '}
                  <Link href="/login" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline">
                    Sign In
                  </Link>
                </div>
              </form>
            </div>
          </div>

        </div>
      </main>

      {/* Google SSO Modal */}
      <GoogleSsoModal
        isOpen={isGoogleModalOpen}
        onClose={() => setIsGoogleModalOpen(false)}
        title="Sign up with Google to continue to VeriCred"
      />

      <PublicFooter />
    </div>
  );
}
