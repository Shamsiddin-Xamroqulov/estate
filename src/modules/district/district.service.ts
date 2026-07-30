import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateDistrictDto } from './dto/create-district.dto';
import { UpdateDistrictDto } from './dto/update-district.dto';

@Injectable()
export class DistrictService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateDistrictDto) {
    const exist = await this.prismaService.district.findFirst({
      where: { name: dto.name },
    });
    if (exist) throw new ConflictException('District already exist');
    const district = await this.prismaService.district.create({ data: dto });
    return district;
  }

  async findAll() {
    return this.prismaService.district.findMany({ include: { city: true } });
  }

  async findOne(id: number) {
    const district = await this.prismaService.district.findUnique({
      where: { id },
      include: { city: true },
    });
    if (!district) throw new NotFoundException('District not found');
    return district;
  }

  async findByCity(cityId: number) {
    const city = await this.prismaService.cities.findUnique({
      where: { id: cityId },
    });
    if (!city) throw new NotFoundException('City not found');
    return this.prismaService.district.findMany({
      where: { city_id: cityId },
      include: { city: true },
    });
  }

  async update(id: number, dto: UpdateDistrictDto) {
    await this.findOne(id);
    return this.prismaService.district.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prismaService.district.delete({ where: { id } });
    return { message: `District with id ${id} successfully deleted` };
  }
}
