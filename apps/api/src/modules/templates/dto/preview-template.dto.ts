import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TemplateOrientation } from '@prisma/client';

export class PreviewTemplateDto {
  @ApiProperty({
    enum: TemplateOrientation,
    default: TemplateOrientation.LANDSCAPE,
  })
  @IsEnum(TemplateOrientation)
  orientation: TemplateOrientation;

  @ApiProperty({
    description: 'Full layout configuration object to render',
  })
  @IsObject()
  @IsNotEmpty()
  layoutConfig: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Dynamic variable values to interpolate (e.g. { recipient_name: "Adeola Adeleke", course_title: "Full-Stack Web3 Engineering" })',
  })
  @IsObject()
  @IsOptional()
  mockData?: Record<string, string>;
}
