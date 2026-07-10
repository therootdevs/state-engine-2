import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { CommonModule } from '@/common/common.module';
import { AuthModule } from '@/modules/auth/auth.module';
import { UsersModule } from '@/modules/users/users.module';
import { StudentsModule } from '@/modules/students/students.module';
import { AcademicsModule } from '@/modules/academics/academics.module';
import { TimetableModule } from '@/modules/timetable/timetable.module';
import { AttendanceModule } from '@/modules/attendance/attendance.module';
import { FinanceModule } from '@/modules/finance/finance.module';
import { ExamsModule } from '@/modules/exams/exams.module';
import { NotificationsModule } from '@/modules/notifications/notifications.module';
import { AdmissionsModule } from '@/modules/admissions/admissions.module';
import { EmployeesModule } from '@/modules/employees/employees.module';
import { CampusModule } from '@/modules/campus/campus.module';
import { WorkflowsModule } from '@/modules/workflows/workflows.module';
import { AdminModule } from '@/modules/admin/admin.module';
import { PlatformModule } from '@/modules/platform/platform.module';
import { RealtimeGateway } from '@/gateways/socket.gateway';
import { TenantContextGuard } from '@/common/guards/tenant-context.guard';
import { RequestContextMiddleware } from '@/common/middleware/request-context.middleware';
import { ScholarshipsModule } from './modules/scholarships/scholarships.module';
import { OcrModule } from './modules/ocr/ocr.module';
import { ScholarshipApplicationsModule } from './modules/scholarship-applications/scholarship-applications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    EventEmitterModule.forRoot({
      // Using wildcard events are supported
      wildcard: false,
      // The delimiter used to segment namespaces
      delimiter: '.',
      // Set this to `true` if you want to emit the newListener event
      newListener: false,
      // Set this to `true` if you want to emit the removeListener event
      removeListener: false,
      // the maximum amount of listeners that can be added to an event
      maxListeners: 10,
      // show event name in memory leak message when max listeners exceeded
      verboseMemoryLeak: false,
      // disable throwing uncaughtException if an error event is emitted and it has no listeners
      ignoreErrors: false,
    }),
    ScheduleModule.forRoot(),
    CommonModule,
    AuthModule,
    UsersModule,
    StudentsModule,
    AcademicsModule,
    TimetableModule,
    AttendanceModule,
    FinanceModule,
    ExamsModule,
    NotificationsModule,
    AdmissionsModule,
    EmployeesModule,
    CampusModule,
    WorkflowsModule,
    AdminModule,
    PlatformModule,
    ScholarshipsModule,
    OcrModule,
    ScholarshipApplicationsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    RealtimeGateway,
    {
      provide: APP_GUARD,
      useClass: TenantContextGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestContextMiddleware).forRoutes('*');
  }
}
