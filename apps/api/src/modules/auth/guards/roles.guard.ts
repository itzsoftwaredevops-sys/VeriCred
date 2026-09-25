import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role, AuditAction } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { AuditService } from '../../audit/audit.service';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auditService: AuditService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User is not authenticated');
    }

    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) {
      // Record unauthorized attempt in audit log
      await this.auditService.log({
        action: AuditAction.AUTH_UNAUTHORIZED_ACCESS_ATTEMPT,
        performedById: user.id,
        institutionId: user.institutionId,
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
        details: {
          attemptedEndpoint: request.url,
          requiredRoles,
          userRole: user.role,
        },
      });

      throw new ForbiddenException(
        `Access denied. Requires one of roles: [${requiredRoles.join(', ')}], current role: ${user.role}`,
      );
    }

    return true;
  }
}
