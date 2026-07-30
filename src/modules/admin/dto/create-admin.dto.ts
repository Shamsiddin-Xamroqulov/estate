import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { UZ_PHONE_MESSAGE, UZ_PHONE_REGEX } from 'src/common/constants/phone';

export class CreateAdminDto {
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
  @Matches(UZ_PHONE_REGEX, { message: UZ_PHONE_MESSAGE })
  phone_number: string;

  @IsString()
  @IsNotEmpty()
  @Length(8, 72, { message: 'Password must be between 8 and 72 characters' })
  password: string;

  @IsOptional()
  @IsBoolean()
  is_super_admin?: boolean;
}
