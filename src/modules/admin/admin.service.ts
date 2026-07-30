import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateAdminDto) {
    const exist = await this.prismaService.admins.findUnique({where: {phone_number: dto.phone_number}})
    if(exist) throw new ConflictException('Admin already exists');
    return this.prismaService.admins.create({data: dto});
  };

  async findAll() {
    return this.prismaService.admins.findMany()
  };

  async findOne(id: number) {
    const admin = await this.prismaService.admins.findUnique({where: {id}});
    if(!admin) throw new NotFoundException('Admin not found');
    return admin;
  };

  async update(id: number, dto: UpdateAdminDto) {
    await this.findOne(id);
    return this.prismaService.admins.update({where: {id}, data: dto})
  };

  async remove(id: number) {
    await this.findOne(id);
    await this.prismaService.admins.delete({where: {id}});
    return {message: `Admin with id ${id} successfully deleted`}
  };
};
