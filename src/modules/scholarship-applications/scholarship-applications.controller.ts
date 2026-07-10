import { Body, Controller, Get, Param, Post, Patch } from '@nestjs/common';
import { ScholarshipApplicationsService } from './scholarship-applications.service';
import { ApplyScholarshipDto } from './dto/apply-scholarship.dto';
import { ReviewScholarshipDto } from './dto/review-scholarship.dto';

@Controller('scholarship-applications')
export class ScholarshipApplicationsController {
  constructor(
    private readonly scholarshipApplicationsService: ScholarshipApplicationsService,
  ) {}

  @Post('apply')
  apply(
    @Body() dto: ApplyScholarshipDto,
  ) {
    return this.scholarshipApplicationsService.apply(dto);
  }

  @Get('student/:studentId')
  getStudentApplications(
    @Param('studentId') studentId: string,
  ) {
    return this.scholarshipApplicationsService.getStudentApplications(
      studentId,
    );
  }

  @Get()
findAllApplications() {
  return this.scholarshipApplicationsService.findAllApplications();
}

@Patch(':id/review')
reviewApplication(
  @Param('id') id: string,
  @Body() dto: ReviewScholarshipDto,
) {
  return this.scholarshipApplicationsService.reviewApplication(
    id,
    dto,
  );
}
}