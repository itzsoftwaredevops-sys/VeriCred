import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Role, AuditAction } from '@prisma/client';
import { AuditService } from '../../audit/audit.service';

@Injectable()
export class InstitutionBoundaryGuard implements CanActivate {
  constructor(private readonly auditService: AuditService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User is not authenticated');
    }

    // SUPER_ADMIN has platform-wide authority
    if (user.role === Role.SUPER_ADMIN) {
      return true;
    }

    // Target institution from route params, query, or body
    const targetInstitutionId =
      request.params?.institutionId ||
      request.query?.institutionId ||
      request.body?.institutionId;

    if (!targetInstitutionId) {
      // If no specific institution is targeted, request proceeds (or endpoint handles specific entity checks)
      return true;
    }

    // Check if user belongs to the target institution
    if (!user.institutionId || user.institutionId !== targetInstitutionId) {
      await this.auditService.log({
        action: AuditAction.AUTH_UNAUTHORIZED_ACCESS_ATTEMPT,
        performedById: user.id,
        institutionId: user.institutionId,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        details: {
          violation: 'Cross-institution access attempt detected and rejected',
          userInstitutionId: user.institutionId,
          attemptedInstitutionId: targetInstitutionId,
          endpoint: request.url,
          method: request.method,
        },
      });

      throw new ForbiddenException(
        'Cross-institution access denied. You can only access resources belonging to your affiliated institution.',
      );
    }

    return true;
  }
}
