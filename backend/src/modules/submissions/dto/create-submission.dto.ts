import { IsString, IsOptional, IsArray } from 'class-validator';

export class CreateSubmissionDto {
  @IsOptional()
  @IsString({ message: 'Metin açıklaması metin olmalıdır' })
  textMd?: string;

  @IsOptional()
  @IsArray({ message: 'Ekler dizi olmalıdır' })
  attachmentsJson?: any[];
}
