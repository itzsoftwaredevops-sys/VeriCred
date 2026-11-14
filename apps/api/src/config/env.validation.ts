import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, validateSync } from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @IsOptional()
  PORT: number = 4000;

  @IsString()
  @IsNotEmpty()
  DATABASE_URL: string;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET: string;

  @IsString()
  @IsOptional()
  JWT_EXPIRES_IN: string = '15m';

  @IsString()
  @IsNotEmpty()
  @Matches(/^(https?|wss?):\/\/.+/, {
    message: 'RPC_URL must be a valid HTTP(S) or WS(S) URL',
  })
  RPC_URL: string;

  @IsNumber()
  @IsNotEmpty()
  CHAIN_ID: number;

  @IsString()
  @IsNotEmpty()
  CONTRACT_ADDRESS: string;

  @IsString()
  @IsNotEmpty()
  RELAYER_PRIVATE_KEY: string;
}

export function validateEnvironment(config: Record<string, unknown>) {
  // Support SEPOLIA_RPC_URL fallback when RPC_URL is not explicitly provided
  const normalizedConfig: Record<string, unknown> = { ...config };
  if (!normalizedConfig.RPC_URL && normalizedConfig.SEPOLIA_RPC_URL) {
    normalizedConfig.RPC_URL = normalizedConfig.SEPOLIA_RPC_URL;
  }

  const validatedConfig = plainToInstance(EnvironmentVariables, normalizedConfig, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(`Environment validation failed: ${errors.toString()}`);
  }
  return validatedConfig;
}
