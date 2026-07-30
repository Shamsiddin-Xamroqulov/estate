import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Injectable()
export class ClientService {
  constructor(private readonly prismaService: PrismaService) {}
  
  async create(dto: CreateClientDto) {
    const exist = await this.prismaService.clients.findUnique({where: {phone_number: dto.phone_number}})
    if(exist) throw new ConflictException('Client already exists');
    return this.prismaService.clients.create({data: dto});
  };

  async findAll() {
    return this.prismaService.clients.findMany();
  };

  async findOne(id: number) {
    const client = await this.prismaService.clients.findUnique({where: {id}});
    if(!client) throw new NotFoundException('Client not found');
    return client;
  };

  async update(id: number, dto: UpdateClientDto) {
    await this.findOne(id);
    return this.prismaService.clients.update({where: {id}, data: dto})
  };

  async remove(id: number) {
    await this.findOne(id);
    await this.prismaService.clients.delete({where: {id}});
    return {message: `Client with id ${id} successfully deleted`}
  };
};