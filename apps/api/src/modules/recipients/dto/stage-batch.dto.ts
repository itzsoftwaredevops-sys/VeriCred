import {
  IsArray,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateRecipientDto } from './create-recipient.dto';

export class StageBatchDto {
  @ApiProperty({
    description: 'Original name of the uploaded CSV file',
    example: 'cohort_november_2026.csv',
  })
  @IsString()
  @IsNotEmpty({ message: 'File name is required' })
  fileName: string;

  @ApiProperty({
    description: 'Array of validated recipient records to stage for issuance',
    type: [CreateRecipientDto],
  })
  @IsArray()
  @IsNotEmpty({ message: 'Validated recipients list cannot be empty' })
  recipients: CreateRecipientDto[];

  @ApiPropertyOptional({
    description: 'Optional course ID to bind this recipient batch to',
  })
  @IsString()
  @IsOptional()
  courseId?: string;
}
