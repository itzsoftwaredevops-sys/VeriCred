import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Role, AuditAction } from '@prisma/client';
import { AuditService } from '../../modules/audit/audit.service';

@Injectable()
export class InstitutionGuard implements CanActivate {
  constructor(private readonly auditService: AuditService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User context missing');
    }

    // SUPER_ADMIN has global platform access across all institutions
    if (user.role === Role.SUPER_ADMIN) {
      return true;
    }

    // Determine target institutionId from params, query, or body
    const targetInstitutionId =
      request.params?.institutionId ||
      request.query?.institutionId ||
      request.body?.institutionId;

    // If an explicit target institution is requested, it MUST match the user's institution
    if (targetInstitutionId && user.institutionId !== targetInstitutionId) {
      // Record security audit event
      await this.auditService.log({
        action: AuditAction.ACCESS_DENIED_CROSS_INSTITUTION,
        performedById: user.userId,
        institutionId: user.institutionId,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        details: {
          userInstitutionId: user.institutionId,
          targetInstitutionId,
          endpoint: request.url,
          method: request.method,
          reason: 'Attempted unauthorized cross-institution resource access',
        },
      });

      throw new ForbiddenException(
        'Cross-institution resource access denied: You cannot access or modify resources of another institution',
      );
    }

    return true;
  }
}
