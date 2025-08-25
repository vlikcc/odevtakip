import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, IsArray, IsEnum } from 'class-validator';
import { SubmissionStatus } from '../../../entities';

export class UpdateSubmissionDto {
  @IsOptional()
  @IsString({ message: 'Metin açıklaması metin olmalıdır' })
  textMd?: string;

  @IsOptional()
  @IsArray({ message: 'Ekler dizi olmalıdır' })
  attachmentsJson?: any[];

  @IsOptional()
  @IsEnum(SubmissionStatus, { message: 'Geçersiz teslim durumu' })
  status?: SubmissionStatus;
}
