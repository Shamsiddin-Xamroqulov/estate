import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  paginate,
  PaginationQueryDto,
  toPaginatedResult,
} from 'src/common/dto/pagination.dto';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateDistrictDto } from './dto/create-district.dto';
import { UpdateDistrictDto } from './dto/update-district.dto';

@Injectable()
export class DistrictService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateDistrictDto) {
    const city = await this.prisma.cities.findUnique({
      where: { id: dto.city_id },
    });
    if (!city) throw new NotFoundException('City not found');

    const exist = await this.prisma.district.findUnique({
      where: {
        city_id_name: { city_id: dto.city_id, name: dto.name },
      },
    });
    if (exist)
      throw new ConflictException('District already exists in this city');

    return this.prisma.district.create({ data: dto });
  }

  async findAll(query: PaginationQueryDto) {
    const { skip, take, page, limit } = paginate(query.page, query.limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.district.findMany({
        skip,
        take,
        include: { city: true },
        orderBy: { name: 'asc' },
      }),
      this.prisma.district.count(),
    ]);
    return toPaginatedResult(data, total, page, limit);
  }

  async findOne(id: number) {
    const district = await this.prisma.district.findUnique({
      where: { id },
      include: { city: true },
    });
    if (!district) throw new NotFoundException('District not found');
    return district;
  }

  async findByCity(cityId: number) {
    const city = await this.prisma.cities.findUnique({
      where: { id: cityId },
    });
    if (!city) throw new NotFoundException('City not found');
    return this.prisma.district.findMany({
      where: { city_id: cityId },
      include: { city: true },
      orderBy: { name: 'asc' },
    });
  }

  async update(id: number, dto: UpdateDistrictDto) {
    await this.findOne(id);
    if (dto.city_id) {
      const city = await this.prisma.cities.findUnique({
        where: { id: dto.city_id },
      });
      if (!city) throw new NotFoundException('City not found');
    }
    return this.prisma.district.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.district.delete({ where: { id } });
    return { message: `District with id ${id} successfully deleted` };
  }
}
