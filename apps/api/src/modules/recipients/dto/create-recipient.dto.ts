import {
  IsEmail,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRecipientDto {
  @ApiProperty({
    description: 'Official legal or full name of the recipient',
    example: 'Alexander O. Adeleke',
  })
  @IsString()
  @IsNotEmpty({ message: 'Recipient full name is required' })
  @MinLength(2, { message: 'Full name must be at least 2 characters' })
  @MaxLength(120, { message: 'Full name cannot exceed 120 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  fullName: string;

  @ApiProperty({
    description: 'Direct email address of recipient where notifications/credentials can be delivered',
    example: 'alex.adeleke@example.com',
  })
  @IsEmail({}, { message: 'A valid email address is required' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email: string;

  @ApiPropertyOptional({
    description: 'Contact phone number (optional)',
    example: '+2348012345678',
  })
  @IsString()
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  phone?: string;

  @ApiPropertyOptional({
    description: 'External identification number (e.g. matriculation number, employee ID, student registration)',
    example: 'STU-2026-0891',
  })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  externalId?: string;

  @ApiPropertyOptional({
    description: 'Optional structured metadata attributes (e.g. cohort, department, capstone score, honours)',
  })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
