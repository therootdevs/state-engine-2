"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var FinanceReportJobProcessorService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceReportJobProcessorService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const prisma_service_1 = require("@/common/database/prisma.service");
let FinanceReportJobProcessorService = FinanceReportJobProcessorService_1 = class FinanceReportJobProcessorService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(FinanceReportJobProcessorService_1.name);
    }
    async processQueuedReportJobs() {
        const jobs = await this.prisma.reportJob.findMany({
            where: {
                status: 'QUEUED',
            },
            orderBy: { createdAt: 'asc' },
            take: 10,
        });
        if (jobs.length === 0)
            return;
        for (const job of jobs) {
            try {
                await this.prisma.reportJob.update({
                    where: { id: job.id },
                    data: {
                        status: 'RUNNING',
                        startedAt: new Date(),
                    },
                });
                const completedAt = new Date();
                const dateToken = completedAt.toISOString().slice(0, 10).replace(/-/g, '');
                const fileName = `${job.type.toLowerCase()}-${dateToken}-${job.id.slice(0, 8)}.json`;
                const fileUrl = `/reports/${job.companyId}/${fileName}`;
                await this.prisma.reportJob.update({
                    where: { id: job.id },
                    data: {
                        status: 'COMPLETED',
                        completedAt,
                        fileName,
                        fileUrl,
                        errorMessage: null,
                    },
                });
            }
            catch (error) {
                await this.prisma.reportJob.update({
                    where: { id: job.id },
                    data: {
                        status: 'FAILED',
                        completedAt: new Date(),
                        errorMessage: error.message,
                    },
                });
                this.logger.error(`Failed processing report job ${job.id}: ${error.message}`);
            }
        }
    }
};
exports.FinanceReportJobProcessorService = FinanceReportJobProcessorService;
__decorate([
    (0, schedule_1.Cron)('0 * * * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FinanceReportJobProcessorService.prototype, "processQueuedReportJobs", null);
exports.FinanceReportJobProcessorService = FinanceReportJobProcessorService = FinanceReportJobProcessorService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FinanceReportJobProcessorService);
//# sourceMappingURL=finance-report-job-processor.service.js.map