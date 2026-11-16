'use client';

import React from 'react';
import { ShieldCheck, ShieldAlert, Shield, CheckCircle, Clock, XCircle, AlertOctagon } from 'lucide-react';
import { IssuerTrustTier, VerificationReviewStatus } from '@vericred/shared-types';

interface TrustTierBadgeProps {
  tier?: IssuerTrustTier | string;
  status?: VerificationReviewStatus | string;
  showExplanation?: boolean;
  className?: string;
}

export function TrustTierBadge({
  tier = IssuerTrustTier.TIER_0_REGISTERED,
  status = VerificationReviewStatus.NOT_SUBMITTED,
  showExplanation = false,
  className = '',
}: TrustTierBadgeProps) {
  const getTierConfig = () => {
    switch (tier) {
      case IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED:
        return {
          label: 'Organization Verified',
          badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
          icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />,
          description:
            'Organization legal registration (e.g. CAC / State Registrar), corporate identity, and operating status independently vetted.',
        };
      case IssuerTrustTier.TIER_1_IDENTITY_VERIFIED:
        return {
          label: 'Identity Verified',
          badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
          icon: <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />,
          description:
            'Legal individual or business representative identity confirmed through government-issued identification.',
        };
      case IssuerTrustTier.TIER_0_REGISTERED:
      default:
        return {
          label: 'Registered Issuer (Tier 0)',
          badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
          icon: <Shield className="w-3.5 h-3.5 text-amber-400" />,
          description:
            'Self-registered issuer. Account active, but independent identity documents have not been evaluated.',
        };
    }
  };

  const getStatusBadge = () => {
    switch (status) {
      case VerificationReviewStatus.PENDING_REVIEW:
        return {
          label: 'Review Pending',
          badgeClass: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
          icon: <Clock className="w-3 h-3 text-yellow-400" />,
        };
      case VerificationReviewStatus.REJECTED:
        return {
          label: 'Submission Rejected',
          badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
          icon: <XCircle className="w-3 h-3 text-rose-400" />,
        };
      case VerificationReviewStatus.SUSPENDED:
        return {
          label: 'Trust Suspended',
          badgeClass: 'bg-red-500/10 text-red-400 border-red-500/30',
          icon: <AlertOctagon className="w-3 h-3 text-red-400" />,
        };
      default:
        return null;
    }
  };

  const config = getTierConfig();
  const statusConfig = getStatusBadge();

  return (
    <div className={`inline-flex flex-col gap-1 ${className}`}>
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.badgeClass}`}
          title={config.description}
        >
          {config.icon}
          {config.label}
        </span>

        {statusConfig && (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${statusConfig.badgeClass}`}
          >
            {statusConfig.icon}
            {statusConfig.label}
          </span>
        )}
      </div>

      {showExplanation && (
        <p className="text-xs text-slate-400 mt-1 max-w-md leading-relaxed">
          {config.description}{' '}
          <span className="text-slate-500">
            Trust tiers reflect verified legal provenance, evaluated independently of cryptographic hash proofs.
          </span>
        </p>
      )}
    </div>
  );
}
