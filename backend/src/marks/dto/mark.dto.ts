import {
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { MarkType } from '../../common/enums';

export class CreateMarkDto {
  @IsNumber()
  studentId: number;

  @IsEnum(MarkType)
  type: MarkType;

  @IsString()
  @IsOptional()
  title?: string;

  @IsNumber()
  @Min(0)
  score: number;

  @IsNumber()
  @Min(0)
  maxScore: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  weight?: number;

  @IsDateString()
  @IsOptional()
  submissionDate?: string;
}

export class UpdateMarkDto {
  @IsNumber()
  @Min(0)
  @IsOptional()
  score?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  maxScore?: number;

  @IsString()
  @IsOptional()
  reason?: string;
}

export class BatchMarkEntryDto {
  @IsEnum(MarkType)
  type: MarkType;

  @IsString()
  @IsOptional()
  title?: string;

  @IsNumber()
  maxScore: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BatchMarkItemDto)
  entries: BatchMarkItemDto[];
}

export class BatchMarkItemDto {
  @IsNumber()
  studentId: number;

  @IsNumber()
  @Min(0)
  score: number;

  @IsDateString()
  @IsOptional()
  submissionDate?: string;
}
