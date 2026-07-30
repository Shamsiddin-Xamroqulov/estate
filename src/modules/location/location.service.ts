import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';

@Injectable()
export class LocationService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateLocationDto) {
    const exist = await this.prismaService.location.findUnique({
      where: { apartment_id: dto.apartment_id },
    });
    if (exist) throw new ConflictException('Location already exist');
    const location = await this.prismaService.location.create({ data: dto });
    return location;
  }

  async findAll() {
    return this.prismaService.location.findMany({
      include: { apartment: true, district: true },
    });
  }

  async findOne(id: number) {
    const location = await this.prismaService.location.findUnique({
      where: { id },
      include: { apartment: true, district: true },
    });
    if (!location) throw new NotFoundException('Location not found');
    return location;
  }

  async findByDistrict(districtId: number) {
    const district = await this.prismaService.district.findUnique({
      where: { id: districtId },
    });
    if (!district) throw new NotFoundException('District not found');
    return this.prismaService.location.findMany({
      where: { district_id: districtId },
      include: { district: true },
    });
  }

  async findByApartment(apartmentId: number) {
    const apartment = await this.prismaService.apartments.findUnique({
      where: { id: apartmentId },
    });
    if (!apartment) throw new NotFoundException('Apartment not found');
    return this.prismaService.location.findMany({
      where: { apartment_id: apartmentId },
      include: { apartment: true },
    });
  }

  async update(id: number, dto: UpdateLocationDto) {
    await this.findOne(id);
    return this.prismaService.location.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prismaService.location.delete({ where: { id } });
    return { message: `Location with id ${id} successfully deleted` };
  }
}
