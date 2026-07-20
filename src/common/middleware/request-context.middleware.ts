import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { MetricsService } from '@/common/services/metrics.service';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  constructor(private readonly metricsService: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const startedAt = Date.now();
    const requestId = String(req.headers['x-request-id'] || randomUUID());
    const tenantHeader = req.headers['x-company-id'];
    const tenantId = Array.isArray(tenantHeader)
      ? tenantHeader[0]
      : tenantHeader;

    req.requestId = requestId;
    req.tenantId = tenantId ? String(tenantId) : undefined;
    res.setHeader('x-request-id', requestId);

    res.on('finish', () => {
      this.metricsService.recordHttpRequest(
        req.method,
        req.path,
        res.statusCode,
      );
      this.metricsService.recordHttpLatency(Date.now() - startedAt);
    });

    next();
  }
}
