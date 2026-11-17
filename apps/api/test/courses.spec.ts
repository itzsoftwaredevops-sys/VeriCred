import { CoursesService } from '../src/modules/courses/courses.service';
import {
  AuditAction,
  CourseStatus,
  CredentialCategory,
} from '@prisma/client';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('CoursesService (Unit Tests)', () => {
  let service: CoursesService;
  let mockPrisma: any;
  let mockAudit: any;

  beforeEach(() => {
    mockPrisma = {
      issuerProfile: {
        findUnique: jest.fn(),
      },
      certificateTemplate: {
        findUnique: jest.fn(),
      },
      course: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    mockAudit = {
      log: jest.fn().mockResolvedValue(null),
    };

    service = new CoursesService(mockPrisma as any, mockAudit as any);
  });

  describe('createCourse', () => {
    it('should create course and link default certificate template', async () => {
      mockPrisma.issuerProfile.findUnique.mockResolvedValue({
        id: 'prof-1',
        institutionId: 'inst-1',
      });

      mockPrisma.certificateTemplate.findUnique.mockResolvedValue({
        id: 'tmpl-1',
        issuerProfileId: 'prof-1',
      });

      mockPrisma.course.create.mockResolvedValue({
        id: 'crs-1',
        title: 'Full-Stack Web3 Bootcamp',
        code: 'FS-301',
        category: CredentialCategory.COURSE_COMPLETION,
        instructorName: 'Engr. Alex Adeleke',
        durationHours: 60,
        status: CourseStatus.ACTIVE,
        templateId: 'tmpl-1',
      });

      const result = await service.createCourse('prof-1', 'user-1', {
        title: 'Full-Stack Web3 Bootcamp',
        code: 'FS-301',
        category: CredentialCategory.COURSE_COMPLETION,
        instructorName: 'Engr. Alex Adeleke',
        durationHours: 60,
        templateId: 'tmpl-1',
      });

      expect(result.id).toBe('crs-1');
      expect(result.title).toBe('Full-Stack Web3 Bootcamp');
      expect(mockPrisma.course.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            title: 'Full-Stack Web3 Bootcamp',
            templateId: 'tmpl-1',
          }),
        }),
      );
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.COURSE_CREATED,
        }),
      );
    });

    it('should throw NotFoundException if issuer profile does not exist', async () => {
      mockPrisma.issuerProfile.findUnique.mockResolvedValue(null);

      await expect(
        service.createCourse('non-existent', 'user-1', {
          title: 'Blockchain 101',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if template does not belong to issuer', async () => {
      mockPrisma.issuerProfile.findUnique.mockResolvedValue({ id: 'prof-1' });
      mockPrisma.certificateTemplate.findUnique.mockResolvedValue({
        id: 'tmpl-other',
        issuerProfileId: 'prof-different',
      });

      await expect(
        service.createCourse('prof-1', 'user-1', {
          title: 'Blockchain 101',
          templateId: 'tmpl-other',
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should list active courses for the issuer', async () => {
      mockPrisma.course.findMany.mockResolvedValue([
        { id: 'crs-1', title: 'Course 1', status: CourseStatus.ACTIVE },
        { id: 'crs-2', title: 'Course 2', status: CourseStatus.DRAFT },
      ]);

      const result = await service.findAll('prof-1');

      expect(result.length).toBe(2);
      expect(mockPrisma.course.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            issuerProfileId: 'prof-1',
          }),
        }),
      );
    });
  });

  describe('updateCourse', () => {
    it('should update course details', async () => {
      mockPrisma.course.findUnique.mockResolvedValue({
        id: 'crs-1',
        title: 'Original Title',
        issuerProfileId: 'prof-1',
      });

      mockPrisma.course.update.mockResolvedValue({
        id: 'crs-1',
        title: 'Updated Title',
        instructorName: 'Dr. Jane Smith',
      });

      const result = await service.updateCourse('crs-1', 'prof-1', 'user-1', {
        title: 'Updated Title',
        instructorName: 'Dr. Jane Smith',
      });

      expect(result.title).toBe('Updated Title');
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.COURSE_UPDATED,
        }),
      );
    });
  });

  describe('archiveCourse', () => {
    it('should soft-archive course', async () => {
      mockPrisma.course.findUnique.mockResolvedValue({
        id: 'crs-1',
        title: 'To Archive',
        issuerProfileId: 'prof-1',
      });

      mockPrisma.course.update.mockResolvedValue({
        id: 'crs-1',
        title: 'To Archive',
        status: CourseStatus.ARCHIVED,
      });

      const result = await service.archiveCourse('crs-1', 'prof-1', 'user-1');

      expect(result.message).toContain('archived');
      expect(mockPrisma.course.update).toHaveBeenCalledWith({
        where: { id: 'crs-1' },
        data: { status: CourseStatus.ARCHIVED },
      });
      expect(mockAudit.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: AuditAction.COURSE_ARCHIVED,
        }),
      );
    });
  });
});
