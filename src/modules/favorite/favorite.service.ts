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
import { CreateFavoriteDto } from './dto/create-favorite.dto';

@Injectable()
export class FavoriteService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateFavoriteDto, user: AuthUser) {
    if (user.role !== Role.CLIENT) {
      throw new ForbiddenException('Only clients can manage favorites');
    }

    const apartment = await this.prisma.apartments.findUnique({
      where: { id: dto.apartment_id },
    });
    if (!apartment) throw new NotFoundException('Apartment not found');

    const existing = await this.prisma.favorites.findUnique({
      where: {
        client_id_apartment_id: {
          client_id: user.sub,
          apartment_id: dto.apartment_id,
        },
      },
    });
    if (existing) throw new ConflictException('Apartment already favorited');

    return this.prisma.favorites.create({
      data: {
        client_id: user.sub,
        apartment_id: dto.apartment_id,
      },
      include: {
        apartment: {
          include: { images: true, category: true, location: true },
        },
      },
    });
  }

  async findMine(user: AuthUser, query: PaginationQueryDto) {
    if (user.role !== Role.CLIENT) {
      throw new ForbiddenException('Only clients can view favorites');
    }

    const { skip, take, page, limit } = paginate(query.page, query.limit);
    const where = { client_id: user.sub };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.favorites.findMany({
        where,
        skip,
        take,
        include: {
          apartment: {
            include: { images: true, category: true, location: true },
          },
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.favorites.count({ where }),
    ]);
    return toPaginatedResult(data, total, page, limit);
  }

  async remove(id: number, user: AuthUser) {
    const favorite = await this.prisma.favorites.findUnique({ where: { id } });
    if (!favorite) throw new NotFoundException('Favorite not found');

    if (user.role === Role.CLIENT && favorite.client_id !== user.sub) {
      throw new ForbiddenException('You can only remove your own favorites');
    }

    await this.prisma.favorites.delete({ where: { id } });
    return { message: `Favorite with id ${id} successfully deleted` };
  }
}
