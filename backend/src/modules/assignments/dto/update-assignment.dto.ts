import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, IsDateString, IsEnum, IsInt, IsArray } from 'class-validator';
import { AssignmentVisibilityScope } from '../../../entities';

export class UpdateAssignmentDto {
  @IsOptional()
  @IsString({ message: 'Başlık metin olmalıdır' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'Açıklama metin olmalıdır' })
  bodyMd?: string;

  @IsOptional()
  @IsString({ message: 'Konu metin olmalıdır' })
  subject?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Geçerli bir tarih giriniz' })
  dueAt?: string;

  @IsOptional()
  @IsEnum(AssignmentVisibilityScope, { message: 'Geçersiz görünürlük tipi' })
  visibilityScope?: AssignmentVisibilityScope;

  @IsOptional()
  @IsInt({ message: 'Sınıf ID sayı olmalıdır' })
  classId?: number;

  @IsOptional()
  @IsArray({ message: 'Öğrenci ID\'leri dizi olmalıdır' })
  @IsInt({ each: true, message: 'Öğrenci ID\'leri sayı olmalıdır' })
  targetStudentIds?: number[];

  @IsOptional()
  @IsArray({ message: 'Ekler dizi olmalıdır' })
  attachmentsJson?: any[];
}
