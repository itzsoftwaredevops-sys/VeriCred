import { Test, TestingModule } from '@nestjs/testing';
import { CredentialsService } from '../src/modules/credentials/credentials.service';
import { CertificatePdfService } from '../src/modules/credentials/certificate-pdf.service';
import { PrismaService } from '../src/prisma/prisma.service';
import { AuditService } from '../src/modules/audit/audit.service';
import { BlockchainService } from '../src/modules/blockchain/blockchain.service';
import { Role, CredentialStatus, CreditLedgerAction } from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('CredentialsService - Phase 6: Commercial Certificate Issuance & PDF Generation', () => {
  let service: CredentialsService;
  let pdfService: CertificatePdfService;
  let prisma: any;
  let auditService: any;
  let blockchainService: any;

  const mockUser: any = {
    id: 'user-issuer-uuid',
    email: 'instructor@techacademy.ng',
    role: Role.ISSUER,
    institutionId: 'inst-tech-academy',
  };

  const mockIssuerProfile: any = {
    id: 'profile-tech-academy',
    displayName: 'Tech Academy Nigeria',
    slug: 'tech-academy',
    creditAccount: {
      id: 'acc-uuid-1',
      issuerProfileId: 'profile-tech-academy',
      balance: 15,
      lifetimeGranted: 20,
      lifetimeUsed: 5,
    },
  };

  const mockCourse: any = {
    id: 'course-uuid-1',
    issuerProfileId: 'profile-tech-academy',
    title: 'Full Stack Web3 & Smart Contracts',
    code: 'BC-201',
    category: 'PROFESSIONAL_CERTIFICATION',
    templateId: 'tmpl-uuid-1',
    template: {
      id: 'tmpl-uuid-1',
      versions: [
        {
          id: 'version-uuid-1',
          templateId: 'tmpl-uuid-1',
          versionNumber: 1,
          layoutConfig: { nodes: [] },
        },
      ],
    },
  };

  beforeEach(async () => {
    prisma = {
      issuerProfile: {
        findUnique: jest.fn().mockImplementation(({ where }) => {
          if (where.institutionId === 'inst-tech-academy' || where.userId === 'user-issuer-uuid') {
            return Promise.resolve(mockIssuerProfile);
          }
          return Promise.resolve(null);
        }),
      },
      course: {
        findUnique: jest.fn().mockImplementation(({ where }) => {
          if (where.id === 'course-uuid-1') return Promise.resolve(mockCourse);
          return Promise.resolve(null);
        }),
      },
      institution: {
        findFirst: jest.fn().mockResolvedValue({ id: 'inst-tech-academy', code: 'TECH', name: 'Tech Academy' }),
      },
      credential: {
        findUnique: jest.fn().mockResolvedValue(null),
        findFirst: jest.fn().mockImplementation(({ where }) => {
          if (where.OR) {
            return Promise.resolve({
              id: 'cred-uuid-1',
              credentialNumber: 'VC-2026-TECH-001',
              title: 'Full Stack Web3 & Smart Contracts',
              recipientName: 'Chinedu Eze',
              degreeClass: 'Distinction',
              canonicalHash: '0x1234567890abcdef',
              createdAt: new Date(),
              graduationDate: new Date(),
              issuerProfile: mockIssuerProfile,
              institution: { name: 'Tech Academy' },
              templateVersion: { layoutConfig: {} },
            });
          }
          return Promise.resolve(null);
        }),
        create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ ...data, id: 'cred-uuid-1' })),
      },
      creditAccount: {
        update: jest.fn().mockResolvedValue({}),
      },
      creditLedgerEntry: {
        create: jest.fn().mockResolvedValue({}),
      },
      $transaction: jest.fn().mockImplementation(async (cb) => cb(prisma)),
    };

    auditService = {
      log: jest.fn().mockResolvedValue({}),
    };

    blockchainService = {
      anchorCredential: jest.fn().mockResolvedValue({}),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CredentialsService,
        CertificatePdfService,
        { provide: PrismaService, useValue: prisma },
        { provide: AuditService, useValue: auditService },
        { provide: BlockchainService, useValue: blockchainService },
      ],
    }).compile();

    service = module.get<CredentialsService>(CredentialsService);
    pdfService = module.get<CertificatePdfService>(CertificatePdfService);
  });

  describe('issueCourseCertificate', () => {
    it('should successfully issue course certificate, deduct 1 credit, and record ledger entry', async () => {
      const dto = {
        courseId: 'course-uuid-1',
        recipientName: 'Chinedu Eze',
        recipientEmail: 'chinedu@example.com',
        completionDate: '2026-11-18',
        grade: 'Distinction',
      };

      const result = await service.issueCourseCertificate(dto, mockUser);

      expect(result).toBeDefined();
      expect(result.recipientName).toBe('Chinedu Eze');
      expect(result.status).toBe(CredentialStatus.ACTIVE);
      expect(result.canonicalHash).toMatch(/^0x[a-f0-9]{64}$/);
      expect(prisma.creditAccount.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ balance: 14 }),
        }),
      );
      expect(prisma.creditLedgerEntry.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            amount: -1,
            action: CreditLedgerAction.ISSUANCE_DEDUCTION,
          }),
        }),
      );
    });

    it('should reject issuance if credit balance is 0', async () => {
      prisma.issuerProfile.findUnique.mockResolvedValueOnce({
        ...mockIssuerProfile,
        creditAccount: { ...mockIssuerProfile.creditAccount, balance: 0 },
      });

      const dto = {
        courseId: 'course-uuid-1',
        recipientName: 'Chinedu Eze',
        recipientEmail: 'chinedu@example.com',
        completionDate: '2026-11-18',
      };

      await expect(service.issueCourseCertificate(dto, mockUser)).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if course does not exist', async () => {
      const dto = {
        courseId: 'non-existent-course',
        recipientName: 'Chinedu Eze',
        recipientEmail: 'chinedu@example.com',
        completionDate: '2026-11-18',
      };

      await expect(service.issueCourseCertificate(dto, mockUser)).rejects.toThrow(NotFoundException);
    });
  });

  describe('CertificatePdfService', () => {
    it('should generate a valid PDF buffer with embedded QR verification code', async () => {
      const pdfBuffer = await pdfService.generateCertificatePdf({
        credentialNumber: 'VC-2026-TECH-001',
        recipientName: 'Chinedu Eze',
        courseTitle: 'Full Stack Web3',
        issuerDisplayName: 'Tech Academy Nigeria',
        issueDate: '2026-11-18',
        completionDate: '2026-11-18',
        grade: 'Distinction',
        canonicalHash: '0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
        verificationUrl: 'https://vericred.org/verify/VC-2026-TECH-001',
      });

      expect(pdfBuffer).toBeInstanceOf(Buffer);
      expect(pdfBuffer.length).toBeGreaterThan(1000);
      // Valid PDF magic header check: %PDF
      expect(pdfBuffer.toString('utf-8', 0, 5)).toContain('%PDF-');
    });
  });
});
