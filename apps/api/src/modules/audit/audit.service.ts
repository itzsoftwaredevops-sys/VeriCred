import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditAction } from '@prisma/client';

export interface CreateAuditLogParams {
  action: AuditAction;
  performedById?: string;
  institutionId?: string;
  credentialId?: string;
  ipAddress?: string;
  userAgent?: string;
  details?: Record<string, any>;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(params: CreateAuditLogParams) {
    try {
      let validPerformedById = params.performedById;
      let validInstitutionId = params.institutionId;
      const details = { ...(params.details ?? {}) };

      // If performedById is supplied, ensure the user exists to prevent FK violation
      if (validPerformedById) {
        const userExists = await this.prisma.user.findUnique({
          where: { id: validPerformedById },
          select: { id: true },
        });
        if (!userExists) {
          details.attemptedActorId = validPerformedById;
          validPerformedById = undefined;
        }
      }

      // If institutionId is supplied, ensure the institution exists to prevent FK violation
      if (validInstitutionId) {
        const institutionExists = await this.prisma.institution.findUnique({
          where: { id: validInstitutionId },
          select: { id: true },
        });
        if (!institutionExists) {
          details.attemptedInstitutionId = validInstitutionId;
          validInstitutionId = undefined;
        }
      }

      return await this.prisma.auditLog.create({
        data: {
          action: params.action,
          performedById: validPerformedById,
          institutionId: validInstitutionId,
          credentialId: params.credentialId,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
          details,
        },
      });
    } catch (error) {
      console.error('Failed to write audit log entry:', error);
      return null;
    }
  }

  async findByInstitution(institutionId: string, limit = 50, offset = 0) {
    return this.prisma.auditLog.findMany({
      where: { institutionId },
      orderBy: { timestamp: 'desc' },
      take: limit,
      skip: offset,
      include: {
        performedBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
      },
    });
  }

  async findAll(limit = 100, offset = 0) {
    return this.prisma.auditLog.findMany({
      orderBy: { timestamp: 'desc' },
      take: limit,
      skip: offset,
      include: {
        performedBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: true,
          },
        },
        institution: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
      },
    });
  }
}
