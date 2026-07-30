import { IsInt, Min } from 'class-validator';

export class CreateFavoriteDto {
  @IsInt({ message: 'Apartment id must be an integer' })
  @Min(1, { message: 'Apartment id must be greater than 0' })
  apartment_id: number;
}
