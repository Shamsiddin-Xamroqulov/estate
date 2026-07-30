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
import { CreateCityDto } from './dto/create-city.dto';
import { UpdateCityDto } from './dto/update-city.dto';

@Injectable()
export class CityService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCityDto) {
    const exist = await this.prisma.cities.findUnique({
      where: { name: dto.name },
    });
    if (exist) throw new ConflictException('City already exists');
    return this.prisma.cities.create({ data: dto });
  }

  async findAll(query: PaginationQueryDto) {
    const { skip, take, page, limit } = paginate(query.page, query.limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.cities.findMany({
        skip,
        take,
        orderBy: { name: 'asc' },
      }),
      this.prisma.cities.count(),
    ]);
    return toPaginatedResult(data, total, page, limit);
  }

  async findOne(id: number) {
    const city = await this.prisma.cities.findUnique({ where: { id } });
    if (!city) throw new NotFoundException('City not found');
    return city;
  }

  async update(id: number, dto: UpdateCityDto) {
    await this.findOne(id);
    return this.prisma.cities.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.cities.delete({ where: { id } });
    return { message: `City with id ${id} successfully deleted` };
  }
}
