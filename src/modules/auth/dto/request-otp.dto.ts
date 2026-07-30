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

export class RequestOtpDto {
  @IsString()
  @IsNotEmpty()
  @Matches(UZ_PHONE_REGEX, { message: UZ_PHONE_MESSAGE })
  phone_number: string;

  @IsString()
  @IsNotEmpty()
  @Length(3, 20)
  first_name: string;

  @IsString()
  @IsNotEmpty()
  @Length(3, 20)
  last_name: string;

  @IsOptional()
  @IsEnum(Language)
  language?: Language;
}
