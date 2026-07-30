import {IsDateString, IsEnum, IsNotEmpty, IsNumber, IsString, Length, Matches, Max, Min} from 'class-validator';

enum Language {
  UZ = 'uz',
  EN = 'en',
  RU = 'ru',
}

export class CreateClientDto {
  @IsString({ message: 'First name must be a string' })
  @IsNotEmpty({ message: 'First name is required' })
  @Length(3, 20, { message: 'First name must be between 3 and 20 characters' })
  first_name: string;

  @IsString({ message: 'Last name must be a string' })
  @IsNotEmpty({ message: 'Last name is required' })
  @Length(3, 20, { message: 'Last name must be between 3 and 20 characters' })
  last_name: string;

  @IsString({ message: 'Phone number must be a string' })
  @IsNotEmpty({ message: 'Phone number is required' })
  @Matches(/^\+?998(90|91|93|94|95|97|98|99)\d{7}$/, {
    message:
      'Phone number must be a valid Uzbekistan number (e.g. +998901234567)',
  })
  phone_number: string;

  @IsString({ message: 'Platform language must be a string' })
  @IsEnum(Language, {
    message: 'Platform language must be one of the allowed values',
  })
  platform_language: string;

  @IsNumber({}, { message: 'OTP must be a number' })
  @IsNotEmpty({ message: 'OTP is required' })
  @Min(0, { message: 'OTP must be at least 0' })
  @Max(999999, { message: 'OTP must be at most 6 digits' })
  otp: number;

  @IsDateString({}, { message: 'OTP time must be a valid ISO date string' })
  @IsNotEmpty({ message: 'OTP time is required' })
  otp_time: string;
}
