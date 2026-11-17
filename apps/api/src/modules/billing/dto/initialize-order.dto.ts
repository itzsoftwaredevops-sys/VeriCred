import { IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class InitializeOrderDto {
  @IsString()
  @IsNotEmpty()
  planCode: string;

  @IsString()
  @IsOptional()
  idempotencyKey?: string;

  @IsString()
  @IsOptional()
  callbackUrl?: string;
}
