import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Role } from 'src/common/constants/roles';
import {
  AuthUser,
  CurrentUser,
} from 'src/common/decorators/current-user.decorator';
import { Public, Roles } from 'src/common/decorators/roles.decorator';
import { PaginationQueryDto } from 'src/common/dto/pagination.dto';
import { ApartmentService } from './apartment.service';
import { CreateApartmentDto } from './dto/create-apartment.dto';
import { UpdateApartmentDto } from './dto/update-apartment.dto';

@Controller('apartment')
export class ApartmentController {
  constructor(private readonly apartmentService: ApartmentService) {}

  @Roles(Role.CLIENT, Role.ADMIN, Role.SUPER_ADMIN)
  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateApartmentDto, @CurrentUser() user: AuthUser) {
    return this.apartmentService.create(dto, user);
  }

  @Public()
  @Get()
  findAll(@Query() query: PaginationQueryDto) {
    return this.apartmentService.findAll(query);
  }

  @Public()
  @Get('client/:clientId')
  findByClient(@Param('clientId', ParseIntPipe) clientId: number) {
    return this.apartmentService.findByClient(clientId);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.apartmentService.findOne(id);
  }

  @Roles(Role.CLIENT, Role.ADMIN, Role.SUPER_ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateApartmentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.apartmentService.update(id, dto, user);
  }

  @Roles(Role.CLIENT, Role.ADMIN, Role.SUPER_ADMIN)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.apartmentService.remove(id, user);
  }
}
