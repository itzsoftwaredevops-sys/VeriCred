'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PublicHeader } from '../../components/public-header';
import { VeriCredLogo } from '../../components/vericred-logo';
import { Credential3DPedestal } from '../../components/cyber-3d-illustrations';
import { ParallaxCard } from '../../components/parallax-card';
import { GoogleSsoModal } from '../../components/google-sso-modal';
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
          institutionCode: 'FUTA',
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
          institutionId: 'inst-futa',
          institution: {
            id: 'inst-futa',
            name: 'Federal University of Technology, Akure',
            code: 'FUTA',
            issuerAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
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
    <div className="min-h-screen flex flex-col bg-black text-slate-100 cyber-bg-radial">
      <PublicHeader />

      <main className="flex-1 container mx-auto px-4 lg:px-8 py-10 lg:py-16 flex items-center justify-center">
        <div className="w-full max-w-7xl grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* LEFT COLUMN: HERO INFORMATION & 3D GRAPHIC */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-8 pr-0 lg:pr-6">
            <div>
              {/* Badge */}
              <div className="inline-flex items-center space-x-2 text-xs font-bold tracking-widest text-cyan-400 uppercase mb-4">
                <span>JOIN VERICRED</span>
                <span className="w-8 h-[2px] bg-cyan-400" />
              </div>

              {/* Hero Title */}
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
                Create Your Account and Be Part of a{' '}
                <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-fuchsia-400 bg-clip-text text-transparent">
                  Trusted Credential
                </span>{' '}
                <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
                  Network
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl">
                Get started with VeriCred and experience a secure, transparent, and decentralized way to issue, manage and verify academic credentials using blockchain technology.
              </p>
            </div>

            {/* 4 Feature Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {/* Card 1 */}
              <div className="p-3.5 rounded-2xl bg-[#090f2d]/80 border border-slate-800/80 hover:border-cyan-500/40 transition">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-2.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-white mb-0.5">Secure</div>
                <div className="text-[11px] text-slate-400 leading-tight">
                  Blockchain-powered protection
                </div>
              </div>

              {/* Card 2 */}
              <div className="p-3.5 rounded-2xl bg-[#090f2d]/80 border border-slate-800/80 hover:border-blue-500/40 transition">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-2.5">
                  <Zap className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-white mb-0.5">Transparent</div>
                <div className="text-[11px] text-slate-400 leading-tight">
                  Verifiable at any time
                </div>
              </div>

              {/* Card 3 */}
              <div className="p-3.5 rounded-2xl bg-[#090f2d]/80 border border-slate-800/80 hover:border-purple-500/40 transition">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2.5">
                  <Share2 className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-white mb-0.5">Decentralized</div>
                <div className="text-[11px] text-slate-400 leading-tight">
                  No single point of control
                </div>
              </div>

              {/* Card 4 */}
              <div className="p-3.5 rounded-2xl bg-[#090f2d]/80 border border-slate-800/80 hover:border-pink-500/40 transition">
                <div className="w-9 h-9 rounded-xl bg-pink-500/10 border border-pink-500/30 flex items-center justify-center text-pink-400 mb-2.5">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-white mb-0.5">Future-Ready</div>
                <div className="text-[11px] text-slate-400 leading-tight">
                  Built for the next generation
                </div>
              </div>
            </div>

            {/* Glowing 3D Pedestal & Cubes Illustration */}
            <div className="pt-2">
              <Credential3DPedestal />
            </div>

            {/* Bottom Indicator */}
            <div className="pt-2 text-xs font-medium text-slate-400 flex items-center space-x-2">
              <span>Secure</span>
              <span>•</span>
              <span>Transparent</span>
              <span>•</span>
              <span>Decentralized</span>
              <span>•</span>
              <span>Global</span>
            </div>
          </div>

          {/* RIGHT COLUMN: REGISTRATION FORM CARD */}
          <div className="lg:col-span-6 flex justify-center">
            <ParallaxCard maxTilt={8} scale={1.01} glareColor="rgba(56, 189, 248, 0.25)" className="w-full max-w-xl">
              <div className="w-full rounded-3xl bg-[#090e29]/90 backdrop-blur-2xl border border-slate-800/90 shadow-2xl shadow-blue-950/40 p-6 sm:p-9 relative">
              
              {/* Card Logo Center */}
              <div className="flex justify-center mb-6">
                <VeriCredLogo size="lg" />
              </div>

              {/* Form Heading */}
              <div className="text-left mb-6">
                <h2 className="text-2xl font-bold text-white tracking-tight">Create an Account</h2>
                <p className="text-xs text-slate-400 mt-1">Fill in your details to get started</p>
              </div>

              {/* Error / Success Feedback */}
              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start space-x-2.5 text-xs text-red-400">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start space-x-2.5 text-xs text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>Account created successfully! Redirecting...</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Full Name & Email Address Row */}
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        type="text"
                        required
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="Full Name"
                        className="w-full pl-10 pr-3 py-3 bg-[#0c133a]/80 border border-slate-700/70 focus:border-cyan-400/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        type="email"
                        required
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Email Address"
                        className="w-full pl-10 pr-3 py-3 bg-[#0c133a]/80 border border-slate-700/70 focus:border-cyan-400/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Matriculation Number */}
                <div>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="text"
                      name="matricNumber"
                      value={formData.matricNumber}
                      onChange={handleChange}
                      placeholder="Matriculation Number"
                      className="w-full pl-10 pr-3 py-3 bg-[#0c133a]/80 border border-slate-700/70 focus:border-cyan-400/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition"
                    />
                  </div>
                </div>

                {/* Password with Eye Toggle */}
                <div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Password"
                      className="w-full pl-10 pr-10 py-3 bg-[#0c133a]/80 border border-slate-700/70 focus:border-cyan-400/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password with Eye Toggle */}
                <div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm Password"
                      className="w-full pl-10 pr-10 py-3 bg-[#0c133a]/80 border border-slate-700/70 focus:border-cyan-400/80 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-white"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Select Your Role Grid (4 Cards) */}
                <div className="pt-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-2">
                    Select Your Role
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    
                    {/* Role 1: Student */}
                    <div
                      onClick={() => setFormData({ ...formData, role: 'STUDENT' })}
                      className={`cursor-pointer p-3 rounded-xl border text-left relative transition ${
                        formData.role === 'STUDENT'
                          ? 'bg-[#0f1d4f] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                          : 'bg-[#0b1233]/70 border-slate-700/60 hover:border-slate-600'
                      }`}
                    >
                      {formData.role === 'STUDENT' && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-cyan-400 flex items-center justify-center text-[#05081b]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <User className="w-4 h-4 text-cyan-400 mb-1.5" />
                      <div className="text-xs font-bold text-white">Student</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        Verify and manage your credentials
                      </div>
                    </div>

                    {/* Role 2: Institution */}
                    <div
                      onClick={() => setFormData({ ...formData, role: 'INSTITUTION' })}
                      className={`cursor-pointer p-3 rounded-xl border text-left relative transition ${
                        formData.role === 'INSTITUTION'
                          ? 'bg-[#0f1d4f] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                          : 'bg-[#0b1233]/70 border-slate-700/60 hover:border-slate-600'
                      }`}
                    >
                      {formData.role === 'INSTITUTION' && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-cyan-400 flex items-center justify-center text-[#05081b]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <Building2 className="w-4 h-4 text-blue-400 mb-1.5" />
                      <div className="text-xs font-bold text-white">Institution</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        Issue and manage credentials
                      </div>
                    </div>

                    {/* Role 3: Issuer */}
                    <div
                      onClick={() => setFormData({ ...formData, role: 'ISSUER' })}
                      className={`cursor-pointer p-3 rounded-xl border text-left relative transition ${
                        formData.role === 'ISSUER'
                          ? 'bg-[#0f1d4f] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                          : 'bg-[#0b1233]/70 border-slate-700/60 hover:border-slate-600'
                      }`}
                    >
                      {formData.role === 'ISSUER' && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-cyan-400 flex items-center justify-center text-[#05081b]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <Shield className="w-4 h-4 text-purple-400 mb-1.5" />
                      <div className="text-xs font-bold text-white">Issuer</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        Verify and validate credentials
                      </div>
                    </div>

                    {/* Role 4: Verifier */}
                    <div
                      onClick={() => setFormData({ ...formData, role: 'VERIFIER' })}
                      className={`cursor-pointer p-3 rounded-xl border text-left relative transition ${
                        formData.role === 'VERIFIER'
                          ? 'bg-[#0f1d4f] border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.25)]'
                          : 'bg-[#0b1233]/70 border-slate-700/60 hover:border-slate-600'
                      }`}
                    >
                      {formData.role === 'VERIFIER' && (
                        <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-cyan-400 flex items-center justify-center text-[#05081b]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <Network className="w-4 h-4 text-pink-400 mb-1.5" />
                      <div className="text-xs font-bold text-white">Verifier</div>
                      <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
                        Check credential authenticity
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Gradient Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-fuchsia-600 hover:opacity-95 shadow-lg shadow-blue-500/25 transition flex items-center justify-center space-x-2 disabled:opacity-50"
                  >
                    <User className="w-4 h-4" />
                    <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </button>
                </div>

                {/* OR Divider */}
                <div className="flex items-center space-x-3 py-1">
                  <div className="flex-1 h-[1px] bg-slate-800" />
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">OR</span>
                  <div className="flex-1 h-[1px] bg-slate-800" />
                </div>

                {/* Sign up with Google */}
                <button
                  type="button"
                  onClick={() => setIsGoogleModalOpen(true)}
                  className="w-full py-3 px-4 rounded-xl font-semibold text-xs text-slate-200 bg-[#0c133a]/80 border border-slate-700/80 hover:bg-[#121c54] transition flex items-center justify-center space-x-2"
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
                  <span>Sign up with Google</span>
                </button>

                {/* Already have an account */}
                <div className="pt-2 text-center text-xs text-slate-400">
                  Already have an account?{' '}
                  <Link href="/login" className="text-cyan-400 font-semibold hover:underline">
                    Sign In
                  </Link>
                </div>
              </form>
            </div>
            </ParallaxCard>
          </div>

        </div>
      </main>

      {/* Google SSO Modal */}
      <GoogleSsoModal
        isOpen={isGoogleModalOpen}
        onClose={() => setIsGoogleModalOpen(false)}
        title="Sign up with Google to continue to VeriCred"
      />
    </div>
  );
}
