import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateCredentialDto } from './dto/create-credential.dto';
import { UpdateCredentialStatusDto } from './dto/update-credential-status.dto';
import { QueryCredentialDto } from './dto/query-credential.dto';
import { AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { Role, CredentialStatus, AuditAction, Prisma } from '@prisma/client';
import { CanonicalCredentialPayload } from '@vericred/shared-types';
import { computeCredentialFingerprint } from '../../common/utils/canonicalizer.util';
import * as crypto from 'crypto';

import { BlockchainService } from '../blockchain/blockchain.service';

import { IssueCourseCertificateDto } from './dto/issue-course-certificate.dto';
import { CertificatePdfService } from './certificate-pdf.service';
import { CreditLedgerAction } from '@prisma/client';

export interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class CredentialsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly blockchainService: BlockchainService,
    private readonly pdfService: CertificatePdfService,
  ) {}

  /**
   * 1. Create / Draft Credential
   * Enforces institution boundaries, generates deterministic RFC 8785 SHA-256 fingerprint,
   * stores credential in DRAFT state without blockchain broadcasting.
   */
  async create(
    dto: CreateCredentialDto,
    currentUser: AuthenticatedUser,
    meta?: RequestMeta,
  ) {
    // Determine institution
    let institutionId: string;

    if (currentUser.role === Role.SUPER_ADMIN) {
      if (!dto.institutionCode) {
        throw new BadRequestException('Institution code is required when creating credential as SuperAdmin');
      }
      const inst = await this.prisma.institution.findUnique({
        where: { code: dto.institutionCode },
      });
      if (!inst || !inst.isActive) {
        throw new NotFoundException(`Active institution with code '${dto.institutionCode}' not found`);
      }
      institutionId = inst.id;
    } else {
      if (!currentUser.institutionId) {
        throw new ForbiddenException('User is not associated with an institution');
      }
      institutionId = currentUser.institutionId;
    }

    const institution = await this.prisma.institution.findUnique({
      where: { id: institutionId },
    });
    if (!institution || !institution.isActive) {
      throw new NotFoundException('Institution not found or inactive');
    }

    // Generate unique UUIDv4 credential ID
    const credentialId = crypto.randomUUID();

    // Generate unique Certificate Number: VC-{GradYear}-{InstCode}-{Random6Hex}
    const gradYear = dto.graduationDate.substring(0, 4);
    let credentialNumber = '';
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 5) {
      attempts++;
      const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
      credentialNumber = `VC-${gradYear}-${institution.code}-${randomSuffix}`;

      const existing = await this.prisma.credential.findUnique({
        where: { credentialNumber },
      });
      if (!existing) {
        isUnique = true;
      }
    }

    if (!isUnique) {
      throw new ConflictException('Failed to generate unique credential number. Please retry.');
    }

    // Normalize PII fields server-side (defense-in-depth: DTO Transform may not run in all call paths)
    const normalizedMatric = dto.recipientMatric.trim().toUpperCase();
    const normalizedEmail = dto.recipientEmail.trim().toLowerCase();
    const normalizedName = dto.recipientName.trim();

    // Try to link existing student in database if matching matricNumber
    const existingStudent = await this.prisma.user.findFirst({
      where: {
        matricNumber: normalizedMatric,
        institutionId: institution.id,
      },
    });

    // Build the pure Canonical Credential Payload (Zero mutable/internal DB fields)
    const canonicalPayload: CanonicalCredentialPayload = {
      credentialId,
      credentialNumber,
      institutionCode: institution.code,
      institutionIssuerAddress: institution.issuerAddress,
      recipientName: normalizedName,
      recipientMatric: normalizedMatric,
      degreeTitle: dto.title,
      degreeClass: dto.degreeClass,
      graduationDate: dto.graduationDate,
      major: dto.major,
    };

    // Deterministically canonicalize and compute 32-byte SHA-256 fingerprint
    const { fingerprint, canonicalJson } = computeCredentialFingerprint(canonicalPayload);

    // Persist to database in DRAFT state (zero-PII on-chain, PII off-chain)
    const credential = await this.prisma.credential.create({
      data: {
        id: credentialId,
        credentialNumber,
        title: dto.title.trim(),
        recipientName: normalizedName,
        recipientMatric: normalizedMatric,
        recipientEmail: normalizedEmail,
        graduationDate: new Date(dto.graduationDate),
        degreeClass: dto.degreeClass.trim(),
        major: dto.major.trim(),
        gpa: dto.gpa,
        metadata: dto.metadata as Prisma.InputJsonValue,
        canonicalHash: fingerprint,
        status: CredentialStatus.DRAFT,
        institutionId: institution.id,
        issuerId: currentUser.id,
        studentId: existingStudent?.id,
      },
      include: {
        institution: {
          select: { id: true, name: true, code: true, issuerAddress: true },
        },
        issuer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });

    // Write audit log
    await this.auditService.log({
      action: AuditAction.CREDENTIAL_CREATED,
      performedById: currentUser.id,
      institutionId: institution.id,
      credentialId: credential.id,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        credentialNumber: credential.credentialNumber,
        canonicalHash: fingerprint,
        status: credential.status,
      },
    });

    return {
      ...credential,
      canonicalPayload,
    };
  }

  /**
   * 2. Query / List Credentials with strict RBAC and Tenant Isolation
   */
  async findAll(query: QueryCredentialDto, currentUser: AuthenticatedUser) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.CredentialWhereInput = {};

    // RBAC & Tenant Scoping
    if (currentUser.role === Role.SUPER_ADMIN) {
      // Super admin can access all credentials across institutions
    } else if (
      currentUser.role === Role.INSTITUTION_ADMIN ||
      currentUser.role === Role.ISSUER
    ) {
      // Must be scoped strictly to user's affiliated institution
      where.institutionId = currentUser.institutionId || 'unassigned';
    } else if (currentUser.role === Role.STUDENT) {
      // Students can only see their own credentials
      where.OR = [
        { studentId: currentUser.id },
        ...(currentUser.matricNumber
          ? [{ recipientMatric: currentUser.matricNumber }]
          : []),
      ];
    }

    // Optional filters
    if (query.status) {
      where.status = query.status;
    }
    if (query.recipientMatric) {
      where.recipientMatric = query.recipientMatric;
    }
    if (query.search) {
      where.AND = [
        {
          OR: [
            { recipientName: { contains: query.search, mode: 'insensitive' } },
            { recipientMatric: { contains: query.search, mode: 'insensitive' } },
            { credentialNumber: { contains: query.search, mode: 'insensitive' } },
            { title: { contains: query.search, mode: 'insensitive' } },
          ],
        },
      ];
    }

    const [total, credentials] = await Promise.all([
      this.prisma.credential.count({ where }),
      this.prisma.credential.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          institution: {
            select: { id: true, name: true, code: true, issuerAddress: true },
          },
          issuer: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      }),
    ]);

    return {
      data: credentials,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get Aggregated Credential Statistics Scoped to Current Role
   */
  async getStats(currentUser: AuthenticatedUser) {
    const where: Prisma.CredentialWhereInput = {};

    if (currentUser.role === Role.SUPER_ADMIN) {
      // Platform-wide metrics
    } else if (currentUser.role === Role.INSTITUTION_ADMIN || currentUser.role === Role.ISSUER) {
      where.institutionId = currentUser.institutionId ?? 'unassigned';
    } else if (currentUser.role === Role.STUDENT) {
      where.OR = [
        { studentId: currentUser.id },
        { recipientEmail: currentUser.email },
        ...(currentUser.matricNumber ? [{ recipientMatric: currentUser.matricNumber }] : []),
      ];
    }

    const [total, active, drafts, suspended, revoked] = await Promise.all([
      this.prisma.credential.count({ where }),
      this.prisma.credential.count({ where: { ...where, status: CredentialStatus.ACTIVE } }),
      this.prisma.credential.count({ where: { ...where, status: CredentialStatus.DRAFT } }),
      this.prisma.credential.count({ where: { ...where, status: CredentialStatus.SUSPENDED } }),
      this.prisma.credential.count({ where: { ...where, status: CredentialStatus.REVOKED } }),
    ]);

    return {
      total,
      active,
      drafts,
      suspended,
      revoked,
    };
  }

  /**
   * 3. Get Credential Details with Ownership & Tenant Boundary Verification
   */
  async findOne(id: string, currentUser: AuthenticatedUser, meta?: RequestMeta) {
    const credential = await this.prisma.credential.findUnique({
      where: { id },
      include: {
        institution: {
          select: { id: true, name: true, code: true, issuerAddress: true },
        },
        issuer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        student: {
          select: { id: true, firstName: true, lastName: true, email: true, matricNumber: true },
        },
      },
    });

    if (!credential) {
      throw new NotFoundException(`Credential with ID '${id}' not found`);
    }

    // Enforce Tenant Boundary & Student Ownership
    if (currentUser.role === Role.SUPER_ADMIN) {
      // Allowed
    } else if (
      currentUser.role === Role.INSTITUTION_ADMIN ||
      currentUser.role === Role.ISSUER
    ) {
      if (credential.institutionId !== currentUser.institutionId) {
        await this.auditService.log({
          action: AuditAction.AUTH_UNAUTHORIZED_ACCESS_ATTEMPT,
          performedById: currentUser.id,
          institutionId: currentUser.institutionId ?? undefined,
          credentialId: credential.id,
          ipAddress: meta?.ip,
          userAgent: meta?.userAgent,
          details: {
            violation: 'Cross-institution credential access attempt rejected',
            userInstitution: currentUser.institutionId,
            credentialInstitution: credential.institutionId,
          },
        });
        throw new ForbiddenException('Cross-institution credential access is prohibited');
      }
    } else if (currentUser.role === Role.STUDENT) {
      const isOwner =
        credential.studentId === currentUser.id ||
        (currentUser.matricNumber && credential.recipientMatric === currentUser.matricNumber);

      if (!isOwner) {
        await this.auditService.log({
          action: AuditAction.AUTH_UNAUTHORIZED_ACCESS_ATTEMPT,
          performedById: currentUser.id,
          institutionId: currentUser.institutionId ?? undefined,
          credentialId: credential.id,
          ipAddress: meta?.ip,
          userAgent: meta?.userAgent,
          details: {
            violation: 'Student attempted unauthorized access to another student credential',
          },
        });
        throw new ForbiddenException('Access denied: You can only access your own credentials');
      }
    }

    // Log credential access event
    await this.auditService.log({
      action: AuditAction.CREDENTIAL_ACCESSED,
      performedById: currentUser.id,
      institutionId: credential.institutionId,
      credentialId: credential.id,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
    });

    return credential;
  }

  /**
   * 4. Credential Lifecycle State Transitions
   * DRAFT -> ACTIVE
   * ACTIVE -> SUSPENDED
   * SUSPENDED -> ACTIVE
   * ACTIVE/SUSPENDED -> REVOKED
   */
  async updateStatus(
    id: string,
    dto: UpdateCredentialStatusDto,
    currentUser: AuthenticatedUser,
    meta?: RequestMeta,
  ) {
    const credential = await this.prisma.credential.findUnique({
      where: { id },
    });

    if (!credential) {
      throw new NotFoundException(`Credential with ID '${id}' not found`);
    }

    // Enforce Tenant Boundary: only issuer/admin of this institution or superadmin
    if (currentUser.role !== Role.SUPER_ADMIN) {
      if (credential.institutionId !== currentUser.institutionId) {
        await this.auditService.log({
          action: AuditAction.AUTH_UNAUTHORIZED_ACCESS_ATTEMPT,
          performedById: currentUser.id,
          institutionId: currentUser.institutionId ?? undefined,
          credentialId: credential.id,
          ipAddress: meta?.ip,
          userAgent: meta?.userAgent,
          details: {
            violation: 'Attempted lifecycle mutation on cross-institution credential',
          },
        });
        throw new ForbiddenException('You cannot modify credentials belonging to another institution');
      }
    }

    // State machine validation
    const currentStatus = credential.status;
    const targetStatus = dto.status;

    if (currentStatus === targetStatus) {
      throw new BadRequestException(`Credential is already in status '${targetStatus}'`);
    }

    let auditAction: AuditAction;

    if (currentStatus === CredentialStatus.DRAFT) {
      if (targetStatus !== CredentialStatus.ACTIVE) {
        throw new BadRequestException(
          `Draft credentials can only be transitioned to ACTIVE. Received: ${targetStatus}`,
        );
      }
      auditAction = AuditAction.CREDENTIAL_ANCHORED_ACTIVE;
    } else if (currentStatus === CredentialStatus.ACTIVE) {
      if (targetStatus === CredentialStatus.SUSPENDED) {
        auditAction = AuditAction.CREDENTIAL_SUSPENDED;
      } else if (targetStatus === CredentialStatus.REVOKED) {
        auditAction = AuditAction.CREDENTIAL_REVOKED;
      } else {
        throw new BadRequestException(
          `Active credentials can only be transitioned to SUSPENDED or REVOKED. Received: ${targetStatus}`,
        );
      }
    } else if (currentStatus === CredentialStatus.SUSPENDED) {
      if (targetStatus === CredentialStatus.ACTIVE) {
        auditAction = AuditAction.CREDENTIAL_REACTIVATED;
      } else if (targetStatus === CredentialStatus.REVOKED) {
        auditAction = AuditAction.CREDENTIAL_REVOKED;
      } else {
        throw new BadRequestException(
          `Suspended credentials can only be transitioned to ACTIVE or REVOKED. Received: ${targetStatus}`,
        );
      }
    } else if (currentStatus === CredentialStatus.REVOKED) {
      throw new BadRequestException(
        'Revoked credentials are permanently invalidated and cannot be modified.',
      );
    } else {
      throw new BadRequestException(`Invalid current state: ${currentStatus}`);
    }

    // Update credential record
    const updated = await this.prisma.credential.update({
      where: { id },
      data: {
        status: targetStatus,
        statusReason: dto.reason || null,
        statusUpdatedAt: new Date(),
      },
      include: {
        institution: {
          select: { id: true, name: true, code: true },
        },
        issuer: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });

    // If credential was previously anchored on-chain, synchronize status to the blockchain
    if (credential.txHash) {
      try {
        if (targetStatus === CredentialStatus.SUSPENDED) {
          await this.blockchainService.suspendCredential(
            credential.canonicalHash,
            dto.reason || 'Suspended by authorized institution authority',
          );
        } else if (targetStatus === CredentialStatus.ACTIVE && currentStatus === CredentialStatus.SUSPENDED) {
          await this.blockchainService.reactivateCredential(
            credential.canonicalHash,
            dto.reason || 'Reactivated by authorized institution authority',
          );
        } else if (targetStatus === CredentialStatus.REVOKED) {
          await this.blockchainService.revokeCredential(
            credential.canonicalHash,
            dto.reason || 'Revoked by authorized institution authority',
          );
        }
      } catch (err: any) {
        // If on-chain sync encounters error, revert DB status change and rethrow
        await this.prisma.credential.update({
          where: { id },
          data: {
            status: currentStatus,
            statusReason: credential.statusReason,
            statusUpdatedAt: credential.statusUpdatedAt,
          },
        });
        throw err;
      }
    }

    // Write lifecycle audit log with justification and provenance
    await this.auditService.log({
      action: auditAction,
      performedById: currentUser.id,
      institutionId: credential.institutionId,
      credentialId: credential.id,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        previousStatus: currentStatus,
        newStatus: targetStatus,
        reason: dto.reason,
      },
    });

    return updated;
  }

  /**
   * 5. Blockchain Anchoring Pipeline (Phase 2C)
   * Transitions DRAFT/FAILED_ANCHORING -> ANCHORING_PENDING -> ACTIVE upon confirmed block receipt.
   * Persists txHash, blockNumber, chainId, contractAddress, and anchoredAt.
   */
  async anchor(
    id: string,
    currentUser: AuthenticatedUser,
    meta?: RequestMeta,
  ) {
    const credential = await this.prisma.credential.findUnique({
      where: { id },
      include: {
        institution: true,
      },
    });

    if (!credential) {
      throw new NotFoundException(`Credential with ID '${id}' not found`);
    }

    // Enforce Tenant Boundary: only issuer/admin of this institution or superadmin
    if (currentUser.role !== Role.SUPER_ADMIN) {
      if (credential.institutionId !== currentUser.institutionId) {
        await this.auditService.log({
          action: AuditAction.AUTH_UNAUTHORIZED_ACCESS_ATTEMPT,
          performedById: currentUser.id,
          institutionId: currentUser.institutionId ?? undefined,
          credentialId: credential.id,
          ipAddress: meta?.ip,
          userAgent: meta?.userAgent,
          details: {
            violation: 'Attempted blockchain anchoring on cross-institution credential',
          },
        });
        throw new ForbiddenException('You cannot anchor credentials belonging to another institution');
      }
    }

    // Concurrency & idempotency validation
    if (credential.status === CredentialStatus.ACTIVE) {
      throw new BadRequestException('Credential is already anchored on-chain and ACTIVE');
    }
    if (credential.status === CredentialStatus.ANCHORING_PENDING) {
      throw new ConflictException('Credential anchoring transaction is already in progress');
    }
    if (
      credential.status === CredentialStatus.SUSPENDED ||
      credential.status === CredentialStatus.REVOKED
    ) {
      throw new BadRequestException(
        `Cannot anchor a credential in status '${credential.status}'. Only DRAFT or FAILED_ANCHORING credentials can be anchored.`,
      );
    }

    // Transition to ANCHORING_PENDING state
    await this.prisma.credential.update({
      where: { id },
      data: {
        status: CredentialStatus.ANCHORING_PENDING,
        statusUpdatedAt: new Date(),
      },
    });

    await this.auditService.log({
      action: AuditAction.CREDENTIAL_ANCHORING_SUBMITTED,
      performedById: currentUser.id,
      institutionId: credential.institutionId,
      credentialId: credential.id,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        canonicalHash: credential.canonicalHash,
      },
    });

    try {
      const anchorResult = await this.blockchainService.anchorCredential(
        credential.id,
        credential.canonicalHash,
      );

      // On-chain confirmation confirmed! Update status to ACTIVE
      const activeCredential = await this.prisma.credential.update({
        where: { id },
        data: {
          status: CredentialStatus.ACTIVE,
          txHash: anchorResult.txHash,
          blockNumber: BigInt(anchorResult.blockNumber),
          chainId: anchorResult.chainId,
          contractAddress: anchorResult.contractAddress,
          anchoredAt: anchorResult.anchoredAt,
          statusReason: null,
          statusUpdatedAt: new Date(),
        },
        include: {
          institution: {
            select: { id: true, name: true, code: true, issuerAddress: true },
          },
          issuer: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
        },
      });

      await this.auditService.log({
        action: AuditAction.CREDENTIAL_ANCHORED_ACTIVE,
        performedById: currentUser.id,
        institutionId: credential.institutionId,
        credentialId: credential.id,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          txHash: anchorResult.txHash,
          blockNumber: anchorResult.blockNumber,
          chainId: anchorResult.chainId,
          contractAddress: anchorResult.contractAddress,
          anchoredAt: anchorResult.anchoredAt,
        },
      });

      return activeCredential;
    } catch (error: any) {
      // Anchoring failed or reverted: transition to FAILED_ANCHORING
      await this.prisma.credential.update({
        where: { id },
        data: {
          status: CredentialStatus.FAILED_ANCHORING,
          statusReason: error.message || 'Blockchain anchoring transaction failed or reverted',
          statusUpdatedAt: new Date(),
        },
      });

      await this.auditService.log({
        action: AuditAction.CREDENTIAL_UPDATED,
        performedById: currentUser.id,
        institutionId: credential.institutionId,
        credentialId: credential.id,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          error: error.message,
          status: CredentialStatus.FAILED_ANCHORING,
        },
      });

      throw error;
    }
  }

  /**
   * Commercial Course Certificate Issuance Engine
   * Validates course, template version, checks credit balance,
   * atomically deducts 1 credit, computes RFC 8785 hash, and generates credential.
   */
  async issueCourseCertificate(
    dto: IssueCourseCertificateDto,
    currentUser: AuthenticatedUser,
    meta?: RequestMeta,
  ) {
    // 1. Resolve issuer profile
    let issuerProfile = null;
    if (currentUser.role === Role.INSTITUTION_ADMIN || currentUser.role === Role.ISSUER) {
      if (currentUser.institutionId) {
        issuerProfile = await this.prisma.issuerProfile.findUnique({
          where: { institutionId: currentUser.institutionId },
          include: { creditAccount: true },
        });
      }
    } else {
      issuerProfile = await this.prisma.issuerProfile.findUnique({
        where: { userId: currentUser.id },
        include: { creditAccount: true },
      });
    }

    if (!issuerProfile) {
      throw new BadRequestException('Active issuer profile not found for user');
    }

    // 2. Fetch course with template details
    const course = await this.prisma.course.findUnique({
      where: { id: dto.courseId },
      include: {
        template: {
          include: {
            versions: {
              orderBy: { versionNumber: 'desc' },
              take: 1,
            },
          },
        },
      },
    });

    if (!course || course.issuerProfileId !== issuerProfile.id) {
      throw new NotFoundException('Course not found or does not belong to this issuer');
    }

    if (!course.template || course.template.versions.length === 0) {
      throw new BadRequestException('Course does not have an active certificate template version assigned');
    }

    const activeVersion = course.template.versions[0];

    // 3. Check credit balance (unless SuperAdmin)
    const creditAccount = issuerProfile.creditAccount;
    if (currentUser.role !== Role.SUPER_ADMIN) {
      if (!creditAccount || creditAccount.balance < 1) {
        throw new BadRequestException('Insufficient issuance credits. Please purchase a credit package.');
      }
    }

    // 4. Generate deterministic credential identifiers
    const credentialId = crypto.randomUUID();
    const issueYear = new Date().getFullYear();
    const prefix = issuerProfile.slug ? issuerProfile.slug.toUpperCase().slice(0, 4) : 'CERT';
    const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const credentialNumber = `VC-${issueYear}-${prefix}-${randomSuffix}`;

    const normalizedName = dto.recipientName.trim();
    const normalizedEmail = dto.recipientEmail.trim().toLowerCase();
    const normalizedMatric = (dto.recipientMatric || `REC-${randomSuffix}`).trim().toUpperCase();

    // 5. Build Canonical Payload (RFC 8785)
    const canonicalPayload: CanonicalCredentialPayload = {
      credentialId,
      credentialNumber,
      institutionCode: prefix,
      institutionIssuerAddress: '0x0000000000000000000000000000000000000000',
      recipientName: normalizedName,
      recipientMatric: normalizedMatric,
      degreeTitle: course.title,
      degreeClass: dto.grade || 'Certificate of Completion',
      graduationDate: dto.completionDate,
      major: course.category,
    };

    const { fingerprint, canonicalJson } = computeCredentialFingerprint(canonicalPayload);

    // 6. Execute atomic creation and credit deduction in a transaction
    const credential = await this.prisma.$transaction(async (tx) => {
      // Deduct credit if creditAccount exists
      if (creditAccount && currentUser.role !== Role.SUPER_ADMIN) {
        const newBalance = creditAccount.balance - 1;
        await tx.creditAccount.update({
          where: { id: creditAccount.id },
          data: {
            balance: newBalance,
            lifetimeUsed: creditAccount.lifetimeUsed + 1,
          },
        });

        await tx.creditLedgerEntry.create({
          data: {
            accountId: creditAccount.id,
            amount: -1,
            balanceAfter: newBalance,
            action: CreditLedgerAction.ISSUANCE_DEDUCTION,
            referenceId: credentialId,
            notes: `Issued credential ${credentialNumber} for course ${course.title}`,
          },
        });
      }

      // Default fallback institution if user has none
      let targetInstitutionId = currentUser.institutionId;
      if (!targetInstitutionId) {
        const defaultInst = await tx.institution.findFirst({ where: { isActive: true } });
        if (defaultInst) {
          targetInstitutionId = defaultInst.id;
        } else {
          const createdInst = await tx.institution.create({
            data: {
              name: issuerProfile.displayName,
              code: prefix,
              issuerAddress: '0x0000000000000000000000000000000000000000',
              website: issuerProfile.website || null,
            },
          });
          targetInstitutionId = createdInst.id;
        }
      }

      return tx.credential.create({
        data: {
          id: credentialId,
          credentialNumber,
          title: course.title,
          recipientName: normalizedName,
          recipientMatric: normalizedMatric,
          recipientEmail: normalizedEmail,
          graduationDate: new Date(dto.completionDate),
          degreeClass: dto.grade || 'Certificate of Completion',
          major: course.category,
          gpa: dto.gpa,
          metadata: {
            ...(dto.metadata || {}),
            courseId: course.id,
            courseCode: course.code,
            templateId: course.templateId,
            templateVersionId: activeVersion.id,
            canonicalPayload: canonicalJson,
          },
          canonicalHash: fingerprint,
          status: CredentialStatus.ACTIVE,
          institutionId: targetInstitutionId,
          issuerId: currentUser.id,
          courseId: course.id,
          templateVersionId: activeVersion.id,
          issuerProfileId: issuerProfile.id,
        },
      });
    });

    await this.auditService.log({
      action: AuditAction.CREDENTIAL_CREATED,
      performedById: currentUser.id,
      institutionId: credential.institutionId,
      credentialId: credential.id,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        credentialNumber: credential.credentialNumber,
        canonicalHash: credential.canonicalHash,
        courseId: course.id,
        templateVersionId: activeVersion.id,
      },
    });

    return credential;
  }

  /**
   * Generates certificate PDF for any valid credential
   */
  async getCertificatePdf(id: string): Promise<Buffer> {
    const credential = await this.prisma.credential.findFirst({
      where: {
        OR: [{ id }, { credentialNumber: id }],
      },
      include: {
        institution: true,
        issuerProfile: true,
        templateVersion: true,
      },
    });

    if (!credential) {
      throw new NotFoundException(`Credential with ID or Number '${id}' not found`);
    }

    const verificationUrl = `${process.env.APP_URL || 'https://vericred.org'}/verify/${credential.credentialNumber}`;

    const issuerName =
      credential.issuerProfile?.displayName ||
      credential.institution?.name ||
      'VeriCred Official Issuer';

    return this.pdfService.generateCertificatePdf({
      credentialNumber: credential.credentialNumber,
      recipientName: credential.recipientName,
      courseTitle: credential.title,
      issuerDisplayName: issuerName,
      issueDate: credential.createdAt.toISOString().substring(0, 10),
      completionDate: credential.graduationDate.toISOString().substring(0, 10),
      grade: credential.degreeClass,
      canonicalHash: credential.canonicalHash,
      verificationUrl,
      layoutConfig: credential.templateVersion?.layoutConfig,
    });
  }
}
