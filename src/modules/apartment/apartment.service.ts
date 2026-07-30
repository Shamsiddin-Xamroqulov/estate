import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateApartmentDto } from './dto/create-apartment.dto';
import { UpdateApartmentDto } from './dto/update-apartment.dto';

@Injectable()
export class ApartmentService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateApartmentDto) {
    const exist = await this.prismaService.apartments.findUnique({
      where: {
        client_id_name: {
          client_id: dto.client_id,
          name: dto.name,
        },
      },
    });
    if (exist) throw new ConflictException('Apartment already exist');
    const apartment = await this.prismaService.apartments.create({ data: dto });
    return apartment;
  }

  async findAll() {
    return this.prismaService.apartments.findMany({
      include: { client: true, category: true },
    });
  }

  async findByClient(clientId: number) {
    const client = await this.prismaService.clients.findUnique({
      where: { id: clientId },
    });
    if (!client) throw new NotFoundException('Client not found');
    return this.prismaService.apartments.findMany({
      where: { client_id: clientId },
      include: { client: true },
    });
  }

  async findOne(id: number) {
    const apartment = await this.prismaService.apartments.findUnique({
      where: { id },
      include: { client: true, category: true },
    });
    if (!apartment) throw new NotFoundException('Apartment not found');
    return apartment;
  }

  async update(id: number, dto: UpdateApartmentDto) {
    await this.findOne(id);
    return this.prismaService.apartments.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prismaService.apartments.delete({ where: { id } });
    return { message: `Apartment with id ${id} successfully deleted` };
  }
}
