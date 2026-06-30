import {Controller, Get } from '@nestjs/common';
import { ScholarshipsService } from './scholarships.service';
import { Body, Post } from '@nestjs/common';
import { CreateScholarshipDto } from './dto/create-scholarship.dto';
import { Param } from '@nestjs/common';

@Controller('scholarships')
export class ScholarshipsController {
    constructor(
        private readonly scholarshipsService: ScholarshipsService

    ){}

    @Get()
    async findAll(){
        return this.scholarshipsService.findAll();
    }

    @Post()
async create(
  @Body() dto: CreateScholarshipDto,
) {
  return this.scholarshipsService.create(dto);
}

@Get('eligible/:studentId')
async getEligibleScholarships(@Param('studentId') studentId: string,
){
  return this.scholarshipsService.getEligibleScholarships(studentId);
}
}