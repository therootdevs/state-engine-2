import { Controller, Get } from '@nestjs/common';
import { AppService } from '@/app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('/health')
  async health() {
    return this.appService.health();
  }

  @Get('/health/live')
  live() {
    return this.appService.liveness();
  }

  @Get('/health/ready')
  async ready() {
    return this.appService.readiness();
  }

  @Get('/metrics')
  metrics() {
    return this.appService.metrics();
  }

  @Get('/')
  welcome(): { message: string; version: string } {
    return this.appService.welcome();
  }
}
