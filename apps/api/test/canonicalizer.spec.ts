import { computeCredentialFingerprint, normalizeCanonicalPayload } from '../src/common/utils/canonicalizer.util';
import { CanonicalCredentialPayload } from '@vericred/shared-types';

describe('Deterministic Canonicalization & Hashing (RFC 8785 + SHA-256)', () => {
  const basePayload: CanonicalCredentialPayload = {
    credentialId: '550e8400-e29b-41d4-a716-446655440000',
    credentialNumber: 'VC-2026-FUTA-00192',
    institutionCode: 'FUTA',
    institutionIssuerAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
    recipientName: 'Chinedu Adeleke',
    recipientMatric: 'CSC/2021/1042',
    degreeTitle: 'Bachelor of Technology in Computer Science',
    degreeClass: 'First Class Honours',
    graduationDate: '2026-07-15',
    major: 'Computer Science',
  };

  it('should generate a 32-byte (66 character) 0x-prefixed hex fingerprint', () => {
    const { fingerprint, canonicalJson } = computeCredentialFingerprint(basePayload);
    expect(fingerprint).toMatch(/^0x[a-f0-9]{64}$/);
    expect(canonicalJson).toContain('"credentialId":"550e8400-e29b-41d4-a716-446655440000"');
  });

  it('should produce identical SHA-256 hash regardless of object key insertion order', () => {
    // Reverse key order object
    const reversedPayload = {
      major: basePayload.major,
      graduationDate: basePayload.graduationDate,
      degreeClass: basePayload.degreeClass,
      degreeTitle: basePayload.degreeTitle,
      recipientMatric: basePayload.recipientMatric,
      recipientName: basePayload.recipientName,
      institutionIssuerAddress: basePayload.institutionIssuerAddress,
      institutionCode: basePayload.institutionCode,
      credentialNumber: basePayload.credentialNumber,
      credentialId: basePayload.credentialId,
    } as CanonicalCredentialPayload;

    const hash1 = computeCredentialFingerprint(basePayload);
    const hash2 = computeCredentialFingerprint(reversedPayload);

    expect(hash1.canonicalJson).toEqual(hash2.canonicalJson);
    expect(hash1.fingerprint).toEqual(hash2.fingerprint);
  });

  it('should produce different hashes if any field is tampered with', () => {
    const tamperedPayload: CanonicalCredentialPayload = {
      ...basePayload,
      degreeClass: 'Second Class Upper Honours', // Altered grade
    };

    const hashOriginal = computeCredentialFingerprint(basePayload);
    const hashTampered = computeCredentialFingerprint(tamperedPayload);

    expect(hashOriginal.fingerprint).not.toEqual(hashTampered.fingerprint);
  });
});
