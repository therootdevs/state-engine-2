import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { MetricsService } from '@/common/services/metrics.service';
import { existsSync, statSync } from 'fs';
import { join } from 'path';

@Injectable()
export class AppService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly metricsService: MetricsService,
  ) {}

  async health() {
    const now = new Date().toISOString();
    let db = 'down';
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      db = 'up';
    } catch {
      db = 'down';
    }
    const uploadsDir = join(process.cwd(), 'uploads');
    const diskOk = existsSync(uploadsDir);
    const diskInfo = diskOk ? statSync(uploadsDir) : null;

    return {
      status: db === 'up' && diskOk ? 'healthy' : 'degraded',
      timestamp: now,
      checks: {
        database: db,
        uploadsDirectory: diskOk ? 'up' : 'missing',
      },
      metadata: {
        uploadsPath: uploadsDir,
        uploadsLastModifiedAt: diskInfo?.mtime?.toISOString?.() || null,
      },
    };
  }

  welcome(): { message: string; version: string } {
    return {
      message: 'Welcome to Education ERP Backend API',
      version: '1.0.0',
    };
  }

  async readiness() {
    const health = await this.health();
    return {
      ready: health.status === 'healthy',
      checks: health.checks,
      timestamp: health.timestamp,
    };
  }

  liveness() {
    return {
      alive: true,
      timestamp: new Date().toISOString(),
    };
  }

  metrics() {
    return this.metricsService.snapshot();
  }
}
