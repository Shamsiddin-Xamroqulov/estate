import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './providers/prisma/prisma.module';
import { ClientsModule } from './modules/client/client.module';
import { AdminModule } from './modules/admin/admin.module';
import { AuthModule } from './modules/auth/auth.module';
import { CategoryModule } from './modules/category/category.module';
import { CityModule } from './modules/city/city.module';
import { ApartmentModule } from './modules/apartment/apartment.module';
import { DistrictModule } from './modules/district/district.module';
import { LocationModule } from './modules/location/location.module';
// import { LocaitonController } from './modules/locaiton/locaiton.controller';
import { FavoriteModule } from './modules/favorite/favorite.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    ClientsModule,
    AdminModule,
    CategoryModule,
    CityModule,
    ApartmentModule,
    DistrictModule,
    LocationModule,
    FavoriteModule,
  ],
  // controllers: [LocaitonController],
  providers: [],
})
export class AppModule {}
