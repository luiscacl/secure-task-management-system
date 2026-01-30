import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const origin = process.env['FRONTEND_ORIGIN'] ?? 'http://localhost:4200';
  app.enableCors({ origin, credentials: true });

  const port = Number(process.env['PORT'] ?? 3333);
  await app.listen(port);
  console.log(`API listening on http://localhost:${port}`);
}
bootstrap();
