'use client';

import React, { useState, useEffect } from 'react';
import { AppShell } from '../../../components/app-shell';
import { useAuth } from '../../../lib/auth-context';
import { apiClient } from '../../../lib/api';
import { TrustTierBadge } from '../../../components/trust-tier-badge';
import {
  IssuerTrustTier,
  VerificationReviewStatus,
  IssuerCategory,
} from '@vericred/shared-types';
import {
  Building2,
  User,
  ShieldCheck,
  Upload,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
  ExternalLink,
  Save,
  Send,
} from 'lucide-react';

export default function IssuerManagementPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [submittingVerification, setSubmittingVerification] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit Profile Form State
  const [displayName, setDisplayName] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  const [website, setWebsite] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [signatureUrl, setSignatureUrl] = useState('');

  // Submit Verification Form State
  const [targetTier, setTargetTier] = useState<IssuerTrustTier>(IssuerTrustTier.TIER_1_IDENTITY_VERIFIED);
  const [documentType, setDocumentType] = useState('GOVERNMENT_ID');
  const [documentUrl, setDocumentUrl] = useState('');
  const [docRegNumber, setDocRegNumber] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/issuers/profile/me');
      const data = res.data;
      setProfile(data);
      setDisplayName(data.displayName || '');
      setDescription(data.description || '');
      setContactEmail(data.contactEmail || '');
      setContactPhone(data.contactPhone || '');
      setCountry(data.country || 'Nigeria');
      setState(data.state || '');
      setCity(data.city || '');
      setWebsite(data.website || '');
      setLogoUrl(data.logoUrl || '');
      setSignatureUrl(data.signatureUrl || '');

      // Set default target tier based on category and current tier
      if (data.category === IssuerCategory.ORGANISATION) {
        setTargetTier(IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED);
        setDocumentType('CAC_REGISTRATION');
      } else {
        setTargetTier(IssuerTrustTier.TIER_1_IDENTITY_VERIFIED);
        setDocumentType('GOVERNMENT_ID');
      }
    } catch {
      // In development or if not yet created, create fallback placeholder profile
      const fallback = {
        id: 'placeholder',
        displayName: `${user?.firstName || 'Lead'} ${user?.lastName || 'Educator'}`.trim(),
        category: IssuerCategory.INDIVIDUAL,
        trustTier: IssuerTrustTier.TIER_0_REGISTERED,
        verificationStatus: VerificationReviewStatus.NOT_SUBMITTED,
        contactEmail: user?.email || '',
        country: 'Nigeria',
        verificationHistory: [],
      };
      setProfile(fallback);
      setDisplayName(fallback.displayName);
      setContactEmail(fallback.contactEmail);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setStatusMessage(null);
    try {
      if (profile?.id && profile.id !== 'placeholder') {
        const res = await apiClient.put('/issuers/profile/me', {
          displayName,
          description,
          contactEmail,
          contactPhone,
          country,
          state,
          city,
          website,
          logoUrl,
          signatureUrl,
        });
        setProfile((prev: any) => ({ ...prev, ...res.data }));
      } else {
        const res = await apiClient.post('/issuers/profile', {
          category: IssuerCategory.INDIVIDUAL,
          displayName,
          description,
          contactEmail,
          contactPhone,
          country,
          state,
          city,
          website,
          logoUrl,
          signatureUrl,
        });
        setProfile(res.data);
      }
      setStatusMessage({ type: 'success', text: 'Issuer profile saved successfully.' });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to update profile. Please try again.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentUrl) {
      setStatusMessage({ type: 'error', text: 'Document URL is required.' });
      return;
    }
    setSubmittingVerification(true);
    setStatusMessage(null);
    try {
      await apiClient.post('/issuers/verification/submit', {
        submittedTier: targetTier,
        documentType,
        documentUrl,
        documentMetadata: docRegNumber ? { registrationNumber: docRegNumber } : undefined,
        notes: verificationNotes,
      });
      setStatusMessage({
        type: 'success',
        text: 'Verification documents submitted successfully! Our compliance team will review your credentials.',
      });
      fetchProfile();
      setDocumentUrl('');
      setVerificationNotes('');
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err?.response?.data?.message || 'Failed to submit verification. Please try again.',
      });
    } finally {
      setSubmittingVerification(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white tracking-tight">Issuer Profile & Trust Verification</h1>
              {profile?.category === IssuerCategory.ORGANISATION ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/30">
                  <Building2 className="w-3.5 h-3.5" /> Organisation
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/30">
                  <User className="w-3.5 h-3.5" /> Individual Educator
                </span>
              )}
            </div>
            <p className="text-slate-400 text-sm mt-1">
              Configure your institutional identity, brand assets, and elevate your trust tier for commercial issuance.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <TrustTierBadge
              tier={profile?.trustTier}
              status={profile?.verificationStatus}
              showExplanation={false}
            />
          </div>
        </div>

        {statusMessage && (
          <div
            className={`p-4 rounded-xl border flex items-center gap-3 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <p className="text-sm font-medium">{statusMessage.text}</p>
          </div>
        )}

        {/* Tier Progression Stepper */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-6">
            Trust Tier Progression
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tier 0 */}
            <div
              className={`p-4 rounded-xl border transition-all ${
                profile?.trustTier === IssuerTrustTier.TIER_0_REGISTERED
                  ? 'border-amber-500/50 bg-amber-500/5'
                  : 'border-slate-800 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-amber-400">TIER 0</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <h3 className="font-semibold text-white text-base">Registered Account</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Self-declared profile for testing and draft issuance. Not independently verified on public verification pages.
              </p>
            </div>

            {/* Tier 1 */}
            <div
              className={`p-4 rounded-xl border transition-all ${
                profile?.trustTier === IssuerTrustTier.TIER_1_IDENTITY_VERIFIED
                  ? 'border-cyan-500/50 bg-cyan-500/5'
                  : 'border-slate-800 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-cyan-400">TIER 1</span>
                {profile?.trustTier === IssuerTrustTier.TIER_1_IDENTITY_VERIFIED ||
                profile?.trustTier === IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Clock className="w-4 h-4 text-slate-500" />
                )}
              </div>
              <h3 className="font-semibold text-white text-base">Identity Verified</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Individual educator or representative ID verified via National ID, Passport, or Driver&apos;s License.
              </p>
            </div>

            {/* Tier 2 */}
            <div
              className={`p-4 rounded-xl border transition-all ${
                profile?.trustTier === IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : 'border-slate-800 bg-slate-950/40'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-emerald-400">TIER 2</span>
                {profile?.trustTier === IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Clock className="w-4 h-4 text-slate-500" />
                )}
              </div>
              <h3 className="font-semibold text-white text-base">Organization Verified</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Corporate registry (CAC / State Registrar), tax compliance, and authorized institution documents verified.
              </p>
            </div>
          </div>
        </div>

        {/* Two-Column Layout: Profile Info & Verification Submission */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Edit Issuer Profile */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyan-400" />
              Issuer Profile Information
            </h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Official Display Name *
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                  placeholder="e.g. Apex Coding Institute or Dr. Alex Adeleke"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  About / Bio
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe your organization, educational scope, or professional training specialty..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Contact Email *
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+234..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Country</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">State / Province</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="e.g. Lagos"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Ikeja"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Website URL</label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Logo URL</label>
                  <input
                    type="url"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Signature URL</label>
                  <input
                    type="url"
                    value={signatureUrl}
                    onChange={(e) => setSignatureUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 focus:outline-none transition-all disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {savingProfile ? 'Saving...' : 'Save Profile Information'}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Submit Verification Documents */}
          <div className="space-y-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Submit Verification Documents
              </h2>
              <p className="text-xs text-slate-400 mb-6 leading-relaxed">
                Provide legal documentation to elevate your issuer trust tier. Your verification status is showcased to verifiers, employers, and embassies worldwide.
              </p>

              <form onSubmit={handleSubmitVerification} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Target Trust Tier
                  </label>
                  <select
                    value={targetTier}
                    onChange={(e) => setTargetTier(e.target.value as IssuerTrustTier)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value={IssuerTrustTier.TIER_1_IDENTITY_VERIFIED}>
                      Tier 1: Identity Verified (Educator / Representative)
                    </option>
                    <option value={IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED}>
                      Tier 2: Organization Verified (CAC / Accredited Body)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Document Classification
                  </label>
                  <select
                    value={documentType}
                    onChange={(e) => setDocumentType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="CAC_REGISTRATION">Corporate Affairs Commission (CAC) Registration</option>
                    <option value="TAX_CLEARANCE">Tax Identification Number (TIN / FIRS Clearance)</option>
                    <option value="OPERATING_LICENSE">Government Operating License / Accreditation</option>
                    <option value="GOVERNMENT_ID">National ID / International Passport / Driver&apos;s License</option>
                    <option value="OTHER_LEGAL_DOC">Other Authoritative Supporting Document</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Document Public / Secure URL *
                  </label>
                  <input
                    type="url"
                    value={documentUrl}
                    onChange={(e) => setDocumentUrl(e.target.value)}
                    required
                    placeholder="https://docs.vericred.org/... or Cloud Storage URL"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Documents are stored encrypted and accessible only by compliance auditors.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Registration / Reference Number (Optional)
                  </label>
                  <input
                    type="text"
                    value={docRegNumber}
                    onChange={(e) => setDocRegNumber(e.target.value)}
                    placeholder="e.g. RC-1234567 or TIN-98765432"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Notes for Reviewer (Optional)
                  </label>
                  <textarea
                    value={verificationNotes}
                    onChange={(e) => setVerificationNotes(e.target.value)}
                    rows={2}
                    placeholder="Provide any additional context or official registry links..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submittingVerification}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm text-white bg-emerald-600 hover:bg-emerald-500 focus:outline-none transition-all disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    {submittingVerification ? 'Submitting...' : 'Submit Verification for Review'}
                  </button>
                </div>
              </form>
            </div>

            {/* Verification Submissions History */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4">
                Verification History
              </h3>
              {profile?.verificationHistory?.length > 0 ? (
                <div className="space-y-3">
                  {profile.verificationHistory.map((item: any) => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-950 border border-slate-800 rounded-xl flex items-start justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white">{item.documentType}</span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-400">{item.submittedTier}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Submitted on {new Date(item.createdAt).toLocaleDateString()}
                        </p>
                        {item.rejectionReason && (
                          <p className="text-rose-400 text-xs mt-1 bg-rose-500/10 p-2 rounded-lg border border-rose-500/20">
                            Rejection Reason: {item.rejectionReason}
                          </p>
                        )}
                      </div>
                      <div>
                        {item.status === 'APPROVED' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[11px]">
                            <CheckCircle2 className="w-3 h-3" /> Approved
                          </span>
                        ) : item.status === 'REJECTED' ? (
                          <span className="inline-flex items-center gap-1 text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded-full text-[11px]">
                            <XCircle className="w-3 h-3" /> Rejected
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-yellow-400 bg-yellow-500/10 border border-yellow-500/30 px-2 py-0.5 rounded-full text-[11px]">
                            <Clock className="w-3 h-3" /> Review Pending
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">No past verification submissions on record.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
