import { NestFactory } from '@nestjs/core';
import {
  ValidationPipe,
  Logger,
  VersioningType,
  RequestMethod,
} from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';
import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

function validateRequiredEnv() {
  const required = ['DATABASE_URL', 'JWT_SECRET', 'NODE_ENV'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`,
    );
  }

  const nodeEnv = process.env.NODE_ENV;
  const allowedNodeEnvs = ['development', 'test', 'production'];
  if (!nodeEnv || !allowedNodeEnvs.includes(nodeEnv)) {
    throw new Error(
      `NODE_ENV must be one of: ${allowedNodeEnvs.join(', ')}`,
    );
  }

  const jwtSecret = process.env.JWT_SECRET ?? '';
  if (jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }

  const port = Number(process.env.PORT ?? '3000');
  if (Number.isNaN(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port between 1 and 65535');
  }

  if (nodeEnv === 'production' && !process.env.CORS_ORIGINS) {
    throw new Error('CORS_ORIGINS is required in production');
  }
}

async function bootstrap() {
  validateRequiredEnv();

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');
  const uploadsDir = join(process.cwd(), 'uploads');
  const nodeEnv = configService.get<string>('NODE_ENV') ?? 'development';
  const isProduction = nodeEnv === 'production';

  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.enableShutdownHooks();
  app.useStaticAssets(uploadsDir, { prefix: '/uploads' });
  app.use(cookieParser());
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      hsts: isProduction,
    }),
  );

  const corsOrigins = (
    configService.get<string>('CORS_ORIGINS') ||
    'http://localhost:3000,http://localhost:3001'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Company-Id',
      'X-Requested-With',
    ],
  });

  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.setGlobalPrefix('api', {
    exclude: [{ path: 'health', method: RequestMethod.GET }],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  const port = configService.get<number>('PORT') || 3000;
  await app.listen(port, '0.0.0.0');

  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`CORS enabled for origins: ${corsOrigins.join(', ')}`);
  logger.log(`Uploads served from: ${uploadsDir}`);
  logger.log('API versioning enabled at /api/v1/*');
  logger.log(`NODE_ENV=${nodeEnv}`);
}

bootstrap().catch((error) => {
  console.error('Application failed to start:', error);
  process.exit(1);
});
