import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { CredentialCategory, TemplateOrientation } from '@prisma/client';

export class UpdateTemplateDto {
  @ApiPropertyOptional({
    description: 'Title of the certificate template',
    example: 'Executive Software Engineering Certificate',
  })
  @IsString()
  @IsOptional()
  @MinLength(3, { message: 'Template title must be at least 3 characters' })
  @MaxLength(120, { message: 'Template title cannot exceed 120 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title?: string;

  @ApiPropertyOptional({
    description: 'Description or intended purpose of this certificate template',
  })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @ApiPropertyOptional({
    enum: CredentialCategory,
  })
  @IsEnum(CredentialCategory)
  @IsOptional()
  category?: CredentialCategory;

  @ApiPropertyOptional({
    enum: TemplateOrientation,
  })
  @IsEnum(TemplateOrientation)
  @IsOptional()
  orientation?: TemplateOrientation;

  @ApiPropertyOptional({
    description: 'Draft layout configuration updates (will update or prepare new version)',
  })
  @IsObject()
  @IsOptional()
  layoutConfig?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Updated sample data key-value dictionary for dynamic preview generation',
  })
  @IsObject()
  @IsOptional()
  sampleData?: Record<string, string>;
}
