import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateCredentialDto {
  @IsString()
  @IsNotEmpty({ message: 'Title is required (e.g. Bachelor of Technology in Computer Science)' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'Recipient name is required' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  recipientName: string;

  @IsString()
  @IsNotEmpty({ message: 'Recipient matriculation number is required' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  recipientMatric: string;

  @IsEmail({}, { message: 'A valid recipient email is required' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  recipientEmail: string;

  @IsString()
  @IsNotEmpty({ message: 'Graduation date is required' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Graduation date must be in YYYY-MM-DD format (e.g. 2026-07-15)',
  })
  graduationDate: string;

  @IsString()
  @IsNotEmpty({ message: 'Degree class is required (e.g. First Class Honours)' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  degreeClass: string;

  @IsString()
  @IsNotEmpty({ message: 'Major is required (e.g. Computer Science)' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  major: string;

  @IsNumber()
  @IsOptional()
  @Min(0.0)
  @Max(5.0)
  gpa?: number;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;

  // Optional for SUPER_ADMIN only
  @IsString()
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  institutionCode?: string;
}
