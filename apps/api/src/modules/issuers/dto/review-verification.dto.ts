import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type ReviewAction = 'APPROVE' | 'REJECT' | 'SUSPEND' | 'REINSTATE';

export class ReviewVerificationDto {
  @ApiProperty({
    description: 'Administrative decision on the verification submission',
    enum: ['APPROVE', 'REJECT', 'SUSPEND', 'REINSTATE'],
    example: 'APPROVE',
  })
  @IsIn(['APPROVE', 'REJECT', 'SUSPEND', 'REINSTATE'], {
    message: 'Action must be one of: APPROVE, REJECT, SUSPEND, REINSTATE',
  })
  action: ReviewAction;

  @ApiPropertyOptional({
    description: 'Mandatory reason explaining rejection if action is REJECT',
    example: 'Submitted CAC document could not be verified on the corporate registry portal.',
  })
  @ValidateIf((o) => o.action === 'REJECT')
  @IsNotEmpty({ message: 'A rejection reason is strictly required when rejecting a verification submission' })
  @IsString()
  @MaxLength(500)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  rejectionReason?: string;

  @ApiPropertyOptional({
    description: 'Internal reviewer audit notes',
    example: 'Verified against CAC public search and validated TIN with FIRS.',
  })
  @IsString()
  @IsOptional()
  @MaxLength(1000)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  notes?: string;
}
