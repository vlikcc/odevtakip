import { IsString, IsNotEmpty, IsOptional, IsDateString, IsEnum, IsInt, IsArray, ArrayMinSize } from 'class-validator';
import { AssignmentVisibilityScope } from '../../../entities';

export class CreateAssignmentDto {
  @IsString({ message: 'Başlık metin olmalıdır' })
  @IsNotEmpty({ message: 'Başlık zorunludur' })
  title: string;

  @IsOptional()
  @IsString({ message: 'Açıklama metin olmalıdır' })
  bodyMd?: string;

  @IsOptional()
  @IsString({ message: 'Konu metin olmalıdır' })
  subject?: string;

  @IsDateString({}, { message: 'Geçerli bir tarih giriniz' })
  @IsNotEmpty({ message: 'Teslim tarihi zorunludur' })
  dueAt: string;

  @IsEnum(AssignmentVisibilityScope, { message: 'Geçersiz görünürlük tipi' })
  @IsNotEmpty({ message: 'Görünürlük tipi zorunludur' })
  visibilityScope: AssignmentVisibilityScope;

  @IsOptional()
  @IsInt({ message: 'Sınıf ID sayı olmalıdır' })
  classId?: number;

  @IsOptional()
  @IsArray({ message: 'Öğrenci ID\'leri dizi olmalıdır' })
  @IsInt({ each: true, message: 'Öğrenci ID\'leri sayı olmalıdır' })
  @ArrayMinSize(1, { message: 'En az bir öğrenci seçin' })
  targetStudentIds?: number[];

  @IsOptional()
  @IsArray({ message: 'Ekler dizi olmalıdır' })
  attachmentsJson?: any[];
}
