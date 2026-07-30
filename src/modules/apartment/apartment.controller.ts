import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ApartmentService } from './apartment.service';
import { CreateApartmentDto } from './dto/create-apartment.dto';
import { UpdateApartmentDto } from './dto/update-apartment.dto';

@Controller('apartment')
export class ApartmentController {
  constructor(private readonly apartmentService: ApartmentService) {}

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateApartmentDto) {
    return this.apartmentService.create(dto);
  }

  @Get()
  findAll() {
    return this.apartmentService.findAll();
  }
  
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.apartmentService.findOne(id);
  }

  @Get('client/:clientId')
  findByClient(@Param('clientId') clientId: number) {
    return this.apartmentService.findByClient(clientId);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdateApartmentDto) {
    return this.apartmentService.update(id, dto)
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.apartmentService.remove(id)
  }
}
