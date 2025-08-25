import { IsInt, IsNotEmpty, IsArray, ArrayMinSize } from 'class-validator';

export class AddStudentDto {
  @IsInt({ each: true, message: 'Öğrenci ID\'leri sayı olmalıdır' })
  @IsArray({ message: 'Öğrenci ID\'leri dizi olmalıdır' })
  @ArrayMinSize(1, { message: 'En az bir öğrenci ekleyin' })
  studentIds: number[];
}
