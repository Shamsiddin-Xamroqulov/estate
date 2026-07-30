import { IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateCityDto {
  @IsString({
    message: 'City name must be a string',
  })
  @IsNotEmpty({
    message: 'City name is required',
  })
  @Length(3, 20, {
    message: 'City name must be between 3 and 20 characters',
  })
  name: string;
}
