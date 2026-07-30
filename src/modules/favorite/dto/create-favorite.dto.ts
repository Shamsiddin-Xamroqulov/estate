import { IsInt, Min } from 'class-validator';

export class CreateFavoriteDto {
  @IsInt({ message: 'Apartment id must be an integer' })
  @Min(1, { message: 'Apartment id must be greater than 0' })
  apartment_id: number;
  
  @IsInt({ message: 'Client id must be an integer' })
  @Min(1, { message: 'Client id must be greater than 0'})
  client_id: number;
}
