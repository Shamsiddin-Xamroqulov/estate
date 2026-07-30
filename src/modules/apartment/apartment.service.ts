import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from 'src/common/constants/roles';
import {
  paginate,
  PaginationQueryDto,
  toPaginatedResult,
} from 'src/common/dto/pagination.dto';
import { AuthUser } from 'src/common/decorators/current-user.decorator';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateApartmentDto } from './dto/create-apartment.dto';
import { UpdateApartmentDto } from './dto/update-apartment.dto';

@Injectable()
export class ApartmentService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateApartmentDto, user: AuthUser) {
    const clientId = user.role === Role.CLIENT ? user.sub : dto.client_id;

    if (!clientId) {
      throw new ForbiddenException('client_id is required');
    }

    if (
      user.role === Role.CLIENT &&
      dto.client_id &&
      dto.client_id !== user.sub
    ) {
      throw new ForbiddenException(
        'You can only create apartments for yourself',
      );
    }

    const client = await this.prisma.clients.findUnique({
      where: { id: clientId },
    });
    if (!client) throw new NotFoundException('Client not found');

    const category = await this.prisma.category.findUnique({
      where: { id: dto.category_id },
    });
    if (!category) throw new NotFoundException('Category not found');

    const exist = await this.prisma.apartments.findUnique({
      where: {
        client_id_name: { client_id: clientId, name: dto.name },
      },
    });
    if (exist) throw new ConflictException('Apartment already exists');

    return this.prisma.apartments.create({
      data: {
        name: dto.name,
        description: dto.description,
        field: dto.field,
        rooms_count: dto.rooms_count,
        floor: dto.floor,
        status: dto.status,
        price: dto.price,
        client_id: clientId,
        category_id: dto.category_id,
      },
      include: { client: true, category: true },
    });
  }

  async findAll(query: PaginationQueryDto) {
    const { skip, take, page, limit } = paginate(query.page, query.limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.apartments.findMany({
        skip,
        take,
        include: {
          category: true,
          location: true,
          images: true,
          client: {
            select: {
              id: true,
              first_name: true,
              last_name: true,
              phone_number: true,
            },
          },
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.apartments.count(),
    ]);
    return toPaginatedResult(data, total, page, limit);
  }

  async findByClient(clientId: number) {
    const client = await this.prisma.clients.findUnique({
      where: { id: clientId },
    });
    if (!client) throw new NotFoundException('Client not found');
    return this.prisma.apartments.findMany({
      where: { client_id: clientId },
      include: { category: true, location: true, images: true },
      orderBy: { id: 'desc' },
    });
  }

  async findOne(id: number) {
    const apartment = await this.prisma.apartments.findUnique({
      where: { id },
      include: {
        category: true,
        location: { include: { district: { include: { city: true } } } },
        images: true,
        amenities: true,
        client: {
          select: {
            id: true,
            first_name: true,
            last_name: true,
            phone_number: true,
          },
        },
      },
    });
    if (!apartment) throw new NotFoundException('Apartment not found');
    return apartment;
  }

  async update(id: number, dto: UpdateApartmentDto, user: AuthUser) {
    const apartment = await this.findOne(id);
    this.assertOwnerOrAdmin(apartment.client_id, user);

    if (dto.category_id) {
      const category = await this.prisma.category.findUnique({
        where: { id: dto.category_id },
      });
      if (!category) throw new NotFoundException('Category not found');
    }

    return this.prisma.apartments.update({
      where: { id },
      data: dto,
      include: { category: true, location: true, images: true },
    });
  }

  async remove(id: number, user: AuthUser) {
    const apartment = await this.findOne(id);
    this.assertOwnerOrAdmin(apartment.client_id, user);
    await this.prisma.apartments.delete({ where: { id } });
    return { message: `Apartment with id ${id} successfully deleted` };
  }

  private assertOwnerOrAdmin(ownerId: number, user: AuthUser) {
    if (user.role === Role.CLIENT && user.sub !== ownerId) {
      throw new ForbiddenException('You can only modify your own apartments');
    }
  }
}
