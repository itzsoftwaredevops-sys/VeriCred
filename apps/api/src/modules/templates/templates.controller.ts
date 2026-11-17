import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { Request } from 'express';
import { TemplatesService } from './templates.service';
import { IssuersService } from '../issuers/issuers.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { PublishVersionDto } from './dto/publish-version.dto';
import { PreviewTemplateDto } from './dto/preview-template.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';

@ApiTags('Certificate Templates & Builder')
@Controller('templates')
export class TemplatesController {
  constructor(
    private readonly templatesService: TemplatesService,
    private readonly issuersService: IssuersService,
  ) {}

  @Get('presets')
  @ApiOperation({ summary: 'Browse predefined professional certificate template designs' })
  @ApiResponse({ status: 200, description: 'List of template presets returned' })
  getPresets() {
    return this.templatesService.getPresets();
  }

  @Post('preview')
  @ApiOperation({ summary: 'Generate an ephemeral preview with interpolated mock data' })
  @ApiResponse({ status: 200, description: 'Interpolated preview layout returned' })
  previewTemplate(@Body() dto: PreviewTemplateDto) {
    return this.templatesService.previewTemplate(dto);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new certificate template with Version 1' })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  async createTemplate(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateTemplateDto,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) {
      throw new NotFoundException('Please create an Issuer Profile before designing templates.');
    }
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.templatesService.createTemplate(profile.id, user.id, dto, meta);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all certificate templates belonging to current issuer' })
  @ApiResponse({ status: 200, description: 'Templates returned' })
  async listTemplates(@CurrentUser() user: AuthenticatedUser) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) {
      return [];
    }
    return this.templatesService.findAll(profile.id);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get full template details, layout, and version history' })
  @ApiResponse({ status: 200, description: 'Template details returned' })
  async getTemplate(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    return this.templatesService.findById(id, profile?.id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update certificate template metadata' })
  @ApiResponse({ status: 200, description: 'Template metadata updated' })
  async updateTemplate(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateTemplateDto,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile not found');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.templatesService.updateTemplate(id, profile.id, user.id, dto, meta);
  }

  @Post(':id/versions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Publish a new immutable version of the certificate layout' })
  @ApiResponse({ status: 201, description: 'New template version published' })
  async publishVersion(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: PublishVersionDto,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile not found');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.templatesService.publishVersion(id, profile.id, user.id, dto, meta);
  }

  @Post(':id/duplicate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Duplicate an existing certificate template' })
  @ApiResponse({ status: 201, description: 'Template duplicated' })
  async duplicateTemplate(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile not found');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.templatesService.duplicateTemplate(id, profile.id, user.id, meta);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Archive a certificate template (soft delete)' })
  @ApiResponse({ status: 200, description: 'Template archived' })
  async archiveTemplate(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile not found');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.templatesService.archiveTemplate(id, profile.id, user.id, meta);
  }
}
