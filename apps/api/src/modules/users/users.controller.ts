import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { InstitutionBoundaryGuard } from '../auth/guards/institution-boundary.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Users & Institution Administration')
@Controller()
@UseGuards(JwtAuthGuard, RolesGuard, InstitutionBoundaryGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('institutions/:institutionId/users')
  @Roles(Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN)
  @ApiOperation({ summary: 'List all users belonging to an institution (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of users returned' })
  @ApiResponse({ status: 403, description: 'Forbidden: Insufficient role or cross-institution boundary violation' })
  async getInstitutionUsers(
    @Param('institutionId') institutionId: string,
    @Query('role') role?: Role,
  ) {
    return this.usersService.findByInstitution(institutionId, role);
  }

  @Get('users/:id')
  @Roles(Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN, Role.ISSUER)
  @ApiOperation({ summary: 'Get user by ID' })
  async getUserById(@Param('id') id: string) {
    return this.usersService.findById(id);
  }
}
