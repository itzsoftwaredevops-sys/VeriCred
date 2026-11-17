import {
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CredentialCategory, CourseStatus } from '@prisma/client';

export class UpdateCourseDto {
  @ApiPropertyOptional({
    description: 'Title of the course, training program, or workshop',
  })
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'Course title must be at least 3 characters' })
  @MaxLength(140, { message: 'Course title cannot exceed 140 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title?: string;

  @ApiPropertyOptional({
    description: 'Course catalog or syllabus code',
  })
  @IsString()
  @IsOptional()
  @MaxLength(30)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  code?: string;

  @ApiPropertyOptional({
    enum: CredentialCategory,
  })
  @IsEnum(CredentialCategory)
  @IsOptional()
  category?: CredentialCategory;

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
  })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  instructorName?: string;

  @ApiPropertyOptional({
    description: 'Total instructional or workshop duration in hours',
  })
  @IsNumber()
  @IsPositive()
  @IsOptional()
  durationHours?: number;

  @ApiPropertyOptional({
    description: 'Course start date (ISO 8601)',
  })
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @ApiPropertyOptional({
    description: 'Course conclusion date (ISO 8601)',
  })
  @IsDateString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Criteria required to graduate and receive certification',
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
  })
  @IsEnum(CourseStatus)
  @IsOptional()
  status?: CourseStatus;
}
