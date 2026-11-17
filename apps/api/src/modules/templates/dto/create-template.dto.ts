import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CredentialCategory, TemplateOrientation } from '@prisma/client';

export class CreateTemplateDto {
  @ApiProperty({
    description: 'Title of the certificate template',
    example: 'Executive Software Engineering Certificate',
  })
  @IsString()
  @IsNotEmpty({ message: 'Template title is required' })
  @MinLength(3, { message: 'Template title must be at least 3 characters' })
  @MaxLength(120, { message: 'Template title cannot exceed 120 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @ApiPropertyOptional({
    description: 'Description or intended purpose of this certificate template',
    example: 'Awarded to candidates completing the advanced 12-week cloud architecture program.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @ApiPropertyOptional({
    enum: CredentialCategory,
    description: 'Category of credential this template represents',
    default: CredentialCategory.COURSE_COMPLETION,
  })
  @IsEnum(CredentialCategory)
  @IsOptional()
  category?: CredentialCategory = CredentialCategory.COURSE_COMPLETION;

  @ApiPropertyOptional({
    enum: TemplateOrientation,
    description: 'Orientation of the certificate (LANDSCAPE or PORTRAIT)',
    default: TemplateOrientation.LANDSCAPE,
  })
  @IsEnum(TemplateOrientation)
  @IsOptional()
  orientation?: TemplateOrientation = TemplateOrientation.LANDSCAPE;

  @ApiPropertyOptional({
    description: 'Structured JSON layout specification (elements, styles, positions)',
  })
  @IsObject()
  @IsOptional()
  layoutConfig?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Sample data key-value dictionary for dynamic preview generation',
  })
  @IsObject()
  @IsOptional()
  sampleData?: Record<string, string>;

  @ApiPropertyOptional({
    description: 'Optional template preset identifier to initialize from (e.g., "modern-dark", "classic-diploma", "minimal-clean")',
  })
  @IsString()
  @IsOptional()
  presetId?: string;
}
