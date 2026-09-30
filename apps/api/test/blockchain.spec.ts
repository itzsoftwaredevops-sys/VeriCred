import { Test, TestingModule } from '@nestjs/testing';
import { CredentialsService } from '../src/modules/credentials/credentials.service';
import { BlockchainService } from '../src/modules/blockchain/blockchain.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { AuditService } from '../src/modules/audit/audit.service';
import { ConfigService } from '@nestjs/config';
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Role, CredentialStatus, AuditAction } from '@prisma/client';
import { AuthenticatedUser } from '../src/modules/auth/decorators/current-user.decorator';
import * as crypto from 'crypto';

function makeUser(overrides: Partial<AuthenticatedUser> = {}): AuthenticatedUser {
  return {
    id: 'user-test-id',
    email: 'test@example.com',
    role: Role.ISSUER,
    institutionId: null,
    matricNumber: null,
    ...overrides,
  };
}

function generateRandomTxHash(): string {
  return '0x' + crypto.randomBytes(32).toString('hex');
}

describe('Phase 2C: Blockchain Anchoring & Relayer Service', () => {
  let credentialsService: CredentialsService;
  let blockchainService: BlockchainService;
  let prisma: PrismaService;
  let auditService: AuditService;

  let futaInstitution: { id: string; code: string; issuerAddress: string; name: string };
  let unilagInstitution: { id: string; code: string; issuerAddress: string; name: string };
  let futaIssuerUser: { id: string; email: string; institutionId: string | null };
  let unilagIssuerUser: { id: string; email: string; institutionId: string | null };

  const createdCredentialIds: string[] = [];

  const mockTxHash = '0x' + 'a'.repeat(64);
  const mockBlockNumber = 54321;
  const mockContractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
  const mockChainId = 31337;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CredentialsService,
        PrismaService,
        AuditService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string, defaultVal?: any) => {
              if (key === 'RPC_URL') return 'http://127.0.0.1:8545';
              if (key === 'CHAIN_ID') return 31337;
              if (key === 'CONTRACT_ADDRESS') return mockContractAddress;
              if (key === 'RELAYER_PRIVATE_KEY')
                return '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
              if (key === 'JWT_SECRET') return 'test-jwt-secret-min-32-chars-long';
              return defaultVal ?? null;
            }),
          },
        },
        {
          provide: BlockchainService,
          useValue: {
            anchorCredential: jest.fn(),
            suspendCredential: jest.fn(),
            reactivateCredential: jest.fn(),
            revokeCredential: jest.fn(),
            getOnChainRecord: jest.fn(),
            getFingerprintById: jest.fn(),
            isCredentialActive: jest.fn(),
            getNetworkInfo: jest.fn().mockResolvedValue({
              chainId: 31337,
              name: 'Hardhat Local',
              contractAddress: mockContractAddress,
              relayerAddress: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
              isReady: true,
            }),
          },
        },
      ],
    }).compile();

    credentialsService = module.get<CredentialsService>(CredentialsService);
    blockchainService = module.get<BlockchainService>(BlockchainService);
    prisma = module.get<PrismaService>(PrismaService);
    auditService = module.get<AuditService>(AuditService);

    futaInstitution = (await prisma.institution.findUnique({
      where: { code: 'FUTA' },
      select: { id: true, code: true, issuerAddress: true, name: true },
    })) as typeof futaInstitution;

    unilagInstitution = (await prisma.institution.findUnique({
      where: { code: 'UNILAG' },
      select: { id: true, code: true, issuerAddress: true, name: true },
    })) as typeof unilagInstitution;

    futaIssuerUser = (await prisma.user.findUnique({
      where: { email: 'registrar@futa.edu.ng' },
      select: { id: true, email: true, institutionId: true },
    })) as typeof futaIssuerUser;

    unilagIssuerUser = (await prisma.user.findUnique({
      where: { email: 'exams@unilag.edu.ng' },
      select: { id: true, email: true, institutionId: true },
    })) as typeof unilagIssuerUser;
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

  describe('1. Relayer Network Configuration & Status', () => {
    it('should report correct network parameters and ready status', async () => {
      const info = await blockchainService.getNetworkInfo();
      expect(info.chainId).toBe(31337);
      expect(info.name).toBe('Hardhat Local');
      expect(info.contractAddress).toBe(mockContractAddress);
      expect(info.isReady).toBe(true);
      expect(info.relayerAddress).toMatch(/^0x[a-fA-F0-9]{40}$/);
    });
  });

  describe('2. Credential Anchoring Pipeline (POST /credentials/:id/anchor)', () => {
    let testDraftId: string;
    let testFingerprint: string;

    beforeEach(async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const created = await credentialsService.create(
        {
          title: 'Bachelor of Technology in Software Engineering',
          recipientName: 'Kemi Adeyemi',
          recipientMatric: `SE/${Date.now()}`,
          recipientEmail: 'kemi@futa.edu.ng',
          graduationDate: '2026-07-20',
          degreeClass: 'First Class Honours',
          major: 'Software Engineering',
        },
        issuer,
      );

      testDraftId = created.id;
      testFingerprint = created.canonicalHash;
      createdCredentialIds.push(created.id);
    });

    it('should transition DRAFT to ACTIVE upon confirmed blockchain receipt', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const txHash = generateRandomTxHash();
      (blockchainService.anchorCredential as jest.Mock).mockResolvedValueOnce({
        txHash,
        blockNumber: mockBlockNumber,
        contractAddress: mockContractAddress,
        chainId: mockChainId,
        anchoredAt: new Date(),
        fingerprint: testFingerprint,
        credentialId: testDraftId,
      });

      const activeCredential = await credentialsService.anchor(testDraftId, issuer);

      expect(activeCredential.id).toBe(testDraftId);
      expect(activeCredential.status).toBe(CredentialStatus.ACTIVE);
      expect(activeCredential.txHash).toBe(txHash);
      expect(activeCredential.blockNumber).toBe(BigInt(mockBlockNumber));
      expect(activeCredential.chainId).toBe(mockChainId);
      expect(activeCredential.contractAddress).toBe(mockContractAddress);
      expect(activeCredential.anchoredAt).not.toBeNull();

      // Verify audit trail logged CREDENTIAL_ANCHORED_ACTIVE
      const auditLog = await prisma.auditLog.findFirst({
        where: {
          credentialId: testDraftId,
          action: AuditAction.CREDENTIAL_ANCHORED_ACTIVE,
        },
      });
      expect(auditLog).not.toBeNull();
      expect((auditLog!.details as any).txHash).toBe(txHash);
    });

    it('should prevent duplicate anchoring if credential is already ACTIVE (idempotency)', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const txHash = generateRandomTxHash();
      (blockchainService.anchorCredential as jest.Mock).mockResolvedValueOnce({
        txHash,
        blockNumber: mockBlockNumber,
        contractAddress: mockContractAddress,
        chainId: mockChainId,
        anchoredAt: new Date(),
        fingerprint: testFingerprint,
        credentialId: testDraftId,
      });

      // Anchor once
      await credentialsService.anchor(testDraftId, issuer);

      // Attempt to anchor again
      await expect(credentialsService.anchor(testDraftId, issuer)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should mark credential as FAILED_ANCHORING if blockchain transaction reverts', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      (blockchainService.anchorCredential as jest.Mock).mockRejectedValueOnce(
        new ConflictException(
          `Credential with fingerprint '${testFingerprint}' is already registered on the blockchain.`,
        ),
      );

      await expect(credentialsService.anchor(testDraftId, issuer)).rejects.toThrow(
        ConflictException,
      );

      // Verify database is NOT marked ACTIVE
      const failed = await prisma.credential.findUnique({
        where: { id: testDraftId },
      });
      expect(failed!.status).toBe(CredentialStatus.FAILED_ANCHORING);
      expect(failed!.txHash).toBeNull();
      expect(failed!.statusReason).toContain('already registered');
    });

    it('should reject anchoring attempt across institution boundary', async () => {
      const unilagIssuer = makeUser({
        id: unilagIssuerUser.id,
        role: Role.ISSUER,
        institutionId: unilagInstitution.id,
      });

      await expect(credentialsService.anchor(testDraftId, unilagIssuer)).rejects.toThrow(
        ForbiddenException,
      );

      // Verify audit trail logged AUTH_UNAUTHORIZED_ACCESS_ATTEMPT
      const violationLog = await prisma.auditLog.findFirst({
        where: {
          credentialId: testDraftId,
          action: AuditAction.AUTH_UNAUTHORIZED_ACCESS_ATTEMPT,
          performedById: unilagIssuerUser.id,
        },
      });
      expect(violationLog).not.toBeNull();
    });
  });

  describe('3. On-Chain Lifecycle Synchronization', () => {
    let anchoredCredentialId: string;
    let anchoredFingerprint: string;

    beforeEach(async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const created = await credentialsService.create(
        {
          title: 'Bachelor of Technology in Cybersecurity',
          recipientName: 'David Adeleke',
          recipientMatric: `CYB/${Date.now()}`,
          recipientEmail: 'david@futa.edu.ng',
          graduationDate: '2026-07-20',
          degreeClass: 'First Class Honours',
          major: 'Cybersecurity',
        },
        issuer,
      );

      anchoredCredentialId = created.id;
      anchoredFingerprint = created.canonicalHash;
      createdCredentialIds.push(created.id);

      (blockchainService.anchorCredential as jest.Mock).mockResolvedValueOnce({
        txHash: generateRandomTxHash(),
        blockNumber: mockBlockNumber,
        contractAddress: mockContractAddress,
        chainId: mockChainId,
        anchoredAt: new Date(),
        fingerprint: anchoredFingerprint,
        credentialId: anchoredCredentialId,
      });

      await credentialsService.anchor(anchoredCredentialId, issuer);
    });

    it('should sync suspension to smart contract when credential is suspended', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      (blockchainService.suspendCredential as jest.Mock).mockResolvedValueOnce({
        txHash: '0x' + '2'.repeat(64),
        blockNumber: mockBlockNumber + 1,
        contractAddress: mockContractAddress,
        chainId: mockChainId,
        updatedAt: new Date(),
        fingerprint: anchoredFingerprint,
        newStatus: 2,
      });

      const suspended = await credentialsService.updateStatus(
        anchoredCredentialId,
        { status: CredentialStatus.SUSPENDED, reason: 'Pending disciplinary panel review' },
        issuer,
      );

      expect(suspended.status).toBe(CredentialStatus.SUSPENDED);
      expect(blockchainService.suspendCredential).toHaveBeenCalledWith(
        anchoredFingerprint,
        'Pending disciplinary panel review',
      );
    });

    it('should sync reactivation to smart contract when suspended credential is reactivated', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      (blockchainService.suspendCredential as jest.Mock).mockResolvedValueOnce({
        txHash: '0x' + '2'.repeat(64),
        blockNumber: mockBlockNumber + 1,
        contractAddress: mockContractAddress,
        chainId: mockChainId,
        updatedAt: new Date(),
        fingerprint: anchoredFingerprint,
        newStatus: 2,
      });

      await credentialsService.updateStatus(
        anchoredCredentialId,
        { status: CredentialStatus.SUSPENDED, reason: 'Temporary suspension' },
        issuer,
      );

      (blockchainService.reactivateCredential as jest.Mock).mockResolvedValueOnce({
        txHash: '0x' + '3'.repeat(64),
        blockNumber: mockBlockNumber + 2,
        contractAddress: mockContractAddress,
        chainId: mockChainId,
        updatedAt: new Date(),
        fingerprint: anchoredFingerprint,
        newStatus: 1,
      });

      const reactivated = await credentialsService.updateStatus(
        anchoredCredentialId,
        { status: CredentialStatus.ACTIVE, reason: 'Cleared by disciplinary panel' },
        issuer,
      );

      expect(reactivated.status).toBe(CredentialStatus.ACTIVE);
      expect(blockchainService.reactivateCredential).toHaveBeenCalledWith(
        anchoredFingerprint,
        'Cleared by disciplinary panel',
      );
    });

    it('should sync permanent revocation to smart contract', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      (blockchainService.revokeCredential as jest.Mock).mockResolvedValueOnce({
        txHash: '0x' + '4'.repeat(64),
        blockNumber: mockBlockNumber + 3,
        contractAddress: mockContractAddress,
        chainId: mockChainId,
        updatedAt: new Date(),
        fingerprint: anchoredFingerprint,
        newStatus: 3,
      });

      const revoked = await credentialsService.updateStatus(
        anchoredCredentialId,
        { status: CredentialStatus.REVOKED, reason: 'Academic malpractice confirmed' },
        issuer,
      );

      expect(revoked.status).toBe(CredentialStatus.REVOKED);
      expect(blockchainService.revokeCredential).toHaveBeenCalledWith(
        anchoredFingerprint,
        'Academic malpractice confirmed',
      );
    });
  });
});
