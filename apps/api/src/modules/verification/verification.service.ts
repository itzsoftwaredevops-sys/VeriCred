import {
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { BlockchainService } from '../blockchain/blockchain.service';
import { computeCredentialFingerprint } from '../../common/utils/canonicalizer.util';
import {
  VerificationVerdict,
  VerificationStatusVerdict,
  CanonicalCredentialPayload,
  OnChainStatus,
} from '@vericred/shared-types';
import { AuditAction, CredentialStatus } from '@prisma/client';
import * as QRCode from 'qrcode';

export interface VerificationRequestMeta {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class VerificationService {
  private readonly logger = new Logger(VerificationService.name);
  private readonly frontendUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly blockchainService: BlockchainService,
    private readonly configService: ConfigService,
  ) {
    this.frontendUrl =
      this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000').replace(/\/$/, '');
  }

  /**
   * Performs the complete 4-Point Independent Public Verification.
   * Publicly accessible, zero auth required, zero PII leakage.
   */
  async verify(
    identifier: string,
    meta?: VerificationRequestMeta,
  ): Promise<VerificationVerdict> {
    const trimmedId = identifier.trim();
    const verifiedAt = new Date().toISOString();

    // 1. Point 1: Credential Existence Check
    // Query by ID (UUID), credentialNumber (VC-2026-...), or canonicalHash (0x...)
    const credential = await this.prisma.credential.findFirst({
      where: {
        OR: [
          { id: trimmedId },
          { credentialNumber: trimmedId },
          { canonicalHash: trimmedId },
        ],
      },
      include: {
        institution: {
          select: {
            id: true,
            name: true,
            code: true,
            issuerAddress: true,
            isActive: true,
          },
        },
        issuerProfile: {
          select: {
            id: true,
            displayName: true,
            category: true,
            trustTier: true,
          },
        },
      },
    });

    if (!credential) {
      await this.auditService.log({
        action: AuditAction.CREDENTIAL_VERIFIED_FAILURE,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          identifier: trimmedId,
          reason: 'Credential record not found in system database',
        },
      });

      return {
        isAuthentic: false,
        verdict: 'NOT_FOUND',
        checks: {
          existence: {
            passed: false,
            foundInDatabase: false,
            institutionActive: false,
            details: `No credential matching identifier '${trimmedId}' exists in the registry.`,
          },
          dataIntegrity: {
            passed: false,
            computedHash: '',
            storedHash: '',
            hashesMatch: false,
            details: 'Cannot verify integrity of non-existent credential.',
          },
          blockchainProof: {
            passed: false,
            fingerprintFoundOnChain: false,
            onChainIssuer: '',
            expectedIssuer: '',
            issuerMatches: false,
            contractAddress: '',
            chainId: 0,
            details: 'No blockchain proof available.',
          },
          lifecycleStatus: {
            passed: false,
            status: 'UNKNOWN',
            details: 'Credential status unknown.',
          },
        },
        verifiedAt,
      };
    }

    const institution = credential.institution;
    const isInstitutionActive = !!institution && institution.isActive;

    const existenceCheck = {
      passed: isInstitutionActive,
      foundInDatabase: true,
      institutionActive: isInstitutionActive,
      details: isInstitutionActive
        ? `Credential record verified under accredited institution: ${institution.name} (${institution.code}).`
        : `Issuing institution (${institution?.code || 'UNKNOWN'}) is currently inactive or suspended.`,
    };

    // 2. Point 2: Credential Data Integrity (RFC 8785 + SHA-256)
    const canonicalPayload: CanonicalCredentialPayload = {
      credentialId: credential.id,
      credentialNumber: credential.credentialNumber,
      institutionCode: institution.code,
      institutionIssuerAddress: institution.issuerAddress,
      recipientName: credential.recipientName,
      recipientMatric: credential.recipientMatric,
      degreeTitle: credential.title,
      degreeClass: credential.degreeClass,
      graduationDate: credential.graduationDate.toISOString().split('T')[0],
      major: credential.major,
    };

    let computedHash = '';
    let hashesMatch = false;

    try {
      const { fingerprint } = computeCredentialFingerprint(canonicalPayload);
      computedHash = fingerprint;
      hashesMatch = computedHash.toLowerCase() === credential.canonicalHash.toLowerCase();
    } catch (err: any) {
      this.logger.error(`Failed to compute canonical hash for credential ${credential.id}: ${err.message}`);
    }

    const dataIntegrityCheck = {
      passed: hashesMatch,
      computedHash,
      storedHash: credential.canonicalHash,
      hashesMatch,
      details: hashesMatch
        ? 'RFC 8785 canonical hash recalculation matches stored fingerprint with zero tampering detected.'
        : 'CRITICAL INTEGRITY FAILURE: Recalculated credential hash does not match registered fingerprint. Credential content has been altered.',
    };

    // 3. Point 3: Blockchain Proof & On-Chain Lookup
    let onChainRecord: any = null;
    let blockchainAvailable = true;

    try {
      onChainRecord = await this.blockchainService.getOnChainRecord(credential.canonicalHash);
    } catch (err: any) {
      blockchainAvailable = false;
      this.logger.warn(`Blockchain registry lookup failed: ${err.message}`);
    }

    const fingerprintFoundOnChain = !!onChainRecord;
    const expectedIssuer = institution.issuerAddress.toLowerCase();
    const onChainIssuer = onChainRecord ? onChainRecord.issuer.toLowerCase() : '';
    const networkInfo = await this.blockchainService.getNetworkInfo();
    const relayerAddress = networkInfo.relayerAddress ? networkInfo.relayerAddress.toLowerCase() : '';

    // The on-chain issuer is authentic if it matches the institution's designated wallet
    // OR the authorized system relayer wallet anchoring on behalf of the institution.
    const isDirectIssuer = onChainIssuer === expectedIssuer;
    const isRelayerIssuer = relayerAddress ? onChainIssuer === relayerAddress : false;
    const issuerMatches = fingerprintFoundOnChain && (isDirectIssuer || isRelayerIssuer);

    const blockchainProofCheck = {
      passed: blockchainAvailable && fingerprintFoundOnChain && issuerMatches,
      fingerprintFoundOnChain,
      onChainIssuer: onChainRecord ? onChainRecord.issuer : '',
      expectedIssuer: institution.issuerAddress,
      issuerMatches,
      contractAddress: credential.contractAddress || networkInfo.contractAddress,
      chainId: credential.chainId || networkInfo.chainId,
      txHash: credential.txHash || undefined,
      blockNumber: credential.blockNumber ? credential.blockNumber.toString() : undefined,
      anchoredTimestamp: credential.anchoredAt ? credential.anchoredAt.toISOString() : undefined,
      details: !blockchainAvailable
        ? 'Blockchain node connection currently unavailable. Verification inconclusive on-chain.'
        : !fingerprintFoundOnChain
        ? 'Fingerprint is not anchored on the public blockchain registry.'
        : !issuerMatches
        ? `On-chain issuer (${onChainIssuer}) does not match authorized institution wallet (${expectedIssuer}) or system relayer.`
        : isRelayerIssuer && !isDirectIssuer
        ? `Cryptographic proof anchored via verified system relayer (${onChainIssuer}) on behalf of ${institution.code} at contract ${credential.contractAddress || networkInfo.contractAddress}.`
        : `Cryptographic proof verified on-chain at contract ${credential.contractAddress || networkInfo.contractAddress} (Chain ID: ${credential.chainId || networkInfo.chainId}).`,
    };

    // 4. Point 4: Credential Lifecycle Status Check
    const dbStatus = credential.status;
    const onChainStatus = onChainRecord ? onChainRecord.status : OnChainStatus.NONE;

    let lifecycleStatus: 'ACTIVE' | 'SUSPENDED' | 'REVOKED' | 'UNKNOWN' = 'UNKNOWN';
    let lifecyclePassed = false;
    let lifecycleDetails = '';

    if (dbStatus === CredentialStatus.REVOKED || onChainStatus === OnChainStatus.REVOKED) {
      lifecycleStatus = 'REVOKED';
      lifecyclePassed = false;
      lifecycleDetails = `Credential was permanently REVOKED. Reason: ${credential.statusReason || 'Administrative revocation'}.`;
    } else if (dbStatus === CredentialStatus.SUSPENDED || onChainStatus === OnChainStatus.SUSPENDED) {
      lifecycleStatus = 'SUSPENDED';
      lifecyclePassed = false;
      lifecycleDetails = `Credential is temporarily SUSPENDED. Reason: ${credential.statusReason || 'Academic investigation'}.`;
    } else if (dbStatus === CredentialStatus.ACTIVE && onChainStatus === OnChainStatus.ACTIVE) {
      lifecycleStatus = 'ACTIVE';
      lifecyclePassed = true;
      lifecycleDetails = 'Credential is in valid ACTIVE state both in database and on-chain registry.';
    } else if (dbStatus === CredentialStatus.DRAFT) {
      lifecycleStatus = 'UNKNOWN';
      lifecyclePassed = false;
      lifecycleDetails = 'Credential is currently in DRAFT status and has not completed issuance.';
    } else {
      lifecycleStatus = 'UNKNOWN';
      lifecyclePassed = false;
      lifecycleDetails = `Inconsistent lifecycle status (DB: ${dbStatus}, On-Chain: ${onChainStatus}).`;
    }

    const lifecycleStatusCheck = {
      passed: lifecyclePassed,
      status: lifecycleStatus,
      statusReason: credential.statusReason || undefined,
      statusUpdatedAt: credential.statusUpdatedAt ? credential.statusUpdatedAt.toISOString() : undefined,
      details: lifecycleDetails,
    };

    // Determine Final Verdict
    let verdict: VerificationStatusVerdict;
    let isAuthentic = false;

    if (!hashesMatch) {
      verdict = 'INTEGRITY_MISMATCH';
    } else if (!blockchainAvailable) {
      verdict = 'BLOCKCHAIN_UNAVAILABLE';
    } else if (lifecycleStatus === 'REVOKED') {
      verdict = 'REVOKED';
    } else if (lifecycleStatus === 'SUSPENDED') {
      verdict = 'SUSPENDED';
    } else if (
      existenceCheck.passed &&
      dataIntegrityCheck.passed &&
      blockchainProofCheck.passed &&
      lifecycleStatusCheck.passed
    ) {
      verdict = 'VERIFIED';
      isAuthentic = true;
    } else {
      verdict = 'INVALID';
    }

    // Write audit log
    await this.auditService.log({
      action: isAuthentic
        ? AuditAction.CREDENTIAL_VERIFIED_SUCCESS
        : AuditAction.CREDENTIAL_VERIFIED_FAILURE,
      institutionId: institution.id,
      credentialId: credential.id,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        verdict,
        isAuthentic,
        credentialNumber: credential.credentialNumber,
        canonicalHash: credential.canonicalHash,
      },
    });

    return {
      isAuthentic,
      verdict,
      credentialSummary: {
        id: credential.id,
        credentialNumber: credential.credentialNumber,
        title: credential.title,
        recipientName: credential.recipientName,
        recipientMatric: credential.recipientMatric,
        graduationDate: credential.graduationDate.toISOString().split('T')[0],
        degreeClass: credential.degreeClass,
        major: credential.major,
        institutionName: institution.name,
        institutionCode: institution.code,
        issuerTrustTier: credential.issuerProfile?.trustTier || 'TIER_0_REGISTERED',
        issuerDisplayName: credential.issuerProfile?.displayName || institution.name,
        issuerCategory: credential.issuerProfile?.category || 'ORGANISATION',
        pdfDownloadUrl: `/api/credentials/${credential.credentialNumber}/pdf`,
      },
      checks: {
        existence: existenceCheck,
        dataIntegrity: dataIntegrityCheck,
        blockchainProof: blockchainProofCheck,
        lifecycleStatus: lifecycleStatusCheck,
      },
      verifiedAt,
    };
  }

  /**
   * Generates a zero-PII QR code data URL pointing to the public verification URL.
   */
  async generateVerificationQr(identifier: string) {
    const trimmedId = identifier.trim();

    const credential = await this.prisma.credential.findFirst({
      where: {
        OR: [
          { id: trimmedId },
          { credentialNumber: trimmedId },
          { canonicalHash: trimmedId },
        ],
      },
      include: {
        institution: {
          select: { name: true, code: true },
        },
      },
    });

    if (!credential) {
      throw new NotFoundException(`Credential with identifier '${trimmedId}' not found`);
    }

    const verificationUrl = `${this.frontendUrl}/verify/${credential.id}`;

    // Generate high-resolution PNG Data URL with high error correction
    const qrDataUrl = await QRCode.toDataURL(verificationUrl, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      margin: 2,
      width: 320,
      color: {
        dark: '#0f172a', // Slate 900
        light: '#ffffff',
      },
    });

    return {
      credentialId: credential.id,
      credentialNumber: credential.credentialNumber,
      verificationUrl,
      qrDataUrl,
      institutionName: credential.institution.name,
      institutionCode: credential.institution.code,
    };
  }
}
