import { IsEmail, IsNotEmpty, IsString, IsEnum, IsOptional, MinLength, IsPhoneNumber } from 'class-validator';
import { UserRole, UserStatus } from '../../../entities';

export class CreateUserDto {
  @IsString({ message: 'Ad metin olmalıdır' })
  @IsNotEmpty({ message: 'Ad zorunludur' })
  name: string;

  @IsEmail({}, { message: 'Geçerli bir e-posta adresi giriniz' })
  @IsNotEmpty({ message: 'E-posta adresi zorunludur' })
  email: string;

  @IsString({ message: 'Şifre metin olmalıdır' })
  @MinLength(8, { message: 'Şifre en az 8 karakter olmalıdır' })
  @IsNotEmpty({ message: 'Şifre zorunludur' })
  password: string;

  @IsEnum(UserRole, { message: 'Geçersiz rol tipi' })
  @IsNotEmpty({ message: 'Rol zorunludur' })
  role: UserRole;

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

