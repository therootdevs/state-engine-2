import { Test, TestingModule } from '@nestjs/testing';
import { ScholarshipApplicationsController } from './scholarship-applications.controller';

describe('ScholarshipApplicationsController', () => {
  let controller: ScholarshipApplicationsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ScholarshipApplicationsController],
    }).compile();

    controller = module.get<ScholarshipApplicationsController>(
      ScholarshipApplicationsController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
