import { NestFactory } from '@nestjs/core';
import { AppModule, } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  app.enableCors({
     origin: process.env.FRONTEND_URL?.split(',') || [],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  const port = process.env.PORT || 4000;

  await app.listen(port);

  console.log(`Server is running on http://localhost:${port}/api`);
}
  bootstrap();
