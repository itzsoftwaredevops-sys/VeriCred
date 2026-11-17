import { TemplatesService } from '../src/modules/templates/templates.service';
import {
  AuditAction,
  CredentialCategory,
  TemplateOrientation,
} from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('TemplatesService (Unit Tests)', () => {
  let service: TemplatesService;
  let mockPrisma: any;
  let mockAudit: any;

  beforeEach(() => {
    mockPrisma = {
      issuerProfile: {
        findUnique: jest.fn(),
      },
      certificateTemplate: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      certificateTemplateVersion: {
        create: jest.fn(),
        findFirst: jest.fn(),
      },
      $transaction: jest.fn((cb) => cb(mockPrisma)),
    };

    mockAudit = {
      log: jest.fn().mockResolvedValue(null),
    };

    service = new TemplatesService(mockPrisma as any, mockAudit as any);
  });

  describe('createTemplate', () => {
    it('should create template and initial version 1 from requested preset', async () => {
      mockPrisma.issuerProfile.findUnique.mockResolvedValue({
        id: 'prof-1',
        institutionId: 'inst-1',
      });

      mockPrisma.certificateTemplate.create.mockResolvedValue({
        id: 'tmpl-1',
        title: 'Cyber Security Certificate',
        category: CredentialCategory.PROFESSIONAL_CERTIFICATION,
        orientation: TemplateOrientation.LANDSCAPE,
      });

      mockPrisma.certificateTemplateVersion.create.mockResolvedValue({
        id: 'ver-1',
        versionNumber: 1,
      });

      mockPrisma.certificateTemplate.update.mockResolvedValue({
        id: 'tmpl-1',
        activeVersionId: 'ver-1',
      });

      const result = await service.createTemplate('prof-1', 'user-1', {
        title: 'Cyber Security Certificate',
        category: CredentialCategory.PROFESSIONAL_CERTIFICATION,
        presetId: 'modern-dark',
      });

      expect(result.id).toBe('tmpl-1');
      expect(mockPrisma.certificateTemplate.create).toHaveBeenCalled();
      expect(mockPrisma.certificateTemplateVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            versionNumber: 1,
            templateId: 'tmpl-1',
          }),
        }),
      );
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.TEMPLATE_CREATED,
        }),
      );
    });

    it('should throw NotFoundException if issuer profile does not exist', async () => {
      mockPrisma.issuerProfile.findUnique.mockResolvedValue(null);

      await expect(
        service.createTemplate('non-existent', 'user-1', {
          title: 'Test',
        }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('publishVersion', () => {
    it('should increment version number and set activeVersionId', async () => {
      mockPrisma.certificateTemplate.findUnique.mockResolvedValue({
        id: 'tmpl-1',
        issuerProfileId: 'prof-1',
        versions: [{ versionNumber: 1 }],
      });

      mockPrisma.certificateTemplateVersion.findFirst.mockResolvedValue({
        versionNumber: 1,
      });

      mockPrisma.certificateTemplateVersion.create.mockResolvedValue({
        id: 'ver-2',
        versionNumber: 2,
      });

      mockPrisma.certificateTemplate.update.mockResolvedValue({
        id: 'tmpl-1',
        activeVersionId: 'ver-2',
      });

      const result = await service.publishVersion('tmpl-1', 'prof-1', 'user-1', {
        layoutConfig: { orientation: 'LANDSCAPE', elements: [] },
        changeSummary: 'Updated border and colors',
      });

      expect(mockPrisma.certificateTemplateVersion.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            versionNumber: 2,
            changeSummary: 'Updated border and colors',
          }),
        }),
      );
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.TEMPLATE_VERSION_PUBLISHED,
        }),
      );
    });
  });

  describe('duplicateTemplate', () => {
    it('should clone template metadata and active version layout', async () => {
      mockPrisma.certificateTemplate.findUnique.mockResolvedValue({
        id: 'tmpl-1',
        title: 'DevOps Diploma',
        description: 'Cloud training',
        category: CredentialCategory.COURSE_COMPLETION,
        orientation: TemplateOrientation.LANDSCAPE,
        issuerProfileId: 'prof-1',
        versions: [
          {
            versionNumber: 1,
            layoutConfig: { elements: [] },
            sampleData: { recipient_name: 'Test' },
          },
        ],
      });

      mockPrisma.certificateTemplate.create.mockResolvedValue({
        id: 'tmpl-2',
        title: 'DevOps Diploma (Copy)',
      });

      mockPrisma.certificateTemplateVersion.create.mockResolvedValue({
        id: 'ver-cloned',
        versionNumber: 1,
      });

      mockPrisma.certificateTemplate.update.mockResolvedValue({
        id: 'tmpl-2',
        activeVersionId: 'ver-cloned',
      });

      const result = await service.duplicateTemplate('tmpl-1', 'prof-1', 'user-1');

      expect(mockPrisma.certificateTemplate.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            title: 'DevOps Diploma (Copy)',
          }),
        }),
      );
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.TEMPLATE_DUPLICATED,
        }),
      );
    });
  });

  describe('archiveTemplate', () => {
    it('should soft-archive template', async () => {
      mockPrisma.certificateTemplate.findUnique.mockResolvedValue({
        id: 'tmpl-1',
        issuerProfileId: 'prof-1',
        title: 'Old Template',
      });

      mockPrisma.certificateTemplate.update.mockResolvedValue({
        id: 'tmpl-1',
        title: 'Old Template',
        isArchived: true,
      });

      const result = await service.archiveTemplate('tmpl-1', 'prof-1', 'user-1');

      expect(result.message).toContain('archived');
      expect(mockPrisma.certificateTemplate.update).toHaveBeenCalledWith({
        where: { id: 'tmpl-1' },
        data: { isArchived: true },
      });
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.TEMPLATE_ARCHIVED,
        }),
      );
    });
  });

  describe('previewTemplate', () => {
    it('should interpolate dynamic variables into text elements', () => {
      const dto = {
        orientation: TemplateOrientation.LANDSCAPE,
        layoutConfig: {
          dimensions: { width: 297, height: 210, unit: 'mm' },
          background: { type: 'color', value: '#FFFFFF' },
          elements: [
            {
              id: 'el-1',
              type: 'text',
              name: 'Recipient',
              content: 'Awarded to {{recipient_name}} for {{course_title}}',
            },
          ],
        },
        mockData: {
          recipient_name: 'Ada Lovelace',
          course_title: 'Computer Science',
        },
      };

      const preview = service.previewTemplate(dto as any);

      expect(preview.elements[0].content).toBe(
        'Awarded to Ada Lovelace for Computer Science',
      );
    });

    it('should throw BadRequestException if layoutConfig is invalid', () => {
      expect(() =>
        service.previewTemplate({
          orientation: TemplateOrientation.LANDSCAPE,
          layoutConfig: {} as any,
        }),
      ).toThrow(BadRequestException);
    });
  });
});
