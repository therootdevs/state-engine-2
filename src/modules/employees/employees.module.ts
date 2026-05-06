import { Module } from '@nestjs/common';
import { CommonModule } from '@/common/common.module';
import { EmployeesController } from '@/modules/employees/controllers/employees.controller';
import { EmployeesService } from '@/modules/employees/services/employees.service';

@Module({
  imports: [CommonModule],
  controllers: [EmployeesController],
  providers: [EmployeesService],
  exports: [EmployeesService],
})
export class EmployeesModule {}
