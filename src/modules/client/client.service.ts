import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Role } from 'src/common/constants/roles';
import { normalizePhone } from 'src/common/constants/phone';
import {
  paginate,
  PaginationQueryDto,
  toPaginatedResult,
} from 'src/common/dto/pagination.dto';
import { AuthUser } from 'src/common/decorators/current-user.decorator';
import { sanitizeClient } from 'src/common/utils/sanitize';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateClientDto) {
    const phone = normalizePhone(dto.phone_number);
    const exist = await this.prisma.clients.findUnique({
      where: { phone_number: phone },
    });
    if (exist) throw new ConflictException('Client already exists');

    const client = await this.prisma.clients.create({
      data: {
        first_name: dto.first_name,
        last_name: dto.last_name,
        phone_number: phone,
        language: dto.language ?? 'uz',
      },
    });
    return sanitizeClient(client as unknown as Record<string, unknown>);
  }

  async findAll(query: PaginationQueryDto) {
    const { skip, take, page, limit } = paginate(query.page, query.limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.clients.findMany({
        skip,
        take,
        orderBy: { id: 'desc' },
        select: {
          id: true,
          first_name: true,
          last_name: true,
          phone_number: true,
          language: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.clients.count(),
    ]);
    return toPaginatedResult(data, total, page, limit);
  }

  async findOne(id: number, user: AuthUser) {
    this.assertCanAccessClient(id, user);
    const client = await this.prisma.clients.findUnique({
      where: { id },
      select: {
        id: true,
        first_name: true,
        last_name: true,
        phone_number: true,
        language: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!client) throw new NotFoundException('Client not found');
    return client;
  }

  async update(id: number, dto: UpdateClientDto, user: AuthUser) {
    this.assertCanAccessClient(id, user);
    await this.ensureExists(id);
    const client = await this.prisma.clients.update({
      where: { id },
      data: dto,
      select: {
        id: true,
        first_name: true,
        last_name: true,
        phone_number: true,
        language: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return client;
  }

  async remove(id: number) {
    await this.ensureExists(id);
    await this.prisma.clients.delete({ where: { id } });
    return { message: `Client with id ${id} successfully deleted` };
  }

  private async ensureExists(id: number) {
    const client = await this.prisma.clients.findUnique({ where: { id } });
    if (!client) throw new NotFoundException('Client not found');
    return client;
  }

  private assertCanAccessClient(id: number, user: AuthUser) {
    if (user.role === Role.CLIENT && user.sub !== id) {
      throw new ForbiddenException('You can only access your own profile');
    }
  }
}
