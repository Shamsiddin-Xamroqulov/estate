import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  Length,
  Matches,
} from 'class-validator';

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
  @Matches(/^\+?998(90|91|93|94|95|97|98|99)\d{7}$/, {
    message:
      'Phone number must be a valid Uzbekistan number (e.g. +998901234567)',
  })
  phone_number: string;
  @IsBoolean()
  is_super_admin: boolean;
}
