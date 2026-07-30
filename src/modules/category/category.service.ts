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
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    const exist = await this.prisma.category.findUnique({
      where: { name: dto.name },
    });
    if (exist) throw new ConflictException('Category already exists');
    return this.prisma.category.create({ data: dto });
  }

  async findAll(query: PaginationQueryDto) {
    const { skip, take, page, limit } = paginate(query.page, query.limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.category.findMany({
        skip,
        take,
        orderBy: { name: 'asc' },
      }),
      this.prisma.category.count(),
    ]);
    return toPaginatedResult(data, total, page, limit);
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: number, dto: UpdateCategoryDto) {
    await this.findOne(id);
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.category.delete({ where: { id } });
    return { message: `Category with id ${id} successfully deleted` };
  }
}
