import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ValidateCsvDto {
  @ApiProperty({
    description: 'Raw CSV text payload to be parsed and validated',
    example: 'fullName,email,externalId\nAlexander Adeleke,alex@example.com,STU-001\nZainab Aminu,zainab@example.com,STU-002',
  })
  @IsString()
  @IsNotEmpty({ message: 'CSV content string is required' })
  csvContent: string;

  @ApiPropertyOptional({
    description: 'Original name of uploaded CSV file',
    example: 'graduating_class_2026.csv',
  })
  @IsString()
  @IsOptional()
  fileName?: string = 'recipients.csv';

  @ApiPropertyOptional({
    description: 'Field mapping dictionary from CSV header names to model fields (fullName, email, phone, externalId)',
    example: { 'Student Name': 'fullName', 'Email Address': 'email', 'Matric': 'externalId' },
  })
  @IsObject()
  @IsOptional()
  fieldMapping?: Record<string, string>;
}
