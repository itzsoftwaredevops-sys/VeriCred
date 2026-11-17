import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CredentialCategory, CourseStatus } from '@prisma/client';

export class CreateCourseDto {
  @ApiProperty({
    description: 'Title of the course, training program, or workshop',
    example: 'Full-Stack Smart Contract Engineering Bootcamp',
  })
  @IsString()
  @IsNotEmpty({ message: 'Course title is required' })
  @MinLength(3, { message: 'Course title must be at least 3 characters' })
  @MaxLength(140, { message: 'Course title cannot exceed 140 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @ApiPropertyOptional({
    description: 'Course catalog or syllabus code',
    example: 'WEB3-401',
  })
  @IsString()
  @IsOptional()
  @MaxLength(30)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  code?: string;

  @ApiPropertyOptional({
    enum: CredentialCategory,
    default: CredentialCategory.COURSE_COMPLETION,
  })
  @IsEnum(CredentialCategory)
  @IsOptional()
  category?: CredentialCategory = CredentialCategory.COURSE_COMPLETION;

  @ApiPropertyOptional({
    description: 'Comprehensive curriculum description and learning outcomes',
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @ApiPropertyOptional({
    description: 'Lead instructor or course director name',
    example: 'Engr. Damilola Adeleke',
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  instructorName?: string;

  @ApiPropertyOptional({
    description: 'Total instructional or workshop duration in hours',
    example: 72,
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  durationHours?: number;

  @ApiPropertyOptional({
    description: 'Course start date (ISO 8601)',
    example: '2026-09-01T09:00:00Z',
  })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Course conclusion date (ISO 8601)',
    example: '2026-11-15T17:00:00Z',
  })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Criteria required to graduate and receive certification',
    example: 'Minimum 80% attendance and successful defense of capstone decentralized application.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  completionCriteria?: string;

  @ApiPropertyOptional({
    description: 'ID of the default certificate template associated with this course',
  })
  @IsString()
  @IsOptional()
  templateId?: string;

  @ApiPropertyOptional({
    enum: CourseStatus,
    default: CourseStatus.ACTIVE,
  })
  @IsEnum(CourseStatus)
  @IsOptional()
  status?: CourseStatus = CourseStatus.ACTIVE;
}
