import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { normalizePhone } from 'src/common/constants/phone';
import {
  paginate,
  PaginationQueryDto,
  toPaginatedResult,
} from 'src/common/dto/pagination.dto';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { Prisma } from '@prisma/client';
import { ConflictException } from '@nestjs/common';

const BCRYPT_ROUNDS = 12;

const adminSelect = {
  id: true,
  first_name: true,
  last_name: true,
  phone_number: true,
  is_super_admin: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateAdminDto) {
    const phone = normalizePhone(dto.phone_number);
    const exist = await this.prisma.admins.findUnique({
      where: { phone_number: phone },
    });
    if (exist) throw new ConflictException('Admin already exists');

    const password_hash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    return this.prisma.admins.create({
      data: {
        first_name: dto.first_name,
        last_name: dto.last_name,
        phone_number: phone,
        password_hash,
        is_super_admin: Boolean(dto.is_super_admin),
      },
      select: adminSelect,
    });
  }

  async findAll(query: PaginationQueryDto) {
    const { skip, take, page, limit } = paginate(query.page, query.limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.admins.findMany({
        skip,
        take,
        orderBy: { id: 'desc' },
        select: adminSelect,
      }),
      this.prisma.admins.count(),
    ]);
    return toPaginatedResult(data, total, page, limit);
  }

  async findOne(id: number) {
    const admin = await this.prisma.admins.findUnique({
      where: { id },
      select: adminSelect,
    });
    if (!admin) throw new NotFoundException('Admin not found');
    return admin;
  }

  async update(id: number, dto: UpdateAdminDto) {
    await this.findOne(id);

    const data: Prisma.AdminsUpdateInput = {
      first_name: dto.first_name,
      last_name: dto.last_name,
    };

    if (dto.password) {
      data.password_hash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    }

    return this.prisma.admins.update({
      where: { id },
      data,
      select: adminSelect,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.admins.delete({ where: { id } });
    return { message: `Admin with id ${id} successfully deleted` };
  }
}
