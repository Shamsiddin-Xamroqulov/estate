import {
  IsString,
  IsNotEmpty,
  IsLatitude,
  IsLongitude,
  IsInt,
  Min,
} from 'class-validator';

export class CreateLocationDto {
  @IsString({ message: 'Address must be a string' })
  @IsNotEmpty({ message: 'Address is required' })
  address: string;

  @IsLongitude({
    message: 'Longitude must be a valid coordinate (-180 to 180)',
  })
  longitude: string;

  @IsLatitude({ message: 'Latitude must be a valid coordinate (-90 to 90)' })
  latitude: string;

  @IsInt({ message: 'Apartment id must be an integer' })
  @Min(1, { message: 'Apartment id must be greater than 0' })
  apartment_id: number;

  @IsInt({ message: 'District id must be an integer' })
  @Min(1, { message: 'District id must be greater than 0' })
  district_id: number;
}
