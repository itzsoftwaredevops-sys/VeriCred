import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { PublishVersionDto } from './dto/publish-version.dto';
import { PreviewTemplateDto } from './dto/preview-template.dto';
import { TEMPLATE_PRESETS } from './default-presets';
import { AuditAction, CredentialCategory, TemplateOrientation } from '@prisma/client';

export interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class TemplatesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Return the list of pre-designed certificate templates
   */
  getPresets() {
    return TEMPLATE_PRESETS;
  }

  /**
   * Create a new certificate template with initial Version 1
   */
  async createTemplate(
    issuerProfileId: string,
    userId: string,
    dto: CreateTemplateDto,
    meta?: RequestMeta,
  ) {
    const issuer = await this.prisma.issuerProfile.findUnique({
      where: { id: issuerProfileId },
    });
    if (!issuer) {
      throw new NotFoundException('Issuer profile not found');
    }

    let initialLayout = dto.layoutConfig;
    let initialSampleData = dto.sampleData;

    // If a preset was requested and no custom layout provided, clone the preset
    if (dto.presetId) {
      const preset = TEMPLATE_PRESETS.find((p) => p.id === dto.presetId);
      if (preset) {
        if (!initialLayout) initialLayout = preset.layoutConfig as any;
        if (!initialSampleData) initialSampleData = preset.defaultSampleData;
      }
    }

    // Fallback to default modern dark preset if layout is still empty
    if (!initialLayout) {
      const fallbackPreset = TEMPLATE_PRESETS[0];
      initialLayout = fallbackPreset.layoutConfig as any;
      initialSampleData = fallbackPreset.defaultSampleData;
    }

    // Create Template and initial Version 1 in a transaction
    return this.prisma.$transaction(async (tx) => {
      const template = await tx.certificateTemplate.create({
        data: {
          issuerProfileId,
          title: dto.title,
          description: dto.description,
          category: dto.category || CredentialCategory.COURSE_COMPLETION,
          orientation: dto.orientation || TemplateOrientation.LANDSCAPE,
          isArchived: false,
        },
      });

      const version = await tx.certificateTemplateVersion.create({
        data: {
          templateId: template.id,
          versionNumber: 1,
          layoutConfig: initialLayout,
          sampleData: initialSampleData || {},
          changeSummary: 'Initial version creation',
        },
      });

      const updatedTemplate = await tx.certificateTemplate.update({
        where: { id: template.id },
        data: { activeVersionId: version.id },
        include: { versions: true },
      });

      await this.auditService.log({
        action: AuditAction.TEMPLATE_CREATED,
        performedById: userId,
        institutionId: issuer.institutionId ?? undefined,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          templateId: template.id,
          title: template.title,
          category: template.category,
          versionId: version.id,
        },
      });

      return updatedTemplate;
    });
  }

  /**
   * List all templates belonging to an issuer
   */
  async findAll(issuerProfileId: string, includeArchived = false) {
    return this.prisma.certificateTemplate.findMany({
      where: {
        issuerProfileId,
        ...(includeArchived ? {} : { isArchived: false }),
      },
      include: {
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  /**
   * Find a single template by ID along with its full version history
   */
  async findById(id: string, issuerProfileId?: string) {
    const template = await this.prisma.certificateTemplate.findUnique({
      where: { id },
      include: {
        issuerProfile: {
          select: {
            id: true,
            displayName: true,
            logoUrl: true,
            signatureUrl: true,
            trustTier: true,
          },
        },
        versions: {
          orderBy: { versionNumber: 'desc' },
        },
      },
    });

    if (!template) {
      throw new NotFoundException(`Certificate template '${id}' not found`);
    }

    if (issuerProfileId && template.issuerProfileId !== issuerProfileId) {
      throw new ForbiddenException('Access denied to this certificate template');
    }

    return template;
  }

  /**
   * Update template metadata or update draft layout
   */
  async updateTemplate(
    id: string,
    issuerProfileId: string,
    userId: string,
    dto: UpdateTemplateDto,
    meta?: RequestMeta,
  ) {
    const template = await this.findById(id, issuerProfileId);

    const updated = await this.prisma.certificateTemplate.update({
      where: { id },
      data: {
        title: dto.title ?? template.title,
        description: dto.description ?? template.description,
        category: dto.category ?? template.category,
        orientation: dto.orientation ?? template.orientation,
      },
      include: {
        versions: {
          orderBy: { versionNumber: 'desc' },
          take: 1,
        },
      },
    });

    await this.auditService.log({
      action: AuditAction.TEMPLATE_UPDATED,
      performedById: userId,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        templateId: id,
        changes: dto,
      },
    });

    return updated;
  }

  /**
   * Publish a new immutable version of the template
   */
  async publishVersion(
    templateId: string,
    issuerProfileId: string,
    userId: string,
    dto: PublishVersionDto,
    meta?: RequestMeta,
  ) {
    const template = await this.findById(templateId, issuerProfileId);

    // Determine next version number
    const latestVersion = await this.prisma.certificateTemplateVersion.findFirst({
      where: { templateId },
      orderBy: { versionNumber: 'desc' },
    });

    const nextVersionNumber = (latestVersion?.versionNumber || 0) + 1;

    return this.prisma.$transaction(async (tx) => {
      const version = await tx.certificateTemplateVersion.create({
        data: {
          templateId,
          versionNumber: nextVersionNumber,
          layoutConfig: dto.layoutConfig,
          sampleData: dto.sampleData || latestVersion?.sampleData || {},
          changeSummary: dto.changeSummary || `Version ${nextVersionNumber} published`,
        },
      });

      const updatedTemplate = await tx.certificateTemplate.update({
        where: { id: templateId },
        data: { activeVersionId: version.id },
        include: {
          versions: {
            orderBy: { versionNumber: 'desc' },
          },
        },
      });

      await this.auditService.log({
        action: AuditAction.TEMPLATE_VERSION_PUBLISHED,
        performedById: userId,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          templateId,
          versionNumber: nextVersionNumber,
          versionId: version.id,
          changeSummary: dto.changeSummary,
        },
      });

      return updatedTemplate;
    });
  }

  /**
   * Duplicate an existing template
   */
  async duplicateTemplate(
    templateId: string,
    issuerProfileId: string,
    userId: string,
    meta?: RequestMeta,
  ) {
    const template = await this.findById(templateId, issuerProfileId);
    const latestVersion = template.versions[0];

    const newTitle = `${template.title} (Copy)`;

    return this.prisma.$transaction(async (tx) => {
      const clonedTemplate = await tx.certificateTemplate.create({
        data: {
          issuerProfileId,
          title: newTitle,
          description: template.description,
          category: template.category,
          orientation: template.orientation,
          isArchived: false,
        },
      });

      const version = await tx.certificateTemplateVersion.create({
        data: {
          templateId: clonedTemplate.id,
          versionNumber: 1,
          layoutConfig: latestVersion.layoutConfig as any,
          sampleData: latestVersion.sampleData as any,
          changeSummary: `Cloned from ${template.title}`,
        },
      });

      const result = await tx.certificateTemplate.update({
        where: { id: clonedTemplate.id },
        data: { activeVersionId: version.id },
        include: { versions: true },
      });

      await this.auditService.log({
        action: AuditAction.TEMPLATE_DUPLICATED,
        performedById: userId,
        ipAddress: meta?.ip,
        userAgent: meta?.userAgent,
        details: {
          sourceTemplateId: templateId,
          newTemplateId: clonedTemplate.id,
          title: newTitle,
        },
      });

      return result;
    });
  }

  /**
   * Soft-archive a template (never delete permanently to preserve issued cert integrity)
   */
  async archiveTemplate(
    templateId: string,
    issuerProfileId: string,
    userId: string,
    meta?: RequestMeta,
  ) {
    await this.findById(templateId, issuerProfileId);

    const archived = await this.prisma.certificateTemplate.update({
      where: { id: templateId },
      data: { isArchived: true },
    });

    await this.auditService.log({
      action: AuditAction.TEMPLATE_ARCHIVED,
      performedById: userId,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: { templateId },
    });

    return { message: `Template '${archived.title}' has been archived successfully.` };
  }

  /**
   * Render an ephemeral sample preview by merging dynamic keys into template elements
   */
  previewTemplate(dto: PreviewTemplateDto) {
    const layout = dto.layoutConfig;
    const mock = dto.mockData || {};

    if (!layout || !Array.isArray(layout.elements)) {
      throw new BadRequestException('Invalid layout config: elements array is required');
    }

    // Safely interpolate variables into text elements without executing code
    const interpolatedElements = layout.elements.map((el: any) => {
      if (el.type === 'text' && typeof el.content === 'string') {
        let text = el.content;
        for (const [key, val] of Object.entries(mock)) {
          text = text.replace(new RegExp(`{{${key}}}`, 'g'), String(val));
        }
        return { ...el, content: text };
      }
      return el;
    });

    return {
      orientation: dto.orientation,
      dimensions: layout.dimensions,
      background: layout.background,
      elements: interpolatedElements,
    };
  }
}
