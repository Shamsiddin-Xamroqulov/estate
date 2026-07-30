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
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class LocationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLocationDto) {
    const apartment = await this.prisma.apartments.findUnique({
      where: { id: dto.apartment_id },
    });
    if (!apartment) throw new NotFoundException('Apartment not found');

    const district = await this.prisma.district.findUnique({
      where: { id: dto.district_id },
    });
    if (!district) throw new NotFoundException('District not found');

    const exist = await this.prisma.location.findUnique({
      where: { apartment_id: dto.apartment_id },
    });
    if (exist)
      throw new ConflictException('Location already exists for this apartment');

    return this.prisma.location.create({ data: dto });
  }

  async findAll(query: PaginationQueryDto) {
    const { skip, take, page, limit } = paginate(query.page, query.limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.location.findMany({
        skip,
        take,
        include: { apartment: true, district: true },
        orderBy: { id: 'desc' },
      }),
      this.prisma.location.count(),
    ]);
    return toPaginatedResult(data, total, page, limit);
  }

  async findOne(id: number) {
    const location = await this.prisma.location.findUnique({
      where: { id },
      include: { apartment: true, district: { include: { city: true } } },
    });
    if (!location) throw new NotFoundException('Location not found');
    return location;
  }

  async findByDistrict(districtId: number) {
    const district = await this.prisma.district.findUnique({
      where: { id: districtId },
    });
    if (!district) throw new NotFoundException('District not found');
    return this.prisma.location.findMany({
      where: { district_id: districtId },
      include: { district: true, apartment: true },
    });
  }

  async findByApartment(apartmentId: number) {
    const apartment = await this.prisma.apartments.findUnique({
      where: { id: apartmentId },
    });
    if (!apartment) throw new NotFoundException('Apartment not found');
    return this.prisma.location.findUnique({
      where: { apartment_id: apartmentId },
      include: { apartment: true, district: true },
    });
  }

  async update(id: number, dto: UpdateLocationDto) {
    await this.findOne(id);
    return this.prisma.location.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.location.delete({ where: { id } });
    return { message: `Location with id ${id} successfully deleted` };
  }
}
