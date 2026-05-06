import { Module } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { AuditService } from '@/common/services/audit.service';
import { PermissionGuard } from '@/common/guards/permission.guard';
import { DataScopeService } from '@/common/services/data-scope.service';
import { FieldEncryptionService } from '@/common/services/field-encryption.service';
import { StorageService } from '@/common/services/storage.service';
import { MalwareScanService } from '@/common/services/malware-scan.service';

@Module({
  providers: [
    PrismaService,
    AuditService,
    PermissionGuard,
    DataScopeService,
    FieldEncryptionService,
    StorageService,
    MalwareScanService,
  ],
  exports: [
    PrismaService,
    AuditService,
    PermissionGuard,
    DataScopeService,
    FieldEncryptionService,
    StorageService,
    MalwareScanService,
  ],
})
export class CommonModule {}
