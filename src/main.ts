import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { loadConfig } from './common/config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
  );
  const config = loadConfig();
  await app.listen(config.port);
  // eslint-disable-next-line no-console
  console.log(`rag-postgres-starter listening on http://localhost:${config.port}`);
}

void bootstrap();
