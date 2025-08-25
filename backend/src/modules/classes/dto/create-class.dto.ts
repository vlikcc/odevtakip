import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateClassDto {
  @IsString({ message: 'Sınıf adı metin olmalıdır' })
  @IsNotEmpty({ message: 'Sınıf adı zorunludur' })
  name: string;

  @IsOptional()
  @IsString({ message: 'Sınıf seviyesi metin olmalıdır' })
  gradeLevel?: string;

  @IsOptional()
  @IsString({ message: 'Açıklama metin olmalıdır' })
  description?: string;
}
