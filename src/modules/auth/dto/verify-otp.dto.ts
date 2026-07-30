import { IsNotEmpty, IsString, Length, Matches } from 'class-validator';
import { UZ_PHONE_MESSAGE, UZ_PHONE_REGEX } from 'src/common/constants/phone';

export class VerifyOtpDto {
  @IsString()
  @IsNotEmpty()
  @Matches(UZ_PHONE_REGEX, { message: UZ_PHONE_MESSAGE })
  phone_number: string;

  @IsString()
  @IsNotEmpty()
  @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  @Matches(/^\d{6}$/, { message: 'OTP must be a 6-digit number' })
  otp: string;
}
