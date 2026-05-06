import { SetMetadata } from '@nestjs/common';

export type PermissionAction = 'view' | 'create' | 'update' | 'delete';

export interface PermissionRequirement {
  feature: string;
  action: PermissionAction;
}

export const PERMISSION_METADATA_KEY = 'permission';

export const Permission = (feature: string, action: PermissionAction) =>
  SetMetadata(PERMISSION_METADATA_KEY, {
    feature,
    action,
  } as PermissionRequirement);
