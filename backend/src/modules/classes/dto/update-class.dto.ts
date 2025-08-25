import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString } from 'class-validator';

export class UpdateClassDto {
  @IsOptional()
  @IsString({ message: 'Sınıf adı metin olmalıdır' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Sınıf seviyesi metin olmalıdır' })
  gradeLevel?: string;

  @IsOptional()
  @IsString({ message: 'Açıklama metin olmalıdır' })
  description?: string;
}
