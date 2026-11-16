import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IssuerTrustTier } from '@prisma/client';

export class SubmitVerificationDto {
  @ApiProperty({
    enum: IssuerTrustTier,
    description: 'Target trust tier being verified (TIER_1_IDENTITY_VERIFIED or TIER_2_ORGANISATION_VERIFIED)',
    example: IssuerTrustTier.TIER_2_ORGANISATION_VERIFIED,
  })
  @IsEnum(IssuerTrustTier, {
    message: 'Submitted tier must be TIER_1_IDENTITY_VERIFIED or TIER_2_ORGANISATION_VERIFIED',
  })
  submittedTier: IssuerTrustTier;

  @ApiProperty({
    description: 'Classification of submitted document (e.g., CAC_CERTIFICATE, TAX_CLEARANCE, GOVERNMENT_ID, OPERATING_LICENSE)',
    example: 'CAC_REGISTRATION',
  })
  @IsString()
  @IsNotEmpty({ message: 'Document type is required' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  documentType: string;

  @ApiProperty({
    description: 'Secure, accessible URL of the document file (PDF or image)',
    example: 'https://docs.vericred.org/verifications/cac-rc123456.pdf',
  })
  @IsUrl({}, { message: 'Document URL must be a valid URL' })
  documentUrl: string;

  @ApiPropertyOptional({
    description: 'Structured metadata regarding the document (e.g., RC number, TIN, NIN, expiration)',
    example: { registrationNumber: 'RC-1492021', issuingAuthority: 'Corporate Affairs Commission' },
  })
  @IsObject()
  @IsOptional()
  documentMetadata?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Optional supporting notes for the compliance reviewer',
    example: 'Registered in 2021 as a private educational tech training institute.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  notes?: string;
}
