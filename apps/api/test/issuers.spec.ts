import { IssuersService } from '../src/modules/issuers/issuers.service';
import {
  IssuerCategory,
  IssuerTrustTier,
  VerificationReviewStatus,
  AuditAction,
} from '@prisma/client';
import { BadRequestException, ConflictException } from '@nestjs/common';

describe('IssuersService (Unit Tests)', () => {
  let service: IssuersService;
  let mockPrisma: any;
  let mockAudit: any;

  beforeEach(() => {
    mockPrisma = {
      issuerProfile: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      issuerVerification: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      institution: {
        create: jest.fn(),
        findUnique: jest.fn(),
      },
      user: {
        update: jest.fn(),
      },
    };

    mockAudit = {
      log: jest.fn().mockResolvedValue(null),
    };

    service = new IssuersService(mockPrisma as any, mockAudit as any);
  });

  describe('createProfile', () => {
    it('should create an individual issuer profile with Tier 0 and generate a unique slug', async () => {
      mockPrisma.issuerProfile.findFirst.mockResolvedValue(null);
      mockPrisma.issuerProfile.findUnique.mockResolvedValue(null);
      mockPrisma.issuerProfile.create.mockImplementation(({ data }: any) => ({
        id: 'prof-123',
        ...data,
      }));

      const dto = {
        category: IssuerCategory.INDIVIDUAL,
        displayName: 'Dr. Jane Doe',
        contactEmail: 'jane@example.com',
        country: 'Nigeria',
      };

      const result = await service.createProfile('user-1', 'ISSUER', null, dto);

      expect(result.displayName).toBe('Dr. Jane Doe');
      expect(result.category).toBe(IssuerCategory.INDIVIDUAL);
      expect(result.trustTier).toBe(IssuerTrustTier.TIER_0_REGISTERED);
      expect(result.verificationStatus).toBe(VerificationReviewStatus.NOT_SUBMITTED);
      expect(result.slug).toBe('dr-jane-doe');
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.ISSUER_PROFILE_CREATED,
        }),
      );
    });

    it('should throw ConflictException if profile already exists', async () => {
      mockPrisma.issuerProfile.findFirst.mockResolvedValue({ id: 'existing-id' });

      await expect(
        service.createProfile('user-1', 'ISSUER', null, {
          category: IssuerCategory.INDIVIDUAL,
          displayName: 'Test',
          contactEmail: 'test@example.com',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('getPublicProfile', () => {
    it('should return public profile with trust tier description disclaimer', async () => {
      mockPrisma.issuerProfile.findFirst.mockResolvedValue({
        id: 'prof-1',
        category: IssuerCategory.ORGANISATION,
        displayName: 'Tech Academy',
        slug: 'tech-academy',
        description: 'Code bootcamp',
        trustTier: IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED,
        verificationStatus: VerificationReviewStatus.APPROVED,
        isActive: true,
      });

      const result = await service.getPublicProfile('tech-academy');

      expect(result.displayName).toBe('Tech Academy');
      expect(result.trustTier).toBe(IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED);
      expect(result.isIdentityVerified).toBe(true);
      expect(result.trustTierDescription).toContain('Organization Verified');
    });
  });

  describe('submitVerification', () => {
    it('should submit verification documents and set status to PENDING_REVIEW', async () => {
      mockPrisma.issuerProfile.findFirst.mockResolvedValue({
        id: 'prof-1',
        institutionId: null,
      });
      mockPrisma.issuerVerification.findFirst.mockResolvedValue(null);
      mockPrisma.issuerVerification.create.mockResolvedValue({
        id: 'verif-1',
        issuerProfileId: 'prof-1',
        submittedTier: IssuerTrustTier.TIER_1_IDENTITY_VERIFIED,
        documentType: 'NATIONAL_ID',
        status: VerificationReviewStatus.PENDING_REVIEW,
      });

      const result = await service.submitVerification('user-1', null, {
        submittedTier: IssuerTrustTier.TIER_1_IDENTITY_VERIFIED,
        documentType: 'NATIONAL_ID',
        documentUrl: 'https://cdn.vericred.org/id.pdf',
      });

      expect(result.status).toBe(VerificationReviewStatus.PENDING_REVIEW);
      expect(mockPrisma.issuerProfile.update).toHaveBeenCalledWith({
        where: { id: 'prof-1' },
        data: { verificationStatus: VerificationReviewStatus.PENDING_REVIEW },
      });
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.ISSUER_VERIFICATION_SUBMITTED,
        }),
      );
    });

    it('should reject submission if one is already pending review', async () => {
      mockPrisma.issuerProfile.findFirst.mockResolvedValue({ id: 'prof-1' });
      mockPrisma.issuerVerification.findFirst.mockResolvedValue({
        id: 'already-pending',
        status: VerificationReviewStatus.PENDING_REVIEW,
      });

      await expect(
        service.submitVerification('user-1', null, {
          submittedTier: IssuerTrustTier.TIER_1_IDENTITY_VERIFIED,
          documentType: 'PASSPORT',
          documentUrl: 'https://cdn.vericred.org/pass.pdf',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('reviewVerification', () => {
    it('should upgrade trust tier and set status to APPROVED on administrative approval', async () => {
      mockPrisma.issuerVerification.findUnique.mockResolvedValue({
        id: 'verif-1',
        submittedTier: IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED,
        issuerProfile: {
          id: 'prof-1',
          displayName: 'Lagos Coding School',
          institutionId: 'inst-1',
        },
      });

      mockPrisma.issuerVerification.update.mockResolvedValue({
        id: 'verif-1',
        status: VerificationReviewStatus.APPROVED,
      });

      const result = (await service.reviewVerification('verif-1', 'admin-user', {
        action: 'APPROVE',
        notes: 'CAC documents validated successfully',
      })) as any;

      expect(result.status).toBe(VerificationReviewStatus.APPROVED);
      expect(mockPrisma.issuerProfile.update).toHaveBeenCalledWith({
        where: { id: 'prof-1' },
        data: {
          trustTier: IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED,
          verificationStatus: VerificationReviewStatus.APPROVED,
        },
      });
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.ISSUER_VERIFICATION_APPROVED,
        }),
      );
    });

    it('should mark submission REJECTED with rejection reason', async () => {
      mockPrisma.issuerVerification.findUnique.mockResolvedValue({
        id: 'verif-1',
        submittedTier: IssuerTrustTier.TIER_1_IDENTITY_VERIFIED,
        issuerProfile: {
          id: 'prof-1',
          displayName: 'John Instructor',
        },
      });

      mockPrisma.issuerVerification.update.mockResolvedValue({
        id: 'verif-1',
        status: VerificationReviewStatus.REJECTED,
        rejectionReason: 'Document image was illegible',
      });

      const result = (await service.reviewVerification('verif-1', 'admin-user', {
        action: 'REJECT',
        rejectionReason: 'Document image was illegible',
      })) as any;

      expect(result.status).toBe(VerificationReviewStatus.REJECTED);
      expect(mockPrisma.issuerProfile.update).toHaveBeenCalledWith({
        where: { id: 'prof-1' },
        data: {
          verificationStatus: VerificationReviewStatus.REJECTED,
        },
      });
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.ISSUER_VERIFICATION_REJECTED,
        }),
      );
    });

    it('should suspend issuer to Tier 0 on SUSPEND action', async () => {
      mockPrisma.issuerVerification.findUnique.mockResolvedValue({
        id: 'verif-1',
        issuerProfile: {
          id: 'prof-1',
          displayName: 'Suspended Org',
        },
      });

      const result = (await service.reviewVerification('verif-1', 'admin-user', {
        action: 'SUSPEND',
        notes: 'Investigation ongoing',
      })) as { message: string };

      expect(result.message).toContain('suspended');
      expect(mockPrisma.issuerProfile.update).toHaveBeenCalledWith({
        where: { id: 'prof-1' },
        data: {
          trustTier: IssuerTrustTier.TIER_0_REGISTERED,
          verificationStatus: VerificationReviewStatus.SUSPENDED,
        },
      });
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.ISSUER_VERIFICATION_SUSPENDED,
        }),
      );
    });
  });
});
