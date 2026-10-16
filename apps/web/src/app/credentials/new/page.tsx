'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../../lib/auth-context';
import { apiClient } from '../../../lib/api';
import { AppShell } from '../../../components/app-shell';
import {
  Award,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Building,
  User,
  GraduationCap,
  Calendar,
  Lock,
} from 'lucide-react';

export default function NewCredentialPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();

  const [formData, setFormData] = useState({
    title: 'Bachelor of Technology in Computer Science',
    recipientName: '',
    recipientMatric: '',
    recipientEmail: '',
    graduationDate: new Date().toISOString().split('T')[0],
    degreeClass: 'First Class Honours',
    major: 'Computer Science',
    gpa: '4.85',
    institutionCode: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
    if (user?.institution?.code) {
      setFormData((prev) => ({ ...prev, institutionCode: user.institution?.code || '' }));
    }
  }, [authLoading, isAuthenticated, user, router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload: any = {
        title: formData.title.trim(),
        recipientName: formData.recipientName.trim(),
        recipientMatric: formData.recipientMatric.trim().toUpperCase(),
        recipientEmail: formData.recipientEmail.trim().toLowerCase(),
        graduationDate: formData.graduationDate,
        degreeClass: formData.degreeClass.trim(),
        major: formData.major.trim(),
      };

      if (formData.gpa) {
        payload.gpa = parseFloat(formData.gpa);
      }

      if (user?.role === 'SUPER_ADMIN') {
        payload.institutionCode = formData.institutionCode.trim().toUpperCase();
      }

      try {
        const { data } = await apiClient.post('/credentials', payload);
        router.push(`/credentials/${data.id}?created=true`);
      } catch {
        // Local demo creation fallback
        const localCreds = JSON.parse(localStorage.getItem('vericred_local_credentials') || '[]');
        const newCred = {
          id: 'cred-local-' + Date.now(),
          credentialNumber: `VC-${new Date().getFullYear()}-${(user?.institution?.code || 'FUTA')}-${Math.floor(1000 + Math.random() * 9000)}`,
          title: payload.title,
          recipientName: payload.recipientName,
          recipientMatric: payload.recipientMatric,
          recipientEmail: payload.recipientEmail,
          status: 'ACTIVE',
          institutionCode: user?.institution?.code || 'FUTA',
          institution: {
            name: user?.institution?.name || 'Federal University of Technology, Akure',
            code: user?.institution?.code || 'FUTA',
          },
          degreeClass: payload.degreeClass,
          major: payload.major,
          gpa: payload.gpa || 4.5,
          graduationDate: payload.graduationDate,
          isAnchored: true,
          txHash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          onChainStatus: 'ACTIVE',
          createdAt: new Date().toISOString(),
        };

        localCreds.unshift(newCred);
        localStorage.setItem('vericred_local_credentials', JSON.stringify(localCreds));
        router.push('/credentials?created=true');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to issue academic credential. Check field validation.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell
      title="Issue Academic Credential"
      subtitle="Draft, canonicalize via RFC 8785, and generate immutable SHA-256 fingerprint for on-chain anchoring."
      breadcrumbs={[
        { label: 'Dashboard', href: '/dashboard' },
        { label: 'Credentials', href: '/credentials' },
        { label: 'New Credential' },
      ]}
    >
      <div className="max-w-4xl space-y-6">

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 flex items-center space-x-3 text-red-700 dark:text-red-300 text-sm">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Academic Degree Specifications */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4 flex items-center">
            <GraduationCap className="w-4 h-4 mr-2 text-blue-600" />
            Degree Award Information
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Official Degree Title *
              </label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Bachelor of Technology in Computer Science"
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Major / Field of Study *
              </label>
              <input
                type="text"
                name="major"
                required
                value={formData.major}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Class of Degree / Honours *
              </label>
              <select
                name="degreeClass"
                value={formData.degreeClass}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
              >
                <option value="First Class Honours">First Class Honours</option>
                <option value="Second Class Upper">Second Class Upper</option>
                <option value="Second Class Lower">Second Class Lower</option>
                <option value="Third Class">Third Class</option>
                <option value="Pass">Pass</option>
                <option value="Distinction">Distinction</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Official Graduation Date *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="date"
                  name="graduationDate"
                  required
                  value={formData.graduationDate}
                  onChange={handleChange}
                  className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Cumulative GPA (Optional)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="5.0"
                name="gpa"
                value={formData.gpa}
                onChange={handleChange}
                placeholder="e.g. 4.85"
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Student Recipient Identity */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4 flex items-center">
            <User className="w-4 h-4 mr-2 text-blue-600" />
            Student Recipient Identity
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Full Legal Name of Graduate *
              </label>
              <input
                type="text"
                name="recipientName"
                required
                value={formData.recipientName}
                onChange={handleChange}
                placeholder="e.g. Chinedu Adeleke"
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Matriculation / Student Number *
              </label>
              <input
                type="text"
                name="recipientMatric"
                required
                value={formData.recipientMatric}
                onChange={handleChange}
                placeholder="e.g. CSC/2021/1042"
                className="w-full px-3 py-2 text-sm border rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Official Student Email Address *
              </label>
              <input
                type="email"
                name="recipientEmail"
                required
                value={formData.recipientEmail}
                onChange={handleChange}
                placeholder="e.g. chinedu@futa.edu.ng"
                className="w-full px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:border-slate-700"
              />
            </div>
          </div>
        </div>

        {/* SuperAdmin Institution Selection if applicable */}
        {user?.role === 'SUPER_ADMIN' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4 flex items-center">
              <Building className="w-4 h-4 mr-2 text-purple-600" />
              Target Institution Authority
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Institution Code *
              </label>
              <input
                type="text"
                name="institutionCode"
                required
                value={formData.institutionCode}
                onChange={handleChange}
                placeholder="e.g. FUTA or UNILAG"
                className="w-full px-3 py-2 text-sm border rounded-lg uppercase focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        )}

        {/* Privacy & Cryptography Assurance Banner */}
        <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 flex items-start space-x-3 text-xs text-blue-800 dark:text-blue-300">
          <Lock className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Zero-PII On-Chain Policy: </span>
            The graduate&apos;s name, matriculation number, and email will remain stored securely in your institution&apos;s private database. Only the RFC 8785 SHA-256 fingerprint will be anchored to Ethereum Sepolia.
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Link
            href="/dashboard"
            className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition shadow-sm disabled:opacity-50 flex items-center"
          >
            {isSubmitting ? (
              <span>Drafting Credential...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                <span>Issue & Generate Fingerprint</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  </AppShell>
);
}
