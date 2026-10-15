import React from 'react';
import CredentialDetailClient from '../../../components/credential-detail-client';

export function generateStaticParams() {
  return [
    { id: 'demo' },
  ];
}

export default function CredentialDetailPage() {
  return <CredentialDetailClient />;
}
