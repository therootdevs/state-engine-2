import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Query,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { TimetableService } from '@/modules/timetable/services/timetable.service';
import {
  CreateTimetableDto,
  UpdateTimetableDto,
  AddTimetableSlotDto,
  UpdateTimetableSlotDto,
  BulkAddTimetableSlotsDto,
  SaveWeeklyScheduleDto,
} from '@/modules/timetable/dtos/timetable.dto';

@Controller('timetables')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TimetableController {
  constructor(private timetableService: TimetableService) {}

  // TIMETABLE ENDPOINTS
  @Post()
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createTimetable(
    @GetCompanyId() companyId: string,
    @Body() createTimetableDto: CreateTimetableDto,
  ) {
    return this.timetableService.createTimetable(companyId, createTimetableDto);
  }

  @Get()
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getAllTimetables(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    const timetables = await this.timetableService.getTimetablesForCompany(
      companyId,
      Number(skip),
      Number(take),
    );
    const count =
      await this.timetableService.getTimetablesCountForCompany(companyId);

    return {
      data: timetables,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get(':id')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getTimetable(
    @Param('id') timetableId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.timetableService.getTimetable(timetableId, companyId);
  }

  @Get('section/:sectionId')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getTimetableBySection(
    @Param('sectionId') sectionId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.timetableService.getTimetableBySection(sectionId, companyId);
  }

  @Put(':id')
  @Roles('ADMIN', 'HOD')
  async updateTimetable(
    @Param('id') timetableId: string,
    @GetCompanyId() companyId: string,
    @Body() updateTimetableDto: UpdateTimetableDto,
  ) {
    return this.timetableService.updateTimetable(
      timetableId,
      companyId,
      updateTimetableDto,
    );
  }

  @Delete(':id')
  @Roles('ADMIN')
  async deleteTimetable(
    @Param('id') timetableId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.timetableService.deleteTimetable(timetableId, companyId);
  }

  // TIMETABLE SLOT ENDPOINTS
  @Post(':id/slots')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async addSlot(
    @Param('id') timetableId: string,
    @GetCompanyId() companyId: string,
    @Body() addSlotDto: AddTimetableSlotDto,
  ) {
    return this.timetableService.addSlot(timetableId, companyId, addSlotDto);
  }

  @Post(':id/slots-bulk')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async addBulkSlots(
    @Param('id') timetableId: string,
    @GetCompanyId() companyId: string,
    @Body() bulkAddDto: BulkAddTimetableSlotsDto,
  ) {
    return this.timetableService.addBulkSlots(
      timetableId,
      companyId,
      bulkAddDto,
    );
  }

  @Post(':id/schedule-week')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async saveWeeklySchedule(
    @Param('id') timetableId: string,
    @GetCompanyId() companyId: string,
    @Body() scheduleDto: SaveWeeklyScheduleDto,
  ) {
    return this.timetableService.saveWeeklySchedule(
      timetableId,
      companyId,
      scheduleDto,
    );
  }

  @Get(':id/day/:dayOfWeek')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getDaySchedule(
    @Param('id') timetableId: string,
    @Param('dayOfWeek') dayOfWeek: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.timetableService.getTimetableDaySchedule(
      timetableId,
      Number(dayOfWeek),
      companyId,
    );
  }

  @Put('slots/:slotId')
  @Roles('ADMIN', 'HOD')
  async updateSlot(
    @Param('slotId') slotId: string,
    @GetCompanyId() companyId: string,
    @Body() updateSlotDto: UpdateTimetableSlotDto,
  ) {
    return this.timetableService.updateSlot(slotId, companyId, updateSlotDto);
  }

  @Delete('slots/:slotId')
  @Roles('ADMIN', 'HOD')
  async deleteSlot(
    @Param('slotId') slotId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.timetableService.deleteSlot(slotId, companyId);
  }
}
