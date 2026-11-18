import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CredentialsService } from './credentials.service';
import { CreateCredentialDto } from './dto/create-credential.dto';
import { UpdateCredentialStatusDto } from './dto/update-credential-status.dto';
import { QueryCredentialDto } from './dto/query-credential.dto';
import { IssueCourseCertificateDto } from './dto/issue-course-certificate.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { Role } from '@prisma/client';
import { Request } from 'express';

import { VerificationService } from '../verification/verification.service';

@ApiTags('Credentials')
@Controller('credentials')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CredentialsController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly verificationService: VerificationService,
  ) {}

  @Post()
  @Roles(Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN, Role.ISSUER)
  @ApiOperation({ summary: 'Create and draft a new academic credential' })
  @ApiResponse({ status: 201, description: 'Credential successfully drafted with RFC 8785 canonical hash' })
  @ApiResponse({ status: 400, description: 'Validation failed or missing institution' })
  @ApiResponse({ status: 403, description: 'Forbidden: Insufficient privileges' })
  async create(
    @Body() dto: CreateCredentialDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.credentialsService.create(dto, user, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get()
  @ApiOperation({ summary: 'List and filter credentials scoped by role and institution' })
  @ApiResponse({ status: 200, description: 'Credentials list returned' })
  async findAll(
    @Query() query: QueryCredentialDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.credentialsService.findAll(query, user);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get aggregated credential metrics scoped to current user' })
  @ApiResponse({ status: 200, description: 'Aggregated metric numbers returned' })
  async getStats(@CurrentUser() user: AuthenticatedUser) {
    return this.credentialsService.getStats(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get credential details by ID with ownership verification' })
  @ApiResponse({ status: 200, description: 'Credential details returned' })
  @ApiResponse({ status: 403, description: 'Forbidden: Cross-institution or student ownership violation' })
  @ApiResponse({ status: 404, description: 'Credential not found' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.credentialsService.findOne(id, user, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Patch(':id/status')
  @Roles(Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN, Role.ISSUER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update credential lifecycle status (Activate, Suspend, Reactivate, Revoke)' })
  @ApiResponse({ status: 200, description: 'Status updated successfully' })
  @ApiResponse({ status: 400, description: 'Invalid state transition or missing justification reason' })
  @ApiResponse({ status: 403, description: 'Forbidden: Cross-institution mutation rejected' })
  @ApiResponse({ status: 404, description: 'Credential not found' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateCredentialStatusDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.credentialsService.updateStatus(id, dto, user, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Post(':id/anchor')
  @Roles(Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN, Role.ISSUER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Anchor a draft credential to the blockchain registry' })
  @ApiResponse({ status: 200, description: 'Credential successfully anchored to blockchain and marked ACTIVE' })
  @ApiResponse({ status: 400, description: 'Credential is not in a valid state for anchoring or transaction failed' })
  @ApiResponse({ status: 403, description: 'Forbidden: Insufficient privileges or cross-institution access' })
  @ApiResponse({ status: 404, description: 'Credential not found' })
  @ApiResponse({ status: 409, description: 'Conflict: Anchoring is already in progress' })
  async anchor(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.credentialsService.anchor(id, user, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get(':id/qr')
  @ApiOperation({ summary: 'Get the verification QR code for a credential' })
  @ApiResponse({ status: 200, description: 'QR code PNG data URL and verification URL returned' })
  @ApiResponse({ status: 403, description: 'Forbidden: Insufficient privileges or cross-institution access' })
  @ApiResponse({ status: 404, description: 'Credential not found' })
  async getQr(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    // Enforce ownership/institution boundary by calling findOne first
    await this.credentialsService.findOne(id, user, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    return this.verificationService.generateVerificationQr(id);
  }

  @Post('course-certificate')
  @Roles(Role.SUPER_ADMIN, Role.INSTITUTION_ADMIN, Role.ISSUER)
  @ApiOperation({ summary: 'Issue an official commercial certificate for a course' })
  @ApiResponse({ status: 201, description: 'Certificate successfully created and 1 credit deducted' })
  async issueCourseCertificate(
    @Body() dto: IssueCourseCertificateDto,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    return this.credentialsService.issueCourseCertificate(dto, user, {
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Download high-resolution vector PDF certificate' })
  async getCertificatePdf(@Param('id') id: string, @Res() res: any) {
    const pdfBuffer = await this.credentialsService.getCertificatePdf(id);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="VeriCred-${id}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });
    res.end(pdfBuffer);
  }
}
