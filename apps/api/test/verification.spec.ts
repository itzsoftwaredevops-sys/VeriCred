import { Test, TestingModule } from '@nestjs/testing';
import { VerificationService } from '../src/modules/verification/verification.service';
import { BlockchainService } from '../src/modules/blockchain/blockchain.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { AuditService } from '../src/modules/audit/audit.service';
import { ConfigService } from '@nestjs/config';
import { NotFoundException } from '@nestjs/common';
import { Role, CredentialStatus, AuditAction } from '@prisma/client';
import { OnChainStatus } from '@vericred/shared-types';
import { computeCredentialFingerprint } from '../src/common/utils/canonicalizer.util';
import * as crypto from 'crypto';

describe('Phase 3 & 4: Public Verification & QR Code Verification Engine', () => {
  let verificationService: VerificationService;
  let blockchainService: BlockchainService;
  let prisma: PrismaService;
  let auditService: AuditService;

  let futaInstitution: { id: string; code: string; issuerAddress: string; name: string };
  let futaIssuerUser: { id: string; email: string };

  const createdCredentialIds: string[] = [];

  function generateRandomTxHash(): string {
    return '0x' + crypto.randomBytes(32).toString('hex');
  }

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VerificationService,
        PrismaService,
        AuditService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultVal?: any) => {
              if (key === 'FRONTEND_URL') return 'http://localhost:3000';
              if (key === 'CONTRACT_ADDRESS') return '0x5FbDB2315678afecb367f032d93F642f64180aa3';
              if (key === 'CHAIN_ID') return 31337;
              return defaultVal ?? null;
            }),
          },
        },
        {
          provide: BlockchainService,
          useValue: {
            getOnChainRecord: jest.fn(),
            getNetworkInfo: jest.fn().mockResolvedValue({
              chainId: 31337,
              name: 'Hardhat Local',
              contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
              relayerAddress: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
              isReady: true,
            }),
          },
        },
      ],
    }).compile();

    verificationService = module.get<VerificationService>(VerificationService);
    blockchainService = module.get<BlockchainService>(BlockchainService);
    prisma = module.get<PrismaService>(PrismaService);
    auditService = module.get<AuditService>(AuditService);

    futaInstitution = (await prisma.institution.findUnique({
      where: { code: 'FUTA' },
      select: { id: true, code: true, issuerAddress: true, name: true },
    })) as typeof futaInstitution;

    futaIssuerUser = (await prisma.user.findUnique({
      where: { email: 'registrar@futa.edu.ng' },
      select: { id: true, email: true },
    })) as typeof futaIssuerUser;
  });

  afterAll(async () => {
    if (createdCredentialIds.length > 0) {
      await prisma.auditLog.deleteMany({
        where: { credentialId: { in: createdCredentialIds } },
      });
      await prisma.credential.deleteMany({
        where: { id: { in: createdCredentialIds } },
      });
    }
    await prisma.$disconnect();
  });

  describe('1. Point 1: Credential Existence Check', () => {
    it('should return verdict NOT_FOUND for non-existent credential identifier', async () => {
      const result = await verificationService.verify('non-existent-uuid-or-number');

      expect(result.isAuthentic).toBe(false);
      expect(result.verdict).toBe('NOT_FOUND');
      expect(result.checks.existence.passed).toBe(false);
      expect(result.checks.existence.foundInDatabase).toBe(false);
    });
  });

  describe('2. Point 2: Credential Data Integrity & Tamper Detection', () => {
    let validCredentialId: string;
    let validCredentialNumber: string;
    let originalHash: string;

    beforeEach(async () => {
      const credentialId = crypto.randomUUID();
      const credentialNumber = `VC-2026-FUTA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const canonicalPayload = {
        credentialId,
        credentialNumber,
        institutionCode: futaInstitution.code,
        institutionIssuerAddress: futaInstitution.issuerAddress.toLowerCase(),
        recipientName: 'Babatunde Fashola',
        recipientMatric: 'LAW/2021/001',
        degreeTitle: 'Bachelor of Laws',
        degreeClass: 'First Class Honours',
        graduationDate: '2026-07-15',
        major: 'Law',
      };

      const { fingerprint } = computeCredentialFingerprint(canonicalPayload);
      originalHash = fingerprint;

      const created = await prisma.credential.create({
        data: {
          id: credentialId,
          credentialNumber,
          title: 'Bachelor of Laws',
          recipientName: 'Babatunde Fashola',
          recipientMatric: 'LAW/2021/001',
          recipientEmail: 'babatunde@futa.edu.ng',
          graduationDate: new Date('2026-07-15'),
          degreeClass: 'First Class Honours',
          major: 'Law',
          canonicalHash: originalHash,
          status: CredentialStatus.ACTIVE,
          institutionId: futaInstitution.id,
          issuerId: futaIssuerUser.id,
          txHash: generateRandomTxHash(),
          blockNumber: BigInt(98765),
          chainId: 31337,
          contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
          anchoredAt: new Date(),
        },
      });

      validCredentialId = created.id;
      validCredentialNumber = created.credentialNumber;
      createdCredentialIds.push(created.id);
    });

    it('should pass integrity check when stored data matches canonical fingerprint', async () => {
      (blockchainService.getOnChainRecord as jest.Mock).mockResolvedValueOnce({
        issuer: futaInstitution.issuerAddress,
        issuedAt: 1752537600,
        statusUpdatedAt: 1752537600,
        status: OnChainStatus.ACTIVE,
      });

      const result = await verificationService.verify(validCredentialId);

      expect(result.checks.dataIntegrity.passed).toBe(true);
      expect(result.checks.dataIntegrity.hashesMatch).toBe(true);
      expect(result.checks.dataIntegrity.computedHash.toLowerCase()).toBe(originalHash.toLowerCase());
      expect(result.isAuthentic).toBe(true);
      expect(result.verdict).toBe('VERIFIED');
    });

    it('should detect TAMPERING and report INTEGRITY_MISMATCH when degreeClass is modified', async () => {
      // Malicious or accidental modification in the database: alter title without updating hash
      await prisma.credential.update({
        where: { id: validCredentialId },
        data: { title: 'Doctor of Philosophy in Law (Forged)' },
      });

      (blockchainService.getOnChainRecord as jest.Mock).mockResolvedValueOnce({
        issuer: futaInstitution.issuerAddress,
        issuedAt: 1752537600,
        statusUpdatedAt: 1752537600,
        status: OnChainStatus.ACTIVE,
      });

      const result = await verificationService.verify(validCredentialId);

      expect(result.isAuthentic).toBe(false);
      expect(result.verdict).toBe('INTEGRITY_MISMATCH');
      expect(result.checks.dataIntegrity.passed).toBe(false);
      expect(result.checks.dataIntegrity.hashesMatch).toBe(false);
      expect(result.checks.dataIntegrity.details).toContain('CRITICAL INTEGRITY FAILURE');
    });

    it('should allow verification by human-readable credentialNumber', async () => {
      (blockchainService.getOnChainRecord as jest.Mock).mockResolvedValueOnce({
        issuer: futaInstitution.issuerAddress,
        issuedAt: 1752537600,
        statusUpdatedAt: 1752537600,
        status: OnChainStatus.ACTIVE,
      });

      const result = await verificationService.verify(validCredentialNumber);

      expect(result.isAuthentic).toBe(true);
      expect(result.verdict).toBe('VERIFIED');
      expect(result.credentialSummary?.credentialNumber).toBe(validCredentialNumber);
    });

    it('should allow verification by canonicalHash (0x...)', async () => {
      (blockchainService.getOnChainRecord as jest.Mock).mockResolvedValueOnce({
        issuer: futaInstitution.issuerAddress,
        issuedAt: 1752537600,
        statusUpdatedAt: 1752537600,
        status: OnChainStatus.ACTIVE,
      });

      const result = await verificationService.verify(originalHash);

      expect(result.isAuthentic).toBe(true);
      expect(result.verdict).toBe('VERIFIED');
      expect(result.credentialSummary?.id).toBe(validCredentialId);
    });
  });

  describe('3. Point 3: Blockchain Proof Verification', () => {
    let testCredentialId: string;
    let testHash: string;

    beforeEach(async () => {
      const credentialId = crypto.randomUUID();
      const credentialNumber = `VC-2026-FUTA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const canonicalPayload = {
        credentialId,
        credentialNumber,
        institutionCode: futaInstitution.code,
        institutionIssuerAddress: futaInstitution.issuerAddress.toLowerCase(),
        recipientName: 'Ngozi Okonjo',
        recipientMatric: 'ECN/2021/045',
        degreeTitle: 'Bachelor of Science in Economics',
        degreeClass: 'First Class Honours',
        graduationDate: '2026-07-15',
        major: 'Economics',
      };

      const { fingerprint } = computeCredentialFingerprint(canonicalPayload);
      testHash = fingerprint;

      const created = await prisma.credential.create({
        data: {
          id: credentialId,
          credentialNumber,
          title: 'Bachelor of Science in Economics',
          recipientName: 'Ngozi Okonjo',
          recipientMatric: 'ECN/2021/045',
          recipientEmail: 'ngozi@futa.edu.ng',
          graduationDate: new Date('2026-07-15'),
          degreeClass: 'First Class Honours',
          major: 'Economics',
          canonicalHash: testHash,
          status: CredentialStatus.ACTIVE,
          institutionId: futaInstitution.id,
          issuerId: futaIssuerUser.id,
          txHash: generateRandomTxHash(),
          blockNumber: BigInt(87654),
          chainId: 31337,
          contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
          anchoredAt: new Date(),
        },
      });

      testCredentialId = created.id;
      createdCredentialIds.push(created.id);
    });

    it('should report BLOCKCHAIN_UNAVAILABLE if blockchain RPC node throws error', async () => {
      (blockchainService.getOnChainRecord as jest.Mock).mockRejectedValueOnce(
        new Error('Connection refused / timeout to JSON-RPC provider'),
      );

      const result = await verificationService.verify(testCredentialId);

      expect(result.isAuthentic).toBe(false);
      expect(result.verdict).toBe('BLOCKCHAIN_UNAVAILABLE');
      expect(result.checks.blockchainProof.passed).toBe(false);
      expect(result.checks.blockchainProof.details).toContain('unavailable');
    });

    it('should report INVALID if credential fingerprint is NOT found on-chain', async () => {
      (blockchainService.getOnChainRecord as jest.Mock).mockResolvedValueOnce(null);

      const result = await verificationService.verify(testCredentialId);

      expect(result.isAuthentic).toBe(false);
      expect(result.verdict).toBe('INVALID');
      expect(result.checks.blockchainProof.passed).toBe(false);
      expect(result.checks.blockchainProof.details).toContain('not anchored on the public blockchain');
    });

    it('should report INVALID if on-chain issuer does not match authorized institution wallet', async () => {
      (blockchainService.getOnChainRecord as jest.Mock).mockResolvedValueOnce({
        issuer: '0x0000000000000000000000000000000000000001', // Unauthorized rogue issuer
        issuedAt: 1752537600,
        statusUpdatedAt: 1752537600,
        status: OnChainStatus.ACTIVE,
      });

      const result = await verificationService.verify(testCredentialId);

      expect(result.isAuthentic).toBe(false);
      expect(result.verdict).toBe('INVALID');
      expect(result.checks.blockchainProof.issuerMatches).toBe(false);
    });
  });

  describe('4. Point 4: Credential Lifecycle Status Verification', () => {
    let statusTestId: string;
    let statusHash: string;

    beforeEach(async () => {
      const credentialId = crypto.randomUUID();
      const credentialNumber = `VC-2026-FUTA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const canonicalPayload = {
        credentialId,
        credentialNumber,
        institutionCode: futaInstitution.code,
        institutionIssuerAddress: futaInstitution.issuerAddress.toLowerCase(),
        recipientName: 'Chiamaka Adichie',
        recipientMatric: 'ENG/2021/089',
        degreeTitle: 'Bachelor of Arts in English',
        degreeClass: 'First Class Honours',
        graduationDate: '2026-07-15',
        major: 'English',
      };

      const { fingerprint } = computeCredentialFingerprint(canonicalPayload);
      statusHash = fingerprint;

      const created = await prisma.credential.create({
        data: {
          id: credentialId,
          credentialNumber,
          title: 'Bachelor of Arts in English',
          recipientName: 'Chiamaka Adichie',
          recipientMatric: 'ENG/2021/089',
          recipientEmail: 'chiamaka@futa.edu.ng',
          graduationDate: new Date('2026-07-15'),
          degreeClass: 'First Class Honours',
          major: 'English',
          canonicalHash: statusHash,
          status: CredentialStatus.SUSPENDED,
          statusReason: 'Under disciplinary committee investigation',
          statusUpdatedAt: new Date(),
          institutionId: futaInstitution.id,
          issuerId: futaIssuerUser.id,
          txHash: generateRandomTxHash(),
          blockNumber: BigInt(76543),
          chainId: 31337,
          contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
          anchoredAt: new Date(),
        },
      });

      statusTestId = created.id;
      createdCredentialIds.push(created.id);
    });

    it('should return verdict SUSPENDED when credential is in suspended status', async () => {
      (blockchainService.getOnChainRecord as jest.Mock).mockResolvedValueOnce({
        issuer: futaInstitution.issuerAddress,
        issuedAt: 1752537600,
        statusUpdatedAt: 1752537700,
        status: OnChainStatus.SUSPENDED,
      });

      const result = await verificationService.verify(statusTestId);

      expect(result.isAuthentic).toBe(false);
      expect(result.verdict).toBe('SUSPENDED');
      expect(result.checks.lifecycleStatus.status).toBe('SUSPENDED');
      expect(result.checks.lifecycleStatus.statusReason).toBe('Under disciplinary committee investigation');
    });

    it('should return verdict REVOKED when credential is permanently revoked', async () => {
      await prisma.credential.update({
        where: { id: statusTestId },
        data: {
          status: CredentialStatus.REVOKED,
          statusReason: 'Academic fraud established',
          statusUpdatedAt: new Date(),
        },
      });

      (blockchainService.getOnChainRecord as jest.Mock).mockResolvedValueOnce({
        issuer: futaInstitution.issuerAddress,
        issuedAt: 1752537600,
        statusUpdatedAt: 1752537800,
        status: OnChainStatus.REVOKED,
      });

      const result = await verificationService.verify(statusTestId);

      expect(result.isAuthentic).toBe(false);
      expect(result.verdict).toBe('REVOKED');
      expect(result.checks.lifecycleStatus.status).toBe('REVOKED');
      expect(result.checks.lifecycleStatus.statusReason).toBe('Academic fraud established');
    });
  });

  describe('5. Phase 4: QR Code Verification Generation', () => {
    let qrTestId: string;

    beforeEach(async () => {
      const credentialId = crypto.randomUUID();
      const credentialNumber = `VC-2026-FUTA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const created = await prisma.credential.create({
        data: {
          id: credentialId,
          credentialNumber,
          title: 'Bachelor of Science in Physics',
          recipientName: 'Wole Soyinka',
          recipientMatric: 'PHY/2021/010',
          recipientEmail: 'wole@futa.edu.ng',
          graduationDate: new Date('2026-07-15'),
          degreeClass: 'First Class Honours',
          major: 'Physics',
          canonicalHash: '0x' + crypto.randomBytes(32).toString('hex'),
          status: CredentialStatus.ACTIVE,
          institutionId: futaInstitution.id,
          issuerId: futaIssuerUser.id,
        },
      });

      qrTestId = created.id;
      createdCredentialIds.push(created.id);
    });

    it('should generate high-resolution PNG data URL pointing to public verification page without PII', async () => {
      const qrResult = await verificationService.generateVerificationQr(qrTestId);

      expect(qrResult.credentialId).toBe(qrTestId);
      expect(qrResult.verificationUrl).toBe(`http://localhost:3000/verify/${qrTestId}`);
      expect(qrResult.qrDataUrl).toMatch(/^data:image\/png;base64,/);

      // Verify zero PII in the returned QR URL
      expect(qrResult.verificationUrl).not.toContain('wole@futa.edu.ng');
      expect(qrResult.verificationUrl).not.toContain('PHY/2021/010');
    });

    it('should throw NotFoundException when generating QR for non-existent credential', async () => {
      await expect(
        verificationService.generateVerificationQr('00000000-0000-0000-0000-000000000000'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
