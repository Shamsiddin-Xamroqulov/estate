import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { DistrictService } from './district.service';
import { CreateDistrictDto } from './dto/create-district.dto';
import { UpdateDistrictDto } from './dto/update-district.dto';

@Controller('district')
export class DistrictController {
  constructor(private readonly districtService: DistrictService) {}

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateDistrictDto) {
    return this.districtService.create(dto);
  }

  @Get()
  findAll() {
    return this.districtService.findAll();
  }

  @Get('id')
  findOne(@Param('id') id: number) {
    return this.districtService.findOne(id);
  }

  @Get('city/:cityId')
  findByCity(@Param('cityId') cityId: number) {
    return this.districtService.findByCity(cityId);
  }

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdateDistrictDto) {
    return this.districtService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.districtService.remove(id);
  }
}
