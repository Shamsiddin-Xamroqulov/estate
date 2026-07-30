import { InternalServerErrorException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  try {
    const app = await NestFactory.create(AppModule);
    const PORT = process.env.PORT ?? 4000;
    app.setGlobalPrefix('api')
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true
      })
    )
    await app.listen(PORT, () =>
      console.log(`Server is running on http://127.0.0.1:4000`),
    );
  } catch (err) {
    throw new InternalServerErrorException(err.message);
  }
}
bootstrap();
