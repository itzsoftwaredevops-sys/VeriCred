import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PricingPlanType } from '@prisma/client';

export class CreatePlanDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(PricingPlanType)
  type: PricingPlanType;

  @IsNumber()
  @Min(0)
  priceAmount: number;

  @IsString()
  @IsOptional()
  currency?: string = 'NGN';

  @IsNumber()
  @Min(1)
  creditAmount: number;

  @IsOptional()
  metadata?: Record<string, any>;
}
