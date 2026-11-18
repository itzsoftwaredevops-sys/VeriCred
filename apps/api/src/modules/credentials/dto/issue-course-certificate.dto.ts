import {
  IsNotEmpty,
  IsString,
  IsOptional,
  IsEmail,
  IsISO8601,
  IsUUID,
  IsNumber,
  Min,
} from 'class-validator';

export class IssueCourseCertificateDto {
  @IsUUID()
  @IsNotEmpty()
  courseId: string;

  @IsString()
  @IsNotEmpty()
  recipientName: string;

  @IsEmail()
  @IsNotEmpty()
  recipientEmail: string;

  @IsString()
  @IsOptional()
  recipientMatric?: string;

  @IsISO8601()
  @IsNotEmpty()
  completionDate: string;

  @IsString()
  @IsOptional()
  grade?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  gpa?: number;

  @IsOptional()
  metadata?: Record<string, any>;
}
