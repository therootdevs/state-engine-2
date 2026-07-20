import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { AdmissionsService } from '@/modules/admissions/services/admissions.service';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { CreateAdmissionApplicationDto } from '@/modules/admissions/dtos/admissions.dto';

@Controller('admissions/public')
export class AdmissionsPublicController {
  constructor(private admissionsService: AdmissionsService) {}

  @Post('applications')
  @HttpCode(HttpStatus.CREATED)
  async createPublicAdmissionApplication(
    @GetCompanyId() companyId: string,
    @Body() dto: CreateAdmissionApplicationDto,
  ) {
    return this.admissionsService.createPublicAdmissionApplication(
      companyId,
      dto,
    );
  }

  @Get('form-template')
  async getPublicAdmissionFormTemplate(
    @GetCompanyId() companyId: string,
    @Query('branchId') branchId?: string,
    @Query('departmentId') departmentId?: string,
    @Query('admissionRoute') admissionRoute?: string,
  ) {
    return this.admissionsService.getAdmissionFormTemplate(
      companyId,
      branchId,
      departmentId,
      admissionRoute,
    );
  }
}
