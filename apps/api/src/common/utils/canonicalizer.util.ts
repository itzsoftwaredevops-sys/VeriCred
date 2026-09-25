import * as crypto from 'crypto';
import { CanonicalCredentialPayload } from '@vericred/shared-types';

// Handle CommonJS export for canonicalize safely in both CJS and ESM environments
const canonicalizeLib = require('canonicalize');
const canonicalize: (input: any) => string | undefined =
  typeof canonicalizeLib === 'function' ? canonicalizeLib : canonicalizeLib.default;

export interface HashingResult {
  canonicalJson: string;
  fingerprint: string; // 0x + 64 hex chars (32 bytes SHA-256)
}

/**
 * Normalizes and strips leading/trailing whitespace from string fields.
 */
export function normalizeCanonicalPayload(
  raw: CanonicalCredentialPayload,
): CanonicalCredentialPayload {
  return {
    credentialId: raw.credentialId.trim(),
    credentialNumber: raw.credentialNumber.trim(),
    institutionCode: raw.institutionCode.trim().toUpperCase(),
    institutionIssuerAddress: raw.institutionIssuerAddress.trim().toLowerCase(),
    recipientName: raw.recipientName.trim(),
    recipientMatric: raw.recipientMatric.trim().toUpperCase(),
    degreeTitle: raw.degreeTitle.trim(),
    degreeClass: raw.degreeClass.trim(),
    graduationDate: raw.graduationDate.trim(),
    major: raw.major.trim(),
  };
}

/**
 * Generates an RFC 8785 canonical JSON string and computes its 32-byte SHA-256 hash.
 */
export function computeCredentialFingerprint(
  payload: CanonicalCredentialPayload,
): HashingResult {
  const normalized = normalizeCanonicalPayload(payload);

  const canonicalJson = canonicalize(normalized);
  if (!canonicalJson) {
    throw new Error('Failed to serialize payload to RFC 8785 canonical JSON');
  }

  const hashHex = crypto
    .createHash('sha256')
    .update(canonicalJson, 'utf8')
    .digest('hex');

  return {
    canonicalJson,
    fingerprint: `0x${hashHex}`,
  };
}
