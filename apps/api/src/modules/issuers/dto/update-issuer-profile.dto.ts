import {
  IsEmail,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateIssuerProfileDto {
  @ApiPropertyOptional({
    description: 'Official legal or professional display name',
    example: 'Apex Tech Institute',
  })
  @IsString()
  @IsOptional()
  @MinLength(2, { message: 'Display name must be at least 2 characters' })
  @MaxLength(120, { message: 'Display name cannot exceed 120 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  displayName?: string;

  @ApiPropertyOptional({
    description: 'Detailed description of the organization or educator',
    example: 'Accredited training center providing software engineering and cloud certifications.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  description?: string;

  @ApiPropertyOptional({
    description: 'Logo or profile image URL',
    example: 'https://cdn.vericred.org/logos/apex.png',
  })
  @IsUrl({}, { message: 'Logo URL must be a valid URL' })
  @IsOptional()
  logoUrl?: string;

  @ApiPropertyOptional({
    description: 'Authorized signatory signature image URL',
    example: 'https://cdn.vericred.org/signatures/dean.png',
  })
  @IsUrl({}, { message: 'Signature URL must be a valid URL' })
  @IsOptional()
  signatureUrl?: string;

  @ApiPropertyOptional({
    description: 'Official primary contact email address',
    example: 'admissions@apextech.ng',
  })
  @IsEmail({}, { message: 'A valid contact email is required' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  contactEmail?: string;

  @ApiPropertyOptional({
    description: 'Primary contact phone number',
    example: '+2348012345678',
  })
  @IsString()
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  contactPhone?: string;

  @ApiPropertyOptional({
    description: 'Country of operation',
    example: 'Nigeria',
  })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({
    description: 'State / Province / Region',
    example: 'Lagos',
  })
  @IsString()
  @IsOptional()
  state?: string;

  @ApiPropertyOptional({
    description: 'City / Municipality',
    example: 'Ikeja',
  })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({
    description: 'Official website URL',
    example: 'https://apextech.ng',
  })
  @IsUrl({}, { message: 'Website must be a valid URL' })
  @IsOptional()
  website?: string;
}
