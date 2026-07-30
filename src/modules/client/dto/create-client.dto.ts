import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { Language } from '@prisma/client';
import { UZ_PHONE_MESSAGE, UZ_PHONE_REGEX } from 'src/common/constants/phone';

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
  @Matches(UZ_PHONE_REGEX, { message: UZ_PHONE_MESSAGE })
  phone_number: string;

  @IsOptional()
  @IsEnum(Language, {
    message: 'Language must be one of the allowed values',
  })
  language?: Language;
}
