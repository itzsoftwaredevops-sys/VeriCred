import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { IssuersService } from './issuers.service';
import { CreateIssuerProfileDto } from './dto/create-issuer-profile.dto';
import { UpdateIssuerProfileDto } from './dto/update-issuer-profile.dto';
import { SubmitVerificationDto } from './dto/submit-verification.dto';
import { ReviewVerificationDto } from './dto/review-verification.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Issuer Management & Tiered Trust')
@Controller('issuers')
export class IssuersController {
  constructor(private readonly issuersService: IssuersService) {}

  @Post('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create an Issuer Profile (Organisation or Individual Educator)' })
  @ApiResponse({ status: 201, description: 'Issuer profile created successfully' })
  @ApiResponse({ status: 409, description: 'Issuer profile already exists for this account' })
  async createProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateIssuerProfileDto,
    @Req() req: Request,
  ) {
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.issuersService.createProfile(user.id, user.role, user.institutionId, dto, meta);
  }

  @Get('profile/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Retrieve the current authenticated user/organisation issuer profile' })
  @ApiResponse({ status: 200, description: 'Issuer profile retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Profile not found' })
  async getMyProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.issuersService.getMyProfile(user.id, user.institutionId);
  }

  @Put('profile/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update profile information (display name, contact, branding)' })
  @ApiResponse({ status: 200, description: 'Issuer profile updated successfully' })
  async updateMyProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateIssuerProfileDto,
    @Req() req: Request,
  ) {
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.issuersService.updateMyProfile(user.id, user.institutionId, dto, meta);
  }

  @Get('profile/public/:idOrSlug')
  @ApiOperation({ summary: 'Publicly inspect an issuer profile and verified trust tier' })
  @ApiResponse({ status: 200, description: 'Public issuer profile returned' })
  @ApiResponse({ status: 404, description: 'Issuer profile not found' })
  async getPublicProfile(@Param('idOrSlug') idOrSlug: string) {
    return this.issuersService.getPublicProfile(idOrSlug);
  }

  @Post('verification/submit')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit identity or organization verification documents (Tier 1 or Tier 2)' })
  @ApiResponse({ status: 201, description: 'Verification submission received and queued for review' })
  @ApiResponse({ status: 409, description: 'A verification is already pending review' })
  async submitVerification(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SubmitVerificationDto,
    @Req() req: Request,
  ) {
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.issuersService.submitVerification(user.id, user.institutionId, dto, meta);
  }

  @Get('verification/history')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List verification history for the current issuer' })
  @ApiResponse({ status: 200, description: 'Verification history returned' })
  async getVerificationHistory(@CurrentUser() user: AuthenticatedUser) {
    return this.issuersService.getVerificationHistory(user.id, user.institutionId);
  }

  // -------------------------------------------------------------
  // SUPER ADMIN VERIFICATION REVIEW WORKFLOW
  // -------------------------------------------------------------

  @Get('admin/verifications')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Super Admin] List all pending issuer verification submissions' })
  @ApiResponse({ status: 200, description: 'List of pending verifications' })
  async listPendingVerifications() {
    return this.issuersService.listPendingVerifications();
  }

  @Post('admin/verifications/:id/review')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: '[Super Admin] Approve, reject, suspend, or reinstate an issuer verification' })
  @ApiResponse({ status: 200, description: 'Verification decision recorded and trust tier updated' })
  async reviewVerification(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ReviewVerificationDto,
    @Req() req: Request,
  ) {
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.issuersService.reviewVerification(id, user.id, dto, meta);
  }
}
