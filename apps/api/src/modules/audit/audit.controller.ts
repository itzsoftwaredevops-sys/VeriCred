import {
  Controller,
  Get,
  Query,
  UseGuards,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Audit Logs')
@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles(Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN)
  @ApiOperation({ summary: 'Retrieve forensic audit log trail scoped by role and institution' })
  @ApiResponse({ status: 200, description: 'Audit trail records returned' })
  @ApiResponse({ status: 403, description: 'Forbidden: Insufficient privileges' })
  async getAuditLogs(
    @CurrentUser() user: AuthenticatedUser,
    @Query('limit') limitStr?: string,
    @Query('offset') offsetStr?: string,
  ) {
    const limit = limitStr ? Math.min(parseInt(limitStr, 10) || 50, 100) : 50;
    const offset = offsetStr ? Math.max(parseInt(offsetStr, 10) || 0, 0) : 0;

    if (user.role === Role.SUPER_ADMIN) {
      return this.auditService.findAll(limit, offset);
    }

    if (user.role === Role.INSTITUTION_ADMIN && user.institutionId) {
      return this.auditService.findByInstitution(user.institutionId, limit, offset);
    }

    throw new ForbiddenException('You lack authorization to access institutional audit records');
  }
}
