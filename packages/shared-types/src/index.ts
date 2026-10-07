/**
 * VeriCred: Shared Types & Cryptographic Data Contracts
 */

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  INSTITUTION_ADMIN = 'INSTITUTION_ADMIN',
  ISSUER = 'ISSUER',
  STUDENT = 'STUDENT',
}

export enum CredentialStatus {
  DRAFT = 'DRAFT',
  ANCHORING_PENDING = 'ANCHORING_PENDING',
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  REVOKED = 'REVOKED',
  FAILED_ANCHORING = 'FAILED_ANCHORING',
}

/**
 * On-chain status corresponding directly to Solidity VeriCredRegistry.Status enum:
 * NONE = 0, ACTIVE = 1, SUSPENDED = 2, REVOKED = 3
 */
export enum OnChainStatus {
  NONE = 0,
  ACTIVE = 1,
  SUSPENDED = 2,
  REVOKED = 3,
}

export enum AuditAction {
  USER_CREATED = 'USER_CREATED',
  USER_UPDATED = 'USER_UPDATED',
  INSTITUTION_CREATED = 'INSTITUTION_CREATED',
  ISSUER_ASSIGNED = 'ISSUER_ASSIGNED',
  ISSUER_REVOKED = 'ISSUER_REVOKED',
  CREDENTIAL_DRAFTED = 'CREDENTIAL_DRAFTED',
  CREDENTIAL_CREATED = 'CREDENTIAL_CREATED',
  CREDENTIAL_UPDATED = 'CREDENTIAL_UPDATED',
  CREDENTIAL_ACCESSED = 'CREDENTIAL_ACCESSED',
  CREDENTIAL_ANCHORING_SUBMITTED = 'CREDENTIAL_ANCHORING_SUBMITTED',
  CREDENTIAL_ANCHORED_ACTIVE = 'CREDENTIAL_ANCHORED_ACTIVE',
  CREDENTIAL_SUSPENDED = 'CREDENTIAL_SUSPENDED',
  CREDENTIAL_REACTIVATED = 'CREDENTIAL_REACTIVATED',
  CREDENTIAL_REVOKED = 'CREDENTIAL_REVOKED',
  CREDENTIAL_VERIFIED_SUCCESS = 'CREDENTIAL_VERIFIED_SUCCESS',
  CREDENTIAL_VERIFIED_FAILURE = 'CREDENTIAL_VERIFIED_FAILURE',
  AUTH_LOGIN_SUCCESS = 'AUTH_LOGIN_SUCCESS',
  AUTH_LOGIN_FAILED = 'AUTH_LOGIN_FAILED',
  AUTH_LOGOUT = 'AUTH_LOGOUT',
  AUTH_REFRESH_SUCCESS = 'AUTH_REFRESH_SUCCESS',
  AUTH_REFRESH_REUSE_DETECTED = 'AUTH_REFRESH_REUSE_DETECTED',
  AUTH_UNAUTHORIZED_ACCESS_ATTEMPT = 'AUTH_UNAUTHORIZED_ACCESS_ATTEMPT',
}

/**
 * The strict canonical credential payload.
 * Deterministically serialized via RFC 8785 JSON Canonicalization Scheme (JCS)
 * before taking the SHA-256 fingerprint.
 */
export interface CanonicalCredentialPayload {
  credentialId: string;              // Unique identifier (UUIDv4)
  credentialNumber: string;          // Human-readable cert no: "VC-2026-FUTA-00192"
  institutionCode: string;           // Normalized uppercase, e.g., "FUTA"
  institutionIssuerAddress: string;  // Normalized lowercase 0x address
  recipientName: string;             // Trimmed, normalized recipient name
  recipientMatric: string;           // Trimmed, uppercase matriculation number
  degreeTitle: string;               // e.g. "Bachelor of Science in Computer Science"
  degreeClass: string;               // e.g. "First Class Honours"
  graduationDate: string;            // ISO 8601 UTC date: "YYYY-MM-DD"
  major: string;                     // e.g. "Computer Science"
}

/**
 * Full off-chain Credential Representation (stored in PostgreSQL).
 */
export interface CredentialRecord {
  id: string;
  credentialNumber: string;
  title: string;
  recipientName: string;
  recipientMatric: string;
  recipientEmail: string;
  graduationDate: string;
  degreeClass: string;
  major: string;
  gpa?: number;
  metadata?: Record<string, any>;
  canonicalHash: string;             // 0x + 64 hex chars (32 bytes SHA-256)
  status: CredentialStatus;
  txHash?: string;
  blockNumber?: string;
  chainId?: number;
  contractAddress?: string;
  anchoredAt?: string;
  statusReason?: string;
  statusUpdatedAt?: string;
  institutionId: string;
  issuerId: string;
  studentId?: string;
  createdAt: string;
  updatedAt: string;
}

export type VerificationStatusVerdict =
  | 'VERIFIED'
  | 'INVALID'
  | 'SUSPENDED'
  | 'REVOKED'
  | 'NOT_FOUND'
  | 'BLOCKCHAIN_UNAVAILABLE'
  | 'INTEGRITY_MISMATCH';

/**
 * The 4-Point Independent Verification Verdict.
 */
export interface VerificationVerdict {
  isAuthentic: boolean;
  verdict: VerificationStatusVerdict;
  credentialSummary?: {
    id: string;
    credentialNumber: string;
    title: string;
    recipientName: string;
    recipientMatric: string;
    graduationDate: string;
    degreeClass: string;
    major: string;
    institutionName: string;
    institutionCode: string;
  };
  checks: {
    // Point 1: Credential Existence
    existence: {
      passed: boolean;
      foundInDatabase: boolean;
      institutionActive: boolean;
      details: string;
    };
    // Point 2: Credential Data Integrity (RFC 8785 + SHA-256)
    dataIntegrity: {
      passed: boolean;
      computedHash: string;
      storedHash: string;
      hashesMatch: boolean;
      details: string;
    };
    // Point 3: Blockchain Proof & Matching Credential Hash
    blockchainProof: {
      passed: boolean;
      fingerprintFoundOnChain: boolean;
      onChainIssuer: string;
      expectedIssuer: string;
      issuerMatches: boolean;
      contractAddress: string;
      chainId: number;
      txHash?: string;
      blockNumber?: string;
      anchoredTimestamp?: string;
      details: string;
    };
    // Point 4: Current Credential Lifecycle Status
    lifecycleStatus: {
      passed: boolean;
      status: 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'UNKNOWN';
      statusReason?: string;
      statusUpdatedAt?: string;
      details: string;
    };
  };
  verifiedAt: string;
}
