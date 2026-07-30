import { Controller, Get } from '@nestjs/common';
import { Public } from 'src/common/decorators/roles.decorator';
import { PrismaService } from 'src/providers/prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Public()
  @Get()
  async check() {
    await this.prisma.$queryRaw`SELECT 1`;
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
