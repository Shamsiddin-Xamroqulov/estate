import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/providers/prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly prismaService: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    const exist = await this.prismaService.category.findFirst({where: {name: dto.name}})
    if(exist) throw new ConflictException('Category already exist');
    return this.prismaService.category.create({data: dto});
  };

  async findAll() {
    return this.prismaService.category.findMany();
  };

  async findOne(id: number) {
    const category = await this.prismaService.category.findUnique({where: {id}});
    if(!category) throw new NotFoundException('Category not found');
    return category
  };

  async update(id: number, dto: UpdateCategoryDto) {
    await this.findOne(id);
    return await this.prismaService.category.update({where: {id}, data: dto})
  };

  async remove(id: number) {
    await this.findOne(id);
    await this.prismaService.category.delete({where: {id}});
    return {message: `Category with id ${id} successfully deleted`}
  }
}
