import { Injectable, Logger } from '@nestjs/common';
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
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  async log(params: CreateAuditLogParams) {
    try {
      return await this.prisma.auditLog.create({
        data: {
          action: params.action,
          performedById: params.performedById,
          institutionId: params.institutionId,
          credentialId: params.credentialId,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
          details: params.details ?? {},
        },
      });
    } catch (error) {
      // Failsafe: Audit failure should never crash critical paths, but must be logged to stdout
      this.logger.error(`Failed to record audit log: ${error.message}`, error.stack);
      return null;
    }
  }

  async getAuditLogs(filters: {
    institutionId?: string;
    action?: AuditAction;
    limit?: number;
    offset?: number;
  }) {
    const { institutionId, action, limit = 50, offset = 0 } = filters;
    return this.prisma.auditLog.findMany({
      where: {
        ...(institutionId ? { institutionId } : {}),
        ...(action ? { action } : {}),
      },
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
}
