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
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  ForbiddenException,
  ParseFilePipeBuilder,
  Patch,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { Roles } from '@/common/decorators/roles.decorator';
import { GetCompanyId } from '@/common/decorators/company-id.decorator';
import { GetUserId } from '@/common/decorators/user-id.decorator';
import { StudentsService } from '@/modules/students/services/students.service';
import {
  CreateStudentDto,
  UpdateStudentDto,
  LinkParentDto,
  PromoteStudentDto,
  BulkPromoteStudentsDto,
  TransferStudentDto,
  CreateDefermentDto,
  ReadmissionRequestDto,
  ReviewRequestDto,
  ConvertToAlumniDto,
  IdCardActionDto,
  DisabilityAccommodationDto,
  LinkSiblingDto,
  CreateHealthRecordDto,
  BindAccessDto,
  AddressChangeRequestDto,
  ProfileUpdateRequestDto,
  CreateGrievanceDto,
  ResolveGrievanceDto,
} from '@/modules/students/dtos/student.dto';

import { VerifyDocumentDto } from '@/modules/students/dtos/verify-document.dto';

@Controller('students')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StudentsController {
  constructor(private studentsService: StudentsService) {}

  @Get('me')
  @Roles('STUDENT')
  async getMyStudentProfile(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.studentsService.getStudentByUserId(userId, companyId);
  }

  @Post()
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async createStudent(
    @GetCompanyId() companyId: string,
    @Body() createStudentDto: CreateStudentDto,
  ) {
    return this.studentsService.createStudent(companyId, createStudentDto);
  }

  @Get()
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getAllStudents(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
    @Query('search') search?: string,
    @Query('sectionId') sectionId?: string,
    @Query('departmentId') departmentId?: string,
    @Query('studyYear') studyYear?: string,
    @Query('admissionRoute') admissionRoute?: string,
    @Query('isActive') isActive?: string,
  ) {
    const students = await this.studentsService.getStudentsForCompany(
      companyId,
      Number(skip),
      Number(take),
      search,
      {
        sectionId,
        departmentId,
        studyYear,
        admissionRoute,
        isActive,
      },
    );
    const count = await this.studentsService.getStudentsCountForCompany(
      companyId,
      search,
      {
        sectionId,
        departmentId,
        studyYear,
        admissionRoute,
        isActive,
      },
    );

    return {
      data: students,
      pagination: {
        total: count,
        skip: Number(skip),
        take: Number(take),
      },
    };
  }

  @Get('inactive')
  @Roles('ADMIN')
  async getInactiveStudents(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    return this.studentsService.getDeletedStudents(
      companyId,
      Number(skip),
      Number(take),
    );
  }

  @Get('documents/pending')
  async getPendingDocuments() {
    return this.studentsService.getPendingDocuments();
  }

  @Get(':id')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getStudent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.getStudent(studentId, companyId);
  }

  @Put(':id')
  @Roles('ADMIN', 'HOD')
  async updateStudent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @Body() updateStudentDto: UpdateStudentDto,
  ) {
    return this.studentsService.updateStudent(
      studentId,
      companyId,
      updateStudentDto,
    );
  }

  @Put(':id/promote')
  @Roles('ADMIN', 'HOD')
  async promoteStudent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() promoteStudentDto: PromoteStudentDto,
  ) {
    return this.studentsService.promoteStudent(
      studentId,
      companyId,
      userId,
      promoteStudentDto.reason,
    );
  }

  @Post('promotions/bulk')
  @Roles('ADMIN', 'HOD')
  async bulkPromoteStudents(
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() bulkPromoteStudentsDto: BulkPromoteStudentsDto,
  ) {
    return this.studentsService.bulkPromoteStudents(
      companyId,
      userId,
      bulkPromoteStudentsDto.studentIds,
      bulkPromoteStudentsDto.skipFinalYearStudents ?? true,
      bulkPromoteStudentsDto.reason,
    );
  }

  @Post(':id/parents')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async linkParent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @Body() linkParentDto: LinkParentDto,
  ) {
    return this.studentsService.linkParent(
      studentId,
      linkParentDto.parentId,
      companyId,
    );
  }

  @Delete(':id/parents/:parentId')
  @Roles('ADMIN', 'HOD')
  async unlinkParent(
    @Param('id') studentId: string,
    @Param('parentId') parentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.unlinkParent(studentId, parentId, companyId);
  }

  @Post(':id/enrollments')
  @Roles('ADMIN', 'HOD')
  @HttpCode(HttpStatus.CREATED)
  async enrollStudent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @Body() body: { sectionId: string },
  ) {
    return this.studentsService.enrollStudent(
      studentId,
      body.sectionId,
      companyId,
    );
  }

  @Get(':id/enrollments')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getEnrollments(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.getStudentEnrollments(studentId, companyId);
  }

  @Put(':id/transfer')
  @Roles('ADMIN', 'HOD')
  async transferStudent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: TransferStudentDto,
  ) {
    return this.studentsService.transferStudent(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Get(':id/transfers')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getTransferHistory(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.getTransferHistory(studentId, companyId);
  }

  @Post(':id/deferments')
  @Roles('ADMIN', 'HOD')
  async deferStudent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateDefermentDto,
  ) {
    return this.studentsService.deferStudent(studentId, companyId, userId, dto);
  }

  @Post(':id/readmission-requests')
  @Roles('ADMIN', 'HOD')
  async requestReadmission(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReadmissionRequestDto,
  ) {
    return this.studentsService.requestReadmission(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Put('readmission-requests/:requestId/review')
  @Roles('ADMIN', 'HOD')
  async reviewReadmission(
    @Param('requestId') requestId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewRequestDto,
  ) {
    return this.studentsService.reviewReadmission(
      requestId,
      companyId,
      userId,
      dto,
    );
  }

  @Post(':id/convert-to-alumni')
  @Roles('ADMIN', 'HOD')
  async convertToAlumni(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ConvertToAlumniDto,
  ) {
    return this.studentsService.convertToAlumni(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Post(':id/id-card-actions')
  @Roles('ADMIN', 'HOD')
  async logIdCardAction(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: IdCardActionDto,
  ) {
    return this.studentsService.logIdCardAction(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Put(':id/disability-accommodation')
  @Roles('ADMIN', 'HOD')
  async updateDisabilityAccommodation(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: DisabilityAccommodationDto,
  ) {
    return this.studentsService.updateDisabilityAccommodation(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Post(':id/siblings')
  @Roles('ADMIN', 'HOD')
  async linkSibling(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: LinkSiblingDto,
  ) {
    return this.studentsService.linkSibling(studentId, companyId, userId, dto);
  }

  @Post(':id/health-records')
  @Roles('ADMIN', 'HOD')
  async addHealthRecord(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateHealthRecordDto,
  ) {
    return this.studentsService.addHealthRecord(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Get(':id/health-records')
  @Roles('ADMIN', 'HOD', 'FACULTY')
  async getHealthRecords(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.getHealthRecords(studentId, companyId);
  }

  @Put(':id/access-binding')
  @Roles('ADMIN', 'HOD')
  async bindAccess(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: BindAccessDto,
  ) {
    return this.studentsService.bindAccess(studentId, companyId, userId, dto);
  }

  @Post(':id/address-change-requests')
  @Roles('ADMIN', 'HOD', 'STUDENT')
  async createAddressChangeRequest(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: AddressChangeRequestDto,
  ) {
    return this.studentsService.createAddressChangeRequest(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Put('address-change-requests/:requestId/review')
  @Roles('ADMIN', 'HOD')
  async reviewAddressChangeRequest(
    @Param('requestId') requestId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewRequestDto,
  ) {
    return this.studentsService.reviewAddressChangeRequest(
      requestId,
      companyId,
      userId,
      dto,
    );
  }

  @Post(':id/profile-update-requests')
  @Roles('ADMIN', 'HOD', 'STUDENT')
  async createProfileUpdateRequest(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ProfileUpdateRequestDto,
  ) {
    return this.studentsService.createProfileUpdateRequest(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Put('profile-update-requests/:requestId/review')
  @Roles('ADMIN', 'HOD')
  async reviewProfileUpdateRequest(
    @Param('requestId') requestId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ReviewRequestDto,
  ) {
    return this.studentsService.reviewProfileUpdateRequest(
      requestId,
      companyId,
      userId,
      dto,
    );
  }

  @Post(':id/grievances')
  @Roles('ADMIN', 'HOD', 'STUDENT')
  async createGrievance(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: CreateGrievanceDto,
  ) {
    return this.studentsService.createGrievance(
      studentId,
      companyId,
      userId,
      dto,
    );
  }

  @Get(':id/grievances')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getGrievances(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.getGrievances(studentId, companyId);
  }

  @Put('grievances/:grievanceId')
  @Roles('ADMIN', 'HOD')
  async resolveGrievance(
    @Param('grievanceId') grievanceId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body() dto: ResolveGrievanceDto,
  ) {
    return this.studentsService.resolveGrievance(
      grievanceId,
      companyId,
      userId,
      dto,
    );
  }

  @Delete(':id')
  @Roles('ADMIN')
  async deleteStudent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
  ) {
    return this.studentsService.deleteStudent(studentId, companyId, userId);
  }

  @Put(':id/restore')
  @Roles('ADMIN')
  async restoreStudent(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.restoreStudent(studentId, companyId);
  }

  @Get('deleted')
  @Roles('ADMIN')
  async getDeletedStudents(
    @GetCompanyId() companyId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    return this.studentsService.getDeletedStudents(
      companyId,
      Number(skip),
      Number(take),
    );
  }

  @Get(':id/profile')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getStudentProfile(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.getStudentProfilePage(studentId, companyId);
  }

  @Get(':id/attendance-stats')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getAttendanceStats(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.getStudentAttendanceStats(studentId, companyId);
  }

  @Get(':id/fee-status')
  @Roles('ADMIN', 'HOD', 'FACULTY', 'STUDENT')
  async getFeeStatus(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
  ) {
    return this.studentsService.getStudentFeeStatus(studentId, companyId);
  }

  @Post(':id/photo')
  @Roles('ADMIN', 'HOD')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  async uploadStudentPhoto(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({ fileType: /(jpg|jpeg|png|webp)$/i })
        .addMaxSizeValidator({ maxSize: 10 * 1024 * 1024 })
        .build({ fileIsRequired: true }),
    )
    file?: any,
  ) {
    return this.studentsService.uploadStudentPhoto(
      studentId,
      companyId,
      file,
      userId,
    );
  }

  @Post(':id/documents')
  @Roles('STUDENT', 'ADMIN', 'HOD')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  async uploadStudentDocument(
    @Param('id') studentId: string,
    @GetCompanyId() companyId: string,
    @GetUserId() userId: string,
    @Body('documentType') documentType: string,
    @Req() req: any,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addFileTypeValidator({
          fileType:
            /(pdf|jpg|jpeg|png|webp|msword|vnd\.openxmlformats-officedocument)/i,
        })
        .addMaxSizeValidator({ maxSize: 10 * 1024 * 1024 })
        .build({ fileIsRequired: true }),
    )
    file?: any,
  ) {
    if (!documentType?.trim()) {
      throw new BadRequestException('documentType is required');
    }

    const roles = ((req?.user?.roles || []) as string[]).map((role) =>
      String(role).toUpperCase(),
    );
    const canUploadForAnyStudent =
      roles.includes('ADMIN') || roles.includes('HOD');

    if (!canUploadForAnyStudent) {
      const profile = await this.studentsService.getStudentByUserId(
        userId,
        companyId,
      );
      if (profile.id !== studentId) {
        throw new ForbiddenException('You can only upload your own documents');
      }
    }

    return this.studentsService.uploadStudentDocument(
      studentId,
      companyId,
      documentType.trim(),
      file,
      userId,
    );
  }

  @Patch(':id/documents/verify')
  async verifyDocument(
    @Param('id') id: string,
    @Body() dto: VerifyDocumentDto,
  ) {
    return this.studentsService.verifyDocument(id, dto.documentType);
  }
}
