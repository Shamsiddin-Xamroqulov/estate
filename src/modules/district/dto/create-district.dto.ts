import { IsInt, IsNotEmpty, IsString, Length, Min } from 'class-validator';

export class CreateDistrictDto {
  @IsString({ message: 'District name must be a string' })
  @IsNotEmpty({ message: 'District name is required' })
  @Length(3, 20, {
    message: 'District name must be between 3 and 20 characters',
  })
  name: string;
  @IsInt({ message: 'City id must be an integer' })
  @Min(1, { message: 'City id must be greater than 0' })
  city_id: number;
}
