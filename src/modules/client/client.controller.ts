import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ClientService } from './client.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Controller('clients')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateClientDto) {
    return this.clientService.create(dto)
  };

  @Get()
  findAll() {
    return this.clientService.findAll();
  };

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.clientService.findOne(id);
  };

  @Patch(':id')
  update(@Param('id') id: number, @Body() dto: UpdateClientDto) {
    return this.clientService.update(id, dto);
  };

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.clientService.remove(id);
  }
};
