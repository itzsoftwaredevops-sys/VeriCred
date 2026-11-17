import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PublishVersionDto {
  @ApiProperty({
    description: 'Structured layout configuration JSON to be immutably recorded for this version',
  })
  @IsObject()
  @IsNotEmpty({ message: 'Layout configuration is required to publish a version' })
  layoutConfig: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Sample data key-value dictionary for rendering preview',
  })
  @IsObject()
  @IsOptional()
  sampleData?: Record<string, string>;

  @ApiPropertyOptional({
    description: 'Summary of modifications in this version (e.g., "Updated authorized signatory and added gold foil border")',
  })
  @IsString()
  @IsOptional()
  @MaxLength(250)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  changeSummary?: string;
}
