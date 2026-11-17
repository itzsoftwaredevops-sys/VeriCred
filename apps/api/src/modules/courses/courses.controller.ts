import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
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
import { CoursesService } from './courses.service';
import { IssuersService } from '../issuers/issuers.service';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser, AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { CredentialCategory, CourseStatus } from '@prisma/client';

@ApiTags('Courses & Training Programmes')
@Controller('courses')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class CoursesController {
  constructor(
    private readonly coursesService: CoursesService,
    private readonly issuersService: IssuersService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a new course, training program, or workshop' })
  @ApiResponse({ status: 201, description: 'Course created successfully' })
  async createCourse(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateCourseDto,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) {
      throw new NotFoundException('Please create an Issuer Profile before creating courses.');
    }
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.coursesService.createCourse(profile.id, user.id, dto, meta);
  }

  @Get()
  @ApiOperation({ summary: 'List all courses belonging to current issuer' })
  @ApiResponse({ status: 200, description: 'List of courses returned' })
  async listCourses(
    @CurrentUser() user: AuthenticatedUser,
    @Query('search') search?: string,
    @Query('category') category?: CredentialCategory,
    @Query('status') status?: CourseStatus,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) return [];
    return this.coursesService.findAll(profile.id, { search, category, status });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get course details by ID' })
  @ApiResponse({ status: 200, description: 'Course details returned' })
  async getCourse(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    return this.coursesService.findById(id, profile?.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update course details' })
  @ApiResponse({ status: 200, description: 'Course updated successfully' })
  async updateCourse(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateCourseDto,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile not found');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.coursesService.updateCourse(id, profile.id, user.id, dto, meta);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Archive a course (soft delete)' })
  @ApiResponse({ status: 200, description: 'Course archived successfully' })
  async archiveCourse(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Req() req: Request,
  ) {
    const profile = await this.issuersService.resolveUserProfile(user.id, user.institutionId);
    if (!profile) throw new NotFoundException('Issuer profile not found');
    const meta = { ip: req.ip, userAgent: req.headers['user-agent'] };
    return this.coursesService.archiveCourse(id, profile.id, user.id, meta);
  }
}
