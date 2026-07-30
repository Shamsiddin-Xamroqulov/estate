import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { UZ_PHONE_MESSAGE, UZ_PHONE_REGEX } from 'src/common/constants/phone';

export class AdminRegisterDto {
  @IsString()
  @IsNotEmpty()
  @Length(3, 20)
  first_name: string;

  @IsString()
  @IsNotEmpty()
  @Length(3, 20)
  last_name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(UZ_PHONE_REGEX, { message: UZ_PHONE_MESSAGE })
  phone_number: string;

  @IsString()
  @IsNotEmpty()
  @Length(8, 72, { message: 'Password must be between 8 and 72 characters' })
  password: string;

  /** Only honored when no admins exist yet (bootstrap), or by a super-admin. */
  @IsOptional()
  @IsBoolean()
  is_super_admin?: boolean;
}
