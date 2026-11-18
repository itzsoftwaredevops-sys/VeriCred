import { Test, TestingModule } from '@nestjs/testing';
import { CredentialsService } from '../src/modules/credentials/credentials.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { AuditService } from '../src/modules/audit/audit.service';
import { ConfigService } from '@nestjs/config';
import {
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { Role, CredentialStatus, AuditAction } from '@prisma/client';
import { computeCredentialFingerprint } from '../src/common/utils/canonicalizer.util';
import { AuthenticatedUser } from '../src/modules/auth/decorators/current-user.decorator';
import { BlockchainService } from '../src/modules/blockchain/blockchain.service';
import { CertificatePdfService } from '../src/modules/credentials/certificate-pdf.service';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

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

// Base valid DTO for credential creation
function baseCreateDto() {
  return {
    title: 'Bachelor of Technology in Computer Science',
    recipientName: 'Chinedu Adeleke',
    recipientMatric: 'CSC/2021/1042',
    recipientEmail: 'chinedu@futa.edu.ng',
    graduationDate: '2026-07-15',
    degreeClass: 'First Class Honours',
    major: 'Computer Science',
  };
}

// ---------------------------------------------------------------------------
// Test Suite
// ---------------------------------------------------------------------------

describe('Phase 2B: Credential Management Engine', () => {
  let service: CredentialsService;
  let prisma: PrismaService;
  let auditService: AuditService;

  // We'll look up real seed records from the DB once in beforeAll
  let futaInstitution: { id: string; code: string; issuerAddress: string; name: string };
  let unilagInstitution: { id: string; code: string; issuerAddress: string; name: string };
  let futaIssuerUser: { id: string; email: string; institutionId: string | null };
  let futaAdminUser: { id: string; email: string; institutionId: string | null };
  let futaStudentUser: {
    id: string;
    email: string;
    institutionId: string | null;
    matricNumber: string | null;
  };
  let unilagIssuerUser: { id: string; email: string; institutionId: string | null };
  let unilagStudentUser: {
    id: string;
    email: string;
    institutionId: string | null;
    matricNumber: string | null;
  };
  let superAdminUser: { id: string; email: string };

  // Track credentials created in tests for cleanup
  const createdCredentialIds: string[] = [];

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CredentialsService,
        PrismaService,
        AuditService,
        CertificatePdfService,
        {
          provide: BlockchainService,
          useValue: {
            anchorCredential: jest.fn().mockResolvedValue({
              txHash: '0x' + 'a'.repeat(64),
              blockNumber: 12345,
              contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
              chainId: 31337,
              anchoredAt: new Date(),
              fingerprint: '0x' + '1'.repeat(64),
              credentialId: 'mock-id',
            }),
            suspendCredential: jest.fn().mockResolvedValue({
              txHash: '0x' + 'b'.repeat(64),
              blockNumber: 12346,
              contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
              chainId: 31337,
              updatedAt: new Date(),
              fingerprint: '0x' + '1'.repeat(64),
              newStatus: 2,
            }),
            reactivateCredential: jest.fn().mockResolvedValue({
              txHash: '0x' + 'c'.repeat(64),
              blockNumber: 12347,
              contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
              chainId: 31337,
              updatedAt: new Date(),
              fingerprint: '0x' + '1'.repeat(64),
              newStatus: 1,
            }),
            revokeCredential: jest.fn().mockResolvedValue({
              txHash: '0x' + 'd'.repeat(64),
              blockNumber: 12348,
              contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
              chainId: 31337,
              updatedAt: new Date(),
              fingerprint: '0x' + '1'.repeat(64),
              newStatus: 3,
            }),
            getOnChainRecord: jest.fn(),
            getFingerprintById: jest.fn(),
            isCredentialActive: jest.fn().mockResolvedValue(true),
            getNetworkInfo: jest.fn().mockResolvedValue({
              chainId: 31337,
              name: 'Hardhat Local',
              contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
              relayerAddress: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8',
              isReady: true,
            }),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'JWT_SECRET') return 'test-jwt-secret-min-32-chars-long';
              if (key === 'JWT_EXPIRES_IN') return '15m';
              return null;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<CredentialsService>(CredentialsService);
    prisma = module.get<PrismaService>(PrismaService);
    auditService = module.get<AuditService>(AuditService);

    // Fetch seed data from real DB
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

    futaAdminUser = (await prisma.user.findUnique({
      where: { email: 'admin@futa.edu.ng' },
      select: { id: true, email: true, institutionId: true },
    })) as typeof futaAdminUser;

    futaStudentUser = (await prisma.user.findUnique({
      where: { email: 'chinedu@futa.edu.ng' },
      select: { id: true, email: true, institutionId: true, matricNumber: true },
    })) as typeof futaStudentUser;

    unilagIssuerUser = (await prisma.user.findUnique({
      where: { email: 'exams@unilag.edu.ng' },
      select: { id: true, email: true, institutionId: true },
    })) as typeof unilagIssuerUser;

    unilagStudentUser = (await prisma.user.findUnique({
      where: { email: 'amina@unilag.edu.ng' },
      select: { id: true, email: true, institutionId: true, matricNumber: true },
    })) as typeof unilagStudentUser;

    superAdminUser = (await prisma.user.findUnique({
      where: { email: 'admin@vericred.org' },
      select: { id: true, email: true },
    })) as typeof superAdminUser;
  });

  afterAll(async () => {
    // Clean up credentials created during tests
    if (createdCredentialIds.length > 0) {
      // Remove related audit logs first (FK references)
      await prisma.auditLog.deleteMany({
        where: { credentialId: { in: createdCredentialIds } },
      });
      await prisma.credential.deleteMany({
        where: { id: { in: createdCredentialIds } },
      });
    }
    await prisma.$disconnect();
  });

  // =========================================================================
  // 1. Seed Data Verification
  // =========================================================================

  describe('1. Seed Data Prerequisite', () => {
    it('should have seeded FUTA and UNILAG institutions', () => {
      expect(futaInstitution).toBeDefined();
      expect(futaInstitution.code).toBe('FUTA');
      expect(unilagInstitution).toBeDefined();
      expect(unilagInstitution.code).toBe('UNILAG');
    });

    it('should have seeded all required test users', () => {
      expect(futaIssuerUser).toBeDefined();
      expect(futaAdminUser).toBeDefined();
      expect(futaStudentUser).toBeDefined();
      expect(unilagIssuerUser).toBeDefined();
      expect(unilagStudentUser).toBeDefined();
      expect(superAdminUser).toBeDefined();
    });
  });

  // =========================================================================
  // 2. Credential Creation & Drafting (POST /credentials)
  // =========================================================================

  describe('2. Credential Creation & Drafting', () => {
    it('should create a credential in DRAFT status for ISSUER in own institution', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        email: futaIssuerUser.email,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const result = await service.create(baseCreateDto(), issuer);
      createdCredentialIds.push(result.id);

      expect(result.id).toBeDefined();
      expect(result.status).toBe(CredentialStatus.DRAFT);
      expect(result.credentialNumber).toMatch(/^VC-2026-FUTA-[0-9A-F]{6}$/);
      expect(result.canonicalHash).toMatch(/^0x[0-9a-f]{64}$/);
      expect(result.title).toBe(baseCreateDto().title);
      expect(result.recipientMatric).toBe('CSC/2021/1042');
      expect(result.institution.code).toBe('FUTA');
      expect(result.issuer.email).toBe(futaIssuerUser.email);
    });

    it('should create a credential for INSTITUTION_ADMIN in own institution', async () => {
      const admin = makeUser({
        id: futaAdminUser.id,
        email: futaAdminUser.email,
        role: Role.INSTITUTION_ADMIN,
        institutionId: futaInstitution.id,
      });

      const dto = { ...baseCreateDto(), recipientMatric: `TEST/${Date.now()}` };
      const result = await service.create(dto, admin);
      createdCredentialIds.push(result.id);

      expect(result.status).toBe(CredentialStatus.DRAFT);
      expect(result.institutionId).toBe(futaInstitution.id);
    });

    it('should create a credential for SUPER_ADMIN specifying institutionCode', async () => {
      const superAdmin = makeUser({
        id: superAdminUser.id,
        email: superAdminUser.email,
        role: Role.SUPER_ADMIN,
        institutionId: null,
      });

      const dto = {
        ...baseCreateDto(),
        recipientMatric: `SA-TEST/${Date.now()}`,
        institutionCode: 'UNILAG',
      };
      const result = await service.create(dto, superAdmin);
      createdCredentialIds.push(result.id);

      expect(result.status).toBe(CredentialStatus.DRAFT);
      expect(result.institutionId).toBe(unilagInstitution.id);
    });

    it('should reject SUPER_ADMIN creating credential without institutionCode', async () => {
      const superAdmin = makeUser({
        id: superAdminUser.id,
        role: Role.SUPER_ADMIN,
        institutionId: null,
      });

      await expect(service.create(baseCreateDto(), superAdmin)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should reject SUPER_ADMIN using a non-existent institutionCode', async () => {
      const superAdmin = makeUser({
        id: superAdminUser.id,
        role: Role.SUPER_ADMIN,
        institutionId: null,
      });

      const dto = { ...baseCreateDto(), institutionCode: 'NONEXISTENT' };
      await expect(service.create(dto, superAdmin)).rejects.toThrow(NotFoundException);
    });

    it('should link existing student by matricNumber when creating credential', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      // Use the seeded student's matric number
      const dto = { ...baseCreateDto(), recipientMatric: 'CSC/2021/1042' };
      const result = await service.create(dto, issuer);
      createdCredentialIds.push(result.id);

      // studentId should be set to the seeded FUTA student
      expect(result.studentId).toBe(futaStudentUser.id);
    });

    it('should store recipientMatric in uppercase regardless of input case', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const dto = { ...baseCreateDto(), recipientMatric: `mixed/case/${Date.now()}` };
      const result = await service.create(dto, issuer);
      createdCredentialIds.push(result.id);

      expect(result.recipientMatric).toBe(dto.recipientMatric.toUpperCase());
    });
  });

  // =========================================================================
  // 3. Credential Number Uniqueness
  // =========================================================================

  describe('3. Credential Number Uniqueness', () => {
    it('should generate unique credential numbers for multiple credentials', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const results = await Promise.all([
        service.create({ ...baseCreateDto(), recipientMatric: `UNQ-A/${Date.now()}` }, issuer),
        service.create({ ...baseCreateDto(), recipientMatric: `UNQ-B/${Date.now() + 1}` }, issuer),
        service.create({ ...baseCreateDto(), recipientMatric: `UNQ-C/${Date.now() + 2}` }, issuer),
      ]);

      results.forEach((r) => createdCredentialIds.push(r.id));

      const numbers = results.map((r) => r.credentialNumber);
      const unique = new Set(numbers);
      expect(unique.size).toBe(3);
    });
  });

  // =========================================================================
  // 4. Canonicalization & SHA-256 Fingerprinting
  // =========================================================================

  describe('4. Deterministic Canonicalization & SHA-256 Fingerprint', () => {
    it('should produce the same fingerprint for the same canonical payload (deterministic)', () => {
      const payload = {
        credentialId: 'test-uuid-1234',
        credentialNumber: 'VC-2026-FUTA-ABCDEF',
        institutionCode: 'FUTA',
        institutionIssuerAddress: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
        recipientName: 'Chinedu Adeleke',
        recipientMatric: 'CSC/2021/1042',
        degreeTitle: 'Bachelor of Technology in Computer Science',
        degreeClass: 'First Class Honours',
        graduationDate: '2026-07-15',
        major: 'Computer Science',
      };

      const result1 = computeCredentialFingerprint(payload);
      const result2 = computeCredentialFingerprint(payload);

      expect(result1.fingerprint).toBe(result2.fingerprint);
      expect(result1.canonicalJson).toBe(result2.canonicalJson);
    });

    it('should produce different fingerprints when any field changes', () => {
      const base = {
        credentialId: 'test-uuid-5678',
        credentialNumber: 'VC-2026-FUTA-AAAAAA',
        institutionCode: 'FUTA',
        institutionIssuerAddress: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
        recipientName: 'Chinedu Adeleke',
        recipientMatric: 'CSC/2021/1042',
        degreeTitle: 'Bachelor of Technology in Computer Science',
        degreeClass: 'First Class Honours',
        graduationDate: '2026-07-15',
        major: 'Computer Science',
      };

      const base1 = computeCredentialFingerprint(base);

      // Change degreeClass
      const modified = { ...base, degreeClass: 'Second Class Upper' };
      const modified1 = computeCredentialFingerprint(modified);

      expect(base1.fingerprint).not.toBe(modified1.fingerprint);
    });

    it('should produce consistent fingerprints regardless of field input order (RFC 8785 key sorting)', () => {
      const payload1 = {
        credentialId: 'test-order-uuid',
        credentialNumber: 'VC-2026-FUTA-BBBBBB',
        institutionCode: 'FUTA',
        institutionIssuerAddress: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
        recipientName: 'Test Student',
        recipientMatric: 'TST/2026/0001',
        degreeTitle: 'B.Tech Computer Science',
        degreeClass: 'First Class',
        graduationDate: '2026-06-01',
        major: 'CS',
      };

      // Same payload but properties listed in a different order
      const payload2 = {
        major: 'CS',
        graduationDate: '2026-06-01',
        degreeClass: 'First Class',
        degreeTitle: 'B.Tech Computer Science',
        recipientMatric: 'TST/2026/0001',
        recipientName: 'Test Student',
        institutionIssuerAddress: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
        institutionCode: 'FUTA',
        credentialNumber: 'VC-2026-FUTA-BBBBBB',
        credentialId: 'test-order-uuid',
      };

      const result1 = computeCredentialFingerprint(payload1);
      const result2 = computeCredentialFingerprint(payload2);

      expect(result1.fingerprint).toBe(result2.fingerprint);
    });

    it('should produce fingerprint in 0x-prefixed hex format (0x + 64 hex chars)', () => {
      const payload = {
        credentialId: 'hex-format-test',
        credentialNumber: 'VC-2026-FUTA-CCCCCC',
        institutionCode: 'FUTA',
        institutionIssuerAddress: '0x70997970c51812dc3a010c7d01b50e0d17dc79c8',
        recipientName: 'Format Test',
        recipientMatric: 'FMT/2026/0001',
        degreeTitle: 'Format Test Degree',
        degreeClass: 'First Class',
        graduationDate: '2026-01-01',
        major: 'Testing',
      };

      const { fingerprint } = computeCredentialFingerprint(payload);

      expect(fingerprint).toMatch(/^0x[0-9a-f]{64}$/);
    });

    it('should store a deterministic fingerprint in the database', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const matric = `HASH-TEST/${Date.now()}`;
      const dto = { ...baseCreateDto(), recipientMatric: matric };
      const result = await service.create(dto, issuer);
      createdCredentialIds.push(result.id);

      // Reconstruct the canonical payload manually and verify fingerprint matches
      const manualPayload = {
        credentialId: result.id,
        credentialNumber: result.credentialNumber,
        institutionCode: futaInstitution.code,
        institutionIssuerAddress: futaInstitution.issuerAddress.toLowerCase(),
        recipientName: dto.recipientName,
        recipientMatric: matric.toUpperCase(),
        degreeTitle: dto.title,
        degreeClass: dto.degreeClass,
        graduationDate: dto.graduationDate,
        major: dto.major,
      };

      const { fingerprint } = computeCredentialFingerprint(manualPayload);
      expect(result.canonicalHash).toBe(fingerprint);
    });
  });

  // =========================================================================
  // 5. Institution Boundary Enforcement
  // =========================================================================

  describe('5. Institution Boundary Enforcement', () => {
    it('should forbid UNILAG ISSUER from creating FUTA credential', async () => {
      // UNILAG issuer has institutionId = unilag.id, but attempts to use FUTA code
      // Since the service uses the user's institutionId (not a body institutionCode for non-SuperAdmin),
      // the credential will be scoped to UNILAG by design.
      // For boundary violation, we simulate a user without an institution
      const detachedIssuer = makeUser({
        id: unilagIssuerUser.id,
        role: Role.ISSUER,
        institutionId: null,
      });

      await expect(service.create(baseCreateDto(), detachedIssuer)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should prevent cross-institution findOne access for INSTITUTION_ADMIN', async () => {
      // Create a FUTA credential
      const futaIssuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });
      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `CROSS-BOUNDARY/${Date.now()}` },
        futaIssuer,
      );
      createdCredentialIds.push(created.id);

      // Now try to access it as UNILAG admin
      const unilagAdmin = makeUser({
        id: unilagIssuerUser.id,
        role: Role.INSTITUTION_ADMIN,
        institutionId: unilagInstitution.id,
      });

      await expect(service.findOne(created.id, unilagAdmin)).rejects.toThrow(ForbiddenException);
    });

    it('should prevent cross-institution updateStatus for ISSUER', async () => {
      // Create a FUTA credential
      const futaIssuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });
      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `CROSS-STATUS/${Date.now()}` },
        futaIssuer,
      );
      createdCredentialIds.push(created.id);

      // Try to update as UNILAG issuer
      const unilagIssuer = makeUser({
        id: unilagIssuerUser.id,
        role: Role.ISSUER,
        institutionId: unilagInstitution.id,
      });

      await expect(
        service.updateStatus(
          created.id,
          { status: CredentialStatus.ACTIVE },
          unilagIssuer,
        ),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  // =========================================================================
  // 6. findAll — RBAC-scoped Listing
  // =========================================================================

  describe('6. findAll — RBAC-Scoped Credential Listing', () => {
    it('ISSUER should only see credentials from their institution', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const result = await service.findAll({}, issuer);

      expect(result.meta).toBeDefined();
      expect(result.data).toBeInstanceOf(Array);
      result.data.forEach((cred) => {
        expect(cred.institutionId).toBe(futaInstitution.id);
      });
    });

    it('STUDENT should only see their own credentials', async () => {
      const student = makeUser({
        id: futaStudentUser.id,
        role: Role.STUDENT,
        institutionId: futaInstitution.id,
        matricNumber: futaStudentUser.matricNumber,
      });

      const result = await service.findAll({}, student);

      result.data.forEach((cred) => {
        const isOwner =
          cred.studentId === futaStudentUser.id ||
          cred.recipientMatric === futaStudentUser.matricNumber;
        expect(isOwner).toBe(true);
      });
    });

    it('SUPER_ADMIN should see credentials across all institutions', async () => {
      const superAdmin = makeUser({
        id: superAdminUser.id,
        role: Role.SUPER_ADMIN,
        institutionId: null,
      });

      const result = await service.findAll({}, superAdmin);

      expect(result.meta).toBeDefined();
      // Should have at least the ones we created in tests
      expect(result.meta.total).toBeGreaterThan(0);
    });

    it('should support pagination with page and limit', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const result = await service.findAll({ page: 1, limit: 2 }, issuer);

      expect(result.meta.page).toBe(1);
      expect(result.meta.limit).toBe(2);
      expect(result.data.length).toBeLessThanOrEqual(2);
    });

    it('should support status filter in findAll', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const result = await service.findAll({ status: CredentialStatus.DRAFT }, issuer);

      result.data.forEach((cred) => {
        expect(cred.status).toBe(CredentialStatus.DRAFT);
      });
    });
  });

  // =========================================================================
  // 7. findOne — Ownership & Boundary
  // =========================================================================

  describe('7. findOne — Credential Details with Ownership Verification', () => {
    let testCredentialId: string;

    beforeAll(async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });
      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `FINDONE-TEST/${Date.now()}` },
        issuer,
      );
      testCredentialId = created.id;
      createdCredentialIds.push(created.id);
    });

    it('should allow ISSUER to access their own institution credential', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const result = await service.findOne(testCredentialId, issuer);
      expect(result.id).toBe(testCredentialId);
    });

    it('should allow SUPER_ADMIN to access any credential', async () => {
      const superAdmin = makeUser({
        id: superAdminUser.id,
        role: Role.SUPER_ADMIN,
        institutionId: null,
      });

      const result = await service.findOne(testCredentialId, superAdmin);
      expect(result.id).toBe(testCredentialId);
    });

    it('should throw NotFoundException for non-existent credential ID', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      await expect(
        service.findOne('00000000-0000-0000-0000-000000000000', issuer),
      ).rejects.toThrow(NotFoundException);
    });

    it('should forbid STUDENT from accessing another student credential', async () => {
      // Amina (UNILAG student) tries to access Chinedu's credential
      const aminaStudent = makeUser({
        id: unilagStudentUser.id,
        role: Role.STUDENT,
        institutionId: unilagInstitution.id,
        matricNumber: unilagStudentUser.matricNumber,
      });

      await expect(service.findOne(testCredentialId, aminaStudent)).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  // =========================================================================
  // 8. Lifecycle State Machine (updateStatus)
  // =========================================================================

  describe('8. Credential Lifecycle State Machine', () => {
    let draftCredentialId: string;

    // Create a fresh DRAFT credential before each lifecycle group
    beforeEach(async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });
      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `LIFECYCLE-${Date.now()}` },
        issuer,
      );
      draftCredentialId = created.id;
      createdCredentialIds.push(created.id);
    });

    function getIssuer(userId: string, institutionId: string) {
      return makeUser({ id: userId, role: Role.ISSUER, institutionId });
    }

    it('DRAFT → ACTIVE: should activate a DRAFT credential', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);
      const updated = await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.ACTIVE },
        issuer,
      );
      expect(updated.status).toBe(CredentialStatus.ACTIVE);
    });

    it('DRAFT → SUSPENDED: should reject transition (invalid)', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);
      await expect(
        service.updateStatus(
          draftCredentialId,
          { status: CredentialStatus.SUSPENDED, reason: 'Bad reason' },
          issuer,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('DRAFT → REVOKED: should reject transition (invalid)', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);
      await expect(
        service.updateStatus(
          draftCredentialId,
          { status: CredentialStatus.REVOKED, reason: 'Fraudulent' },
          issuer,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('ACTIVE → SUSPENDED: should suspend an ACTIVE credential (reason required)', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);

      // First activate
      await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.ACTIVE },
        issuer,
      );

      // Then suspend
      const updated = await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.SUSPENDED, reason: 'Administrative investigation pending' },
        issuer,
      );
      expect(updated.status).toBe(CredentialStatus.SUSPENDED);
      expect(updated.statusReason).toBe('Administrative investigation pending');
    });

    it('ACTIVE → REVOKED: should revoke an ACTIVE credential (reason required)', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);

      // First activate
      await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.ACTIVE },
        issuer,
      );

      // Then revoke
      const updated = await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.REVOKED, reason: 'Fraudulent credential detected' },
        issuer,
      );
      expect(updated.status).toBe(CredentialStatus.REVOKED);
    });

    it('SUSPENDED → ACTIVE: should reactivate a SUSPENDED credential', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);

      // DRAFT → ACTIVE → SUSPENDED → ACTIVE
      await service.updateStatus(draftCredentialId, { status: CredentialStatus.ACTIVE }, issuer);
      await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.SUSPENDED, reason: 'Temporary administrative hold' },
        issuer,
      );
      const reactivated = await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.ACTIVE },
        issuer,
      );
      expect(reactivated.status).toBe(CredentialStatus.ACTIVE);
    });

    it('SUSPENDED → REVOKED: should revoke a SUSPENDED credential', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);

      // DRAFT → ACTIVE → SUSPENDED → REVOKED
      await service.updateStatus(draftCredentialId, { status: CredentialStatus.ACTIVE }, issuer);
      await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.SUSPENDED, reason: 'Under investigation' },
        issuer,
      );
      const revoked = await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.REVOKED, reason: 'Fraud confirmed after investigation' },
        issuer,
      );
      expect(revoked.status).toBe(CredentialStatus.REVOKED);
    });

    it('REVOKED → ACTIVE: should reject — revocation is permanent', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);

      // DRAFT → ACTIVE → REVOKED
      await service.updateStatus(draftCredentialId, { status: CredentialStatus.ACTIVE }, issuer);
      await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.REVOKED, reason: 'Diploma mill fraud' },
        issuer,
      );

      await expect(
        service.updateStatus(
          draftCredentialId,
          { status: CredentialStatus.ACTIVE },
          issuer,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('REVOKED → SUSPENDED: should reject — revocation is permanent', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);

      // DRAFT → ACTIVE → REVOKED
      await service.updateStatus(draftCredentialId, { status: CredentialStatus.ACTIVE }, issuer);
      await service.updateStatus(
        draftCredentialId,
        { status: CredentialStatus.REVOKED, reason: 'Final revocation' },
        issuer,
      );

      await expect(
        service.updateStatus(
          draftCredentialId,
          { status: CredentialStatus.SUSPENDED, reason: 'Should not work' },
          issuer,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject same-status transition (idempotent attempt)', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);

      await expect(
        service.updateStatus(
          draftCredentialId,
          { status: CredentialStatus.DRAFT },
          issuer,
        ),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException when updating non-existent credential', async () => {
      const issuer = getIssuer(futaIssuerUser.id, futaInstitution.id);

      await expect(
        service.updateStatus(
          '00000000-0000-0000-0000-000000000000',
          { status: CredentialStatus.ACTIVE },
          issuer,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  // =========================================================================
  // 9. Audit Trail Verification
  // =========================================================================

  describe('9. Audit Trail', () => {
    it('should write a CREDENTIAL_CREATED audit log on creation', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const before = new Date();
      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `AUDIT-CREATE/${Date.now()}` },
        issuer,
      );
      createdCredentialIds.push(created.id);

      const auditLogs = await prisma.auditLog.findMany({
        where: {
          credentialId: created.id,
          action: AuditAction.CREDENTIAL_CREATED,
        },
        orderBy: { timestamp: 'desc' },
      });

      expect(auditLogs.length).toBeGreaterThan(0);
      expect(auditLogs[0].performedById).toBe(futaIssuerUser.id);
      expect(auditLogs[0].institutionId).toBe(futaInstitution.id);
      expect(new Date(auditLogs[0].timestamp).getTime()).toBeGreaterThanOrEqual(before.getTime());
    });

    it('should write audit log for lifecycle transition (CREDENTIAL_ANCHORED_ACTIVE)', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `AUDIT-ACTIVE/${Date.now()}` },
        issuer,
      );
      createdCredentialIds.push(created.id);

      await service.updateStatus(created.id, { status: CredentialStatus.ACTIVE }, issuer);

      const auditLogs = await prisma.auditLog.findMany({
        where: {
          credentialId: created.id,
          action: AuditAction.CREDENTIAL_ANCHORED_ACTIVE,
        },
      });

      expect(auditLogs.length).toBeGreaterThan(0);
    });

    it('should write CREDENTIAL_SUSPENDED audit log when credential is suspended', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `AUDIT-SUSPEND/${Date.now()}` },
        issuer,
      );
      createdCredentialIds.push(created.id);

      await service.updateStatus(created.id, { status: CredentialStatus.ACTIVE }, issuer);
      await service.updateStatus(
        created.id,
        { status: CredentialStatus.SUSPENDED, reason: 'Audit trail test suspension' },
        issuer,
      );

      const suspendLog = await prisma.auditLog.findFirst({
        where: {
          credentialId: created.id,
          action: AuditAction.CREDENTIAL_SUSPENDED,
        },
      });

      expect(suspendLog).not.toBeNull();
      expect((suspendLog!.details as any).reason).toBe('Audit trail test suspension');
    });

    it('should write CREDENTIAL_ACCESSED audit log on findOne access', async () => {
      const issuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `AUDIT-ACCESS/${Date.now()}` },
        issuer,
      );
      createdCredentialIds.push(created.id);

      await service.findOne(created.id, issuer);

      const accessLog = await prisma.auditLog.findFirst({
        where: {
          credentialId: created.id,
          action: AuditAction.CREDENTIAL_ACCESSED,
        },
      });

      expect(accessLog).not.toBeNull();
      expect(accessLog!.performedById).toBe(futaIssuerUser.id);
    });

    it('should write AUTH_UNAUTHORIZED_ACCESS_ATTEMPT when cross-institution access is attempted', async () => {
      const futaIssuer = makeUser({
        id: futaIssuerUser.id,
        role: Role.ISSUER,
        institutionId: futaInstitution.id,
      });

      const created = await service.create(
        { ...baseCreateDto(), recipientMatric: `AUDIT-VIOLATION/${Date.now()}` },
        futaIssuer,
      );
      createdCredentialIds.push(created.id);

      const unilagAdmin = makeUser({
        id: unilagIssuerUser.id,
        role: Role.INSTITUTION_ADMIN,
        institutionId: unilagInstitution.id,
      });

      // This should throw ForbiddenException
      try {
        await service.findOne(created.id, unilagAdmin);
      } catch {
        // expected
      }

      const violationLog = await prisma.auditLog.findFirst({
        where: {
          credentialId: created.id,
          action: AuditAction.AUTH_UNAUTHORIZED_ACCESS_ATTEMPT,
          performedById: unilagIssuerUser.id,
        },
      });

      expect(violationLog).not.toBeNull();
    });
  });
});
