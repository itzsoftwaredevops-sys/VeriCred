import React from 'react';
import VerifyDetailClient from '../../../components/verify-detail-client';

export function generateStaticParams() {
  return [
    { id: 'VC-2026-FUTA-001042' },
  ];
}

export default function VerifyDetailPage() {
  return <VerifyDetailClient />;
}
