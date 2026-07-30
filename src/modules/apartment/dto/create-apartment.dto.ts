import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min,
} from 'class-validator';
import { Status } from '@prisma/client';

export class CreateApartmentDto {
  @IsString({ message: 'Apartment name must be a string' })
  @IsNotEmpty({ message: 'Apartment name is required' })
  @Length(3, 50, {
    message: 'Apartment name must be between 3 and 50 characters',
  })
  name: string;

  /** Required for admin-created listings; ignored for clients (forced to self). */
  @IsOptional()
  @IsInt({ message: 'Client id must be an integer' })
  @Min(1, { message: 'Client id must be greater than 0' })
  client_id?: number;

  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  @Length(10, 2000, {
    message: 'Description must be between 10 and 2000 characters',
  })
  description: string;

  @IsInt({ message: 'Category id must be an integer' })
  @Min(1, { message: 'Category id must be greater than 0' })
  category_id: number;

  @IsString({ message: 'Field must be a string' })
  @IsNotEmpty({ message: 'Field is required' })
  @Length(2, 50, {
    message: 'Field must be between 2 and 50 characters',
  })
  field: string;

  @IsInt({ message: 'Rooms count must be an integer' })
  @Min(1, { message: 'Rooms count must be at least 1' })
  rooms_count: number;

  @IsString({ message: 'Floor must be a string' })
  @IsNotEmpty({ message: 'Floor is required' })
  floor: string;

  @IsOptional()
  @IsEnum(Status, {
    message: "Status must be either 'active' or 'inactive'",
  })
  status?: Status;

  @IsNumber({}, { message: 'Price must be a number' })
  @Min(0, { message: 'Price must be greater than or equal to 0' })
  price: number;
}
