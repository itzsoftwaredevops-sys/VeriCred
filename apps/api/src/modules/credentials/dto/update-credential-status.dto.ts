import { IsEnum, IsNotEmpty, IsOptional, IsString, MinLength, ValidateIf } from 'class-validator';
import { CredentialStatus } from '@prisma/client';
import { Transform } from 'class-transformer';

export class UpdateCredentialStatusDto {
  @IsEnum(CredentialStatus, {
    message: 'Status must be one of: ACTIVE, SUSPENDED, REVOKED',
  })
  status: CredentialStatus;

  @ValidateIf((o) => o.status === CredentialStatus.SUSPENDED || o.status === CredentialStatus.REVOKED)
  @IsNotEmpty({ message: 'A justification reason is required when suspending or revoking a credential' })
  @IsString()
  @MinLength(5, { message: 'Reason must be at least 5 characters long' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  reason?: string;
}
