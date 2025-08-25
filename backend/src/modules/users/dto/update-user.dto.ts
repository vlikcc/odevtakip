import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, IsEnum, IsPhoneNumber } from 'class-validator';
import { UserRole, UserStatus } from '../../../entities';

export class UpdateUserDto {
  @IsOptional()
  @IsString({ message: 'Ad metin olmalıdır' })
  name?: string;

  @IsOptional()
  @IsString({ message: 'Telefon metin olmalıdır' })
  @IsPhoneNumber('TR', { message: 'Geçerli bir telefon numarası giriniz' })
  phone?: string;

  @IsOptional()
  @IsEnum(UserStatus, { message: 'Geçersiz durum' })
  status?: UserStatus;

  @IsOptional()
  @IsString({ message: 'Sınıf seviyesi metin olmalıdır' })
  gradeLevel?: string;
}

