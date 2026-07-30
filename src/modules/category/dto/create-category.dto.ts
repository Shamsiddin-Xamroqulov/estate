import { IsNotEmpty, IsString, Length } from 'class-validator';

export class CreateCategoryDto {
  @IsString({
    message: 'Category name must be a string',
  })
  @IsNotEmpty({
    message: 'Category name is required',
  })
  @Length(3, 20, {
    message: 'Category name must be between 3 and 20 characters',
  })
  name: string;
}
