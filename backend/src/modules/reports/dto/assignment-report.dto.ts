import { IsOptional, IsInt, IsDateString } from 'class-validator';

export class AssignmentReportDto {
  @IsOptional()
  @IsInt({ message: 'Sınıf ID sayı olmalıdır' })
  classId?: number;

  @IsOptional()
  @IsDateString({}, { message: 'Başlangıç tarihi geçerli bir tarih olmalıdır' })
  startDate?: string;

  @IsOptional()
  @IsDateString({}, { message: 'Bitiş tarihi geçerli bir tarih olmalıdır' })
  endDate?: string;
}
