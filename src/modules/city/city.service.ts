import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCityDto } from './dto/create-city.dto';
import { UpdateCityDto } from './dto/update-city.dto';
import { PrismaService } from 'src/providers/prisma/prisma.service';

@Injectable()
export class CityService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateCityDto) {
    const exist = await this.prismaService.cities.findFirst({where: {name: dto.name}});
    if(exist) throw new ConflictException('City already exist');
    return this.prismaService.cities.create({data: dto});
  }

  async findAll() {
    return this.prismaService.cities.findMany();
  }

  async findOne(id: number) {
    const city = await this.prismaService.cities.findUnique({where: {id}});
    if(!city) throw new NotFoundException('City not found');
    return city;
  }

  async update(id: number, dto: UpdateCityDto) {
    await this.findOne(id);
    return this.prismaService.cities.update({where: {id}, data: dto});
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prismaService.cities.delete({where: {id}});
    return {message: `City with id ${id} successfully deleted`}
  }
}
