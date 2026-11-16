import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateIssuerProfileDto } from './dto/create-issuer-profile.dto';
import { UpdateIssuerProfileDto } from './dto/update-issuer-profile.dto';
import { SubmitVerificationDto } from './dto/submit-verification.dto';
import { ReviewVerificationDto } from './dto/review-verification.dto';
import {
  IssuerCategory,
  IssuerTrustTier,
  VerificationReviewStatus,
  AuditAction,
  Role,
} from '@prisma/client';
import * as crypto from 'crypto';

export interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class IssuersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Helper: Generate a unique URL slug from a display name
   */
  private async generateUniqueSlug(displayName: string, requestedSlug?: string): Promise<string> {
    const baseSlug = (requestedSlug || displayName)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'issuer';

    let candidate = baseSlug;
    let attempts = 0;

    while (attempts < 10) {
      const exists = await this.prisma.issuerProfile.findUnique({
        where: { slug: candidate },
        select: { id: true },
      });

      if (!exists) {
        return candidate;
      }

      const randomSuffix = crypto.randomBytes(2).toString('hex');
      candidate = `${baseSlug}-${randomSuffix}`;
      attempts++;
    }

    return `${baseSlug}-${Date.now()}`;
  }

  /**
   * Resolve an issuer profile for an authenticated user (individual or organization team member)
   */
  async resolveUserProfile(userId: string, institutionId?: string | null) {
    if (institutionId) {
      const orgProfile = await this.prisma.issuerProfile.findFirst({
        where: { institutionId },
        include: {
          institution: {
            select: { id: true, name: true, code: true, issuerAddress: true },
          },
        },
      });
      if (orgProfile) return orgProfile;
    }

    const individualProfile = await this.prisma.issuerProfile.findFirst({
      where: { userId },
      include: {
        user: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });

    return individualProfile;
  }

  /**
   * Create an Issuer Profile (ORGANISATION or INDIVIDUAL)
   */
  async createProfile(
    userId: string,
    userRole: string,
    institutionId: string | null | undefined,
    dto: CreateIssuerProfileDto,
    meta?: RequestMeta,
  ) {
    const existing = await this.resolveUserProfile(userId, institutionId);
    if (existing) {
      throw new ConflictException('An Issuer Profile is already associated with this account or institution');
    }

    const slug = await this.generateUniqueSlug(dto.displayName, dto.slug);

    let linkedInstitutionId: string | null = null;
    let linkedUserId: string | null = null;

    if (dto.category === IssuerCategory.ORGANISATION) {
      if (institutionId) {
        linkedInstitutionId = institutionId;
      } else {
        // Create an associated institution container if not already assigned
        const codeCandidate = dto.displayName
          .replace(/[^a-zA-Z0-9]/g, '')
          .slice(0, 8)
          .toUpperCase() || 'ORG';
        const uniqueCode = `${codeCandidate}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
        const placeholderAddress = `0x${crypto.randomBytes(20).toString('hex')}`;

        const createdInst = await this.prisma.institution.create({
          data: {
            name: dto.displayName,
            code: uniqueCode,
            issuerAddress: placeholderAddress,
            website: dto.website,
            logoUrl: dto.logoUrl,
          },
        });

        linkedInstitutionId = createdInst.id;

        // Associate user to this new institution
        await this.prisma.user.update({
          where: { id: userId },
          data: { institutionId: createdInst.id },
        });
      }
    } else {
      // INDIVIDUAL issuer
      linkedUserId = userId;
    }

    const profile = await this.prisma.issuerProfile.create({
      data: {
        category: dto.category,
        displayName: dto.displayName,
        slug,
        description: dto.description,
        logoUrl: dto.logoUrl,
        signatureUrl: dto.signatureUrl,
        contactEmail: dto.contactEmail,
        contactPhone: dto.contactPhone,
        country: dto.country || 'Nigeria',
        state: dto.state,
        city: dto.city,
        website: dto.website,
        trustTier: IssuerTrustTier.TIER_0_REGISTERED,
        verificationStatus: VerificationReviewStatus.NOT_SUBMITTED,
        institutionId: linkedInstitutionId,
        userId: linkedUserId,
        isActive: true,
      },
    });

    await this.auditService.log({
      action: AuditAction.ISSUER_PROFILE_CREATED,
      performedById: userId,
      institutionId: linkedInstitutionId ?? undefined,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        issuerProfileId: profile.id,
        category: profile.category,
        displayName: profile.displayName,
        slug: profile.slug,
        trustTier: profile.trustTier,
      },
    });

    return profile;
  }

  /**
   * Get the current authenticated user's issuer profile
   */
  async getMyProfile(userId: string, institutionId?: string | null) {
    const profile = await this.resolveUserProfile(userId, institutionId);
    if (!profile) {
      throw new NotFoundException('No Issuer Profile found for this account. Please create your profile first.');
    }

    const verificationHistory = await this.prisma.issuerVerification.findMany({
      where: { issuerProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return {
      ...profile,
      verificationHistory,
    };
  }

  /**
   * Update the current authenticated user's issuer profile
   */
  async updateMyProfile(
    userId: string,
    institutionId: string | null | undefined,
    dto: UpdateIssuerProfileDto,
    meta?: RequestMeta,
  ) {
    const profile = await this.resolveUserProfile(userId, institutionId);
    if (!profile) {
      throw new NotFoundException('No Issuer Profile found to update.');
    }

    const updated = await this.prisma.issuerProfile.update({
      where: { id: profile.id },
      data: {
        displayName: dto.displayName ?? profile.displayName,
        description: dto.description ?? profile.description,
        logoUrl: dto.logoUrl ?? profile.logoUrl,
        signatureUrl: dto.signatureUrl ?? profile.signatureUrl,
        contactEmail: dto.contactEmail ?? profile.contactEmail,
        contactPhone: dto.contactPhone ?? profile.contactPhone,
        country: dto.country ?? profile.country,
        state: dto.state ?? profile.state,
        city: dto.city ?? profile.city,
        website: dto.website ?? profile.website,
      },
    });

    await this.auditService.log({
      action: AuditAction.ISSUER_PROFILE_UPDATED,
      performedById: userId,
      institutionId: profile.institutionId ?? undefined,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        issuerProfileId: profile.id,
        changes: dto,
      },
    });

    return updated;
  }

  /**
   * Public-facing profile retrieval by ID or unique slug
   */
  async getPublicProfile(idOrSlug: string) {
    const profile = await this.prisma.issuerProfile.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
        isActive: true,
      },
      select: {
        id: true,
        category: true,
        displayName: true,
        slug: true,
        description: true,
        logoUrl: true,
        country: true,
        state: true,
        city: true,
        website: true,
        trustTier: true,
        verificationStatus: true,
        createdAt: true,
        institution: {
          select: {
            code: true,
            name: true,
            issuerAddress: true,
          },
        },
      },
    });

    if (!profile) {
      throw new NotFoundException(`Issuer profile '${idOrSlug}' not found`);
    }

    const trustTierExplanations: Record<IssuerTrustTier, string> = {
      [IssuerTrustTier.TIER_0_REGISTERED]:
        'Registered Issuer: Identity not independently verified. Credentials reflect the issuer assertion.',
      [IssuerTrustTier.TIER_1_IDENTITY_VERIFIED]:
        'Identity Verified: Individual or business legal identity documentation has been checked and verified.',
      [IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED]:
        'Organization Verified: Official corporate registry, tax identification, and operational documentation reviewed.',
    };

    return {
      ...profile,
      trustTierDescription: trustTierExplanations[profile.trustTier],
      isIdentityVerified: profile.trustTier !== IssuerTrustTier.TIER_0_REGISTERED,
    };
  }

  /**
   * Submit document verification for Tier 1 or Tier 2
   */
  async submitVerification(
    userId: string,
    institutionId: string | null | undefined,
    dto: SubmitVerificationDto,
    meta?: RequestMeta,
  ) {
    const profile = await this.resolveUserProfile(userId, institutionId);
    if (!profile) {
      throw new NotFoundException('Issuer Profile must be created before submitting verification.');
    }

    // Check for pending review
    const pending = await this.prisma.issuerVerification.findFirst({
      where: {
        issuerProfileId: profile.id,
        status: VerificationReviewStatus.PENDING_REVIEW,
      },
    });

    if (pending) {
      throw new ConflictException(
        'A verification submission is already pending administrative review. Please await evaluation before submitting additional documents.',
      );
    }

    const verification = await this.prisma.issuerVerification.create({
      data: {
        issuerProfileId: profile.id,
        submittedTier: dto.submittedTier,
        documentType: dto.documentType,
        documentUrl: dto.documentUrl,
        documentMetadata: dto.documentMetadata ?? {},
        notes: dto.notes,
        status: VerificationReviewStatus.PENDING_REVIEW,
      },
    });

    await this.prisma.issuerProfile.update({
      where: { id: profile.id },
      data: { verificationStatus: VerificationReviewStatus.PENDING_REVIEW },
    });

    await this.auditService.log({
      action: AuditAction.ISSUER_VERIFICATION_SUBMITTED,
      performedById: userId,
      institutionId: profile.institutionId ?? undefined,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        issuerProfileId: profile.id,
        verificationId: verification.id,
        submittedTier: dto.submittedTier,
        documentType: dto.documentType,
      },
    });

    return verification;
  }

  /**
   * Retrieve verification submission history for the issuer
   */
  async getVerificationHistory(userId: string, institutionId?: string | null) {
    const profile = await this.resolveUserProfile(userId, institutionId);
    if (!profile) {
      throw new NotFoundException('Issuer Profile not found.');
    }

    return this.prisma.issuerVerification.findMany({
      where: { issuerProfileId: profile.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Admin: List all pending verification submissions across the platform
   */
  async listPendingVerifications() {
    return this.prisma.issuerVerification.findMany({
      where: { status: VerificationReviewStatus.PENDING_REVIEW },
      include: {
        issuerProfile: {
          select: {
            id: true,
            displayName: true,
            slug: true,
            category: true,
            trustTier: true,
            contactEmail: true,
            country: true,
            website: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  /**
   * Admin: Review and decide on a verification submission (APPROVE, REJECT, SUSPEND, REINSTATE)
   */
  async reviewVerification(
    verificationId: string,
    reviewerUserId: string,
    dto: ReviewVerificationDto,
    meta?: RequestMeta,
  ) {
    const submission = await this.prisma.issuerVerification.findUnique({
      where: { id: verificationId },
      include: { issuerProfile: true },
    });

    if (!submission) {
      throw new NotFoundException(`Verification submission '${verificationId}' not found`);
    }

    const { issuerProfile } = submission;

    if (dto.action === 'APPROVE') {
      const updatedSubmission = await this.prisma.issuerVerification.update({
        where: { id: verificationId },
        data: {
          status: VerificationReviewStatus.APPROVED,
          reviewerUserId,
          reviewedAt: new Date(),
          notes: dto.notes,
        },
      });

      await this.prisma.issuerProfile.update({
        where: { id: issuerProfile.id },
        data: {
          trustTier: submission.submittedTier,
          verificationStatus: VerificationReviewStatus.APPROVED,
        },
      });

      await this.auditService.log({
        action: AuditAction.ISSUER_VERIFICATION_APPROVED,
        performedById: reviewerUserId,
        institutionId: issuerProfile.institutionId ?? undefined,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          issuerProfileId: issuerProfile.id,
          verificationId,
          approvedTier: submission.submittedTier,
          notes: dto.notes,
        },
      });

      return updatedSubmission;
    }

    if (dto.action === 'REJECT') {
      const updatedSubmission = await this.prisma.issuerVerification.update({
        where: { id: verificationId },
        data: {
          status: VerificationReviewStatus.REJECTED,
          rejectionReason: dto.rejectionReason,
          reviewerUserId,
          reviewedAt: new Date(),
          notes: dto.notes,
        },
      });

      await this.prisma.issuerProfile.update({
        where: { id: issuerProfile.id },
        data: {
          verificationStatus: VerificationReviewStatus.REJECTED,
        },
      });

      await this.auditService.log({
        action: AuditAction.ISSUER_VERIFICATION_REJECTED,
        performedById: reviewerUserId,
        institutionId: issuerProfile.institutionId ?? undefined,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          issuerProfileId: issuerProfile.id,
          verificationId,
          rejectionReason: dto.rejectionReason,
        },
      });

      return updatedSubmission;
    }

    if (dto.action === 'SUSPEND') {
      await this.prisma.issuerProfile.update({
        where: { id: issuerProfile.id },
        data: {
          trustTier: IssuerTrustTier.TIER_0_REGISTERED,
          verificationStatus: VerificationReviewStatus.SUSPENDED,
        },
      });

      await this.auditService.log({
        action: AuditAction.ISSUER_VERIFICATION_SUSPENDED,
        performedById: reviewerUserId,
        institutionId: issuerProfile.institutionId ?? undefined,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          issuerProfileId: issuerProfile.id,
          reason: dto.rejectionReason || dto.notes || 'Suspended by compliance admin',
        },
      });

      return { message: `Issuer '${issuerProfile.displayName}' has been suspended to Tier 0.` };
    }

    if (dto.action === 'REINSTATE') {
      await this.prisma.issuerProfile.update({
        where: { id: issuerProfile.id },
        data: {
          trustTier: submission.submittedTier || IssuerTrustTier.TIER_1_IDENTITY_VERIFIED,
          verificationStatus: VerificationReviewStatus.APPROVED,
        },
      });

      await this.auditService.log({
        action: AuditAction.ISSUER_VERIFICATION_REINSTATED,
        performedById: reviewerUserId,
        institutionId: issuerProfile.institutionId ?? undefined,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          issuerProfileId: issuerProfile.id,
          reinstatedTier: submission.submittedTier,
          notes: dto.notes,
        },
      });

      return { message: `Issuer '${issuerProfile.displayName}' has been reinstated.` };
    }

    throw new BadRequestException(`Unknown review action: ${dto.action}`);
  }
}
