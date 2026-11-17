import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { AuditAction, CourseStatus, CredentialCategory } from '@prisma/client';

export interface RequestMeta {
  ip?: string;
  userAgent?: string;
}

@Injectable()
export class CoursesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Create a new course or training programme
   */
  async createCourse(
    issuerProfileId: string,
    userId: string,
    dto: CreateCourseDto,
    meta?: RequestMeta,
  ) {
    const issuer = await this.prisma.issuerProfile.findUnique({
      where: { id: issuerProfileId },
    });
    if (!issuer) {
      throw new NotFoundException('Issuer profile not found');
    }

    if (dto.templateId) {
      const template = await this.prisma.certificateTemplate.findUnique({
        where: { id: dto.templateId },
      });
      if (!template || template.issuerProfileId !== issuerProfileId) {
        throw new BadRequestException('Selected certificate template was not found for this issuer');
      }
    }

    const course = await this.prisma.course.create({
      data: {
        issuerProfileId,
        title: dto.title,
        code: dto.code,
        category: dto.category || CredentialCategory.COURSE_COMPLETION,
        description: dto.description,
        instructorName: dto.instructorName,
        durationHours: dto.durationHours,
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        completionCriteria: dto.completionCriteria,
        status: dto.status || CourseStatus.ACTIVE,
        templateId: dto.templateId,
      },
      include: {
        template: {
          select: {
            id: true,
            title: true,
            category: true,
            orientation: true,
          },
        },
      },
    });

    await this.auditService.log({
      action: AuditAction.COURSE_CREATED,
      performedById: userId,
      institutionId: issuer.institutionId ?? undefined,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        courseId: course.id,
        title: course.title,
        category: course.category,
      },
    });

    return course;
  }

  /**
   * List all courses belonging to the issuer with optional filters
   */
  async findAll(
    issuerProfileId: string,
    params?: { search?: string; category?: CredentialCategory; status?: CourseStatus },
  ) {
    const { search, category, status } = params || {};

    return this.prisma.course.findMany({
      where: {
        issuerProfileId,
        ...(status ? { status } : { status: { not: CourseStatus.ARCHIVED } }),
        ...(category ? { category } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: 'insensitive' } },
                { code: { contains: search, mode: 'insensitive' } },
                { instructorName: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        template: {
          select: {
            id: true,
            title: true,
            category: true,
            orientation: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Find a specific course by ID
   */
  async findById(id: string, issuerProfileId?: string) {
    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        template: {
          include: {
            versions: {
              orderBy: { versionNumber: 'desc' },
              take: 1,
            },
          },
        },
        issuerProfile: {
          select: {
            id: true,
            displayName: true,
            trustTier: true,
            logoUrl: true,
          },
        },
      },
    });

    if (!course) {
      throw new NotFoundException(`Course '${id}' not found`);
    }

    if (issuerProfileId && course.issuerProfileId !== issuerProfileId) {
      throw new ForbiddenException('Access denied to this course record');
    }

    return course;
  }

  /**
   * Update course details
   */
  async updateCourse(
    id: string,
    issuerProfileId: string,
    userId: string,
    dto: UpdateCourseDto,
    meta?: RequestMeta,
  ) {
    const existing = await this.findById(id, issuerProfileId);

    if (dto.templateId) {
      const template = await this.prisma.certificateTemplate.findUnique({
        where: { id: dto.templateId },
      });
      if (!template || template.issuerProfileId !== issuerProfileId) {
        throw new BadRequestException('Selected certificate template was not found for this issuer');
      }
    }

    const updated = await this.prisma.course.update({
      where: { id },
      data: {
        title: dto.title ?? existing.title,
        code: dto.code !== undefined ? dto.code : existing.code,
        category: dto.category ?? existing.category,
        description: dto.description !== undefined ? dto.description : existing.description,
        instructorName: dto.instructorName !== undefined ? dto.instructorName : existing.instructorName,
        durationHours: dto.durationHours !== undefined ? dto.durationHours : existing.durationHours,
        startDate: dto.startDate ? new Date(dto.startDate) : existing.startDate,
        endDate: dto.endDate ? new Date(dto.endDate) : existing.endDate,
        completionCriteria: dto.completionCriteria !== undefined ? dto.completionCriteria : existing.completionCriteria,
        status: dto.status ?? existing.status,
        templateId: dto.templateId !== undefined ? dto.templateId : existing.templateId,
      },
      include: {
        template: {
          select: {
            id: true,
            title: true,
            category: true,
          },
        },
      },
    });

    await this.auditService.log({
      action: AuditAction.COURSE_UPDATED,
      performedById: userId,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: {
        courseId: id,
        changes: dto,
      },
    });

    return updated;
  }

  /**
   * Soft-archive a course
   */
  async archiveCourse(
    id: string,
    issuerProfileId: string,
    userId: string,
    meta?: RequestMeta,
  ) {
    const course = await this.findById(id, issuerProfileId);

    const archived = await this.prisma.course.update({
      where: { id },
      data: { status: CourseStatus.ARCHIVED },
    });

    await this.auditService.log({
      action: AuditAction.COURSE_ARCHIVED,
      performedById: userId,
      ipAddress: meta?.ip,
      userAgent: meta?.userAgent,
      details: { courseId: id, title: course.title },
    });

    return { message: `Course '${course.title}' has been archived successfully.` };
  }
}
