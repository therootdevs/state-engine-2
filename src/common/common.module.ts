import { Module } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { AuditService } from '@/common/services/audit.service';
import { PermissionGuard } from '@/common/guards/permission.guard';
import { TenantContextGuard } from '@/common/guards/tenant-context.guard';
import { DataScopeService } from '@/common/services/data-scope.service';
import { FieldEncryptionService } from '@/common/services/field-encryption.service';
import { StorageService } from '@/common/services/storage.service';
import { MalwareScanService } from '@/common/services/malware-scan.service';
import { MetricsService } from '@/common/services/metrics.service';
import { IdentityGeneratorService } from '@/common/services/identity-generator.service';

@Module({
  providers: [
    PrismaService,
    AuditService,
    PermissionGuard,
    TenantContextGuard,
    DataScopeService,
    FieldEncryptionService,
    StorageService,
    MalwareScanService,
    MetricsService,
    IdentityGeneratorService,
  ],
  exports: [
    PrismaService,
    AuditService,
    PermissionGuard,
    TenantContextGuard,
    DataScopeService,
    FieldEncryptionService,
    StorageService,
    MalwareScanService,
    MetricsService,
    IdentityGeneratorService,
  ],
})
export class CommonModule {}
