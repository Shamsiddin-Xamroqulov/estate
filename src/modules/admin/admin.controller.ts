import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { CreateAdminDto } from './dto/create-admin.dto';
import { AdminService } from './admin.service';
import { UpdateAdminDto } from './dto/update-admin.dto';

@Controller('admins')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}
  
  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateAdminDto) {
    return this.adminService.create(dto);
  };

  @Get()
  findAll() {
    return this.adminService.findAll();
  };

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.adminService.findOne(id);
  };

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdateAdminDto) {
    return this.adminService.update(id, dto)
  };

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.adminService.remove(id);
  };
};
