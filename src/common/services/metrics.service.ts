import { Injectable } from '@nestjs/common';

@Injectable()
export class MetricsService {
  private totalRequests = 0;
  private totalLatencyMs = 0;
  private requestByStatus: Record<string, number> = {};

  recordHttpRequest(method: string, path: string, statusCode: number): void {
    this.totalRequests += 1;
    const key = `${method.toUpperCase()} ${path} ${statusCode}`;
    this.requestByStatus[key] = (this.requestByStatus[key] || 0) + 1;
  }

  recordHttpLatency(latencyMs: number): void {
    this.totalLatencyMs += Math.max(latencyMs, 0);
  }

  snapshot() {
    return {
      totalRequests: this.totalRequests,
      avgLatencyMs:
        this.totalRequests > 0 ? this.totalLatencyMs / this.totalRequests : 0,
      requestsByStatus: this.requestByStatus,
      collectedAt: new Date().toISOString(),
    };
  }
}
