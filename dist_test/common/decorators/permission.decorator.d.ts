export type PermissionAction = 'view' | 'create' | 'update' | 'delete';
export interface PermissionRequirement {
  feature: string;
  action: PermissionAction;
}
export declare const PERMISSION_METADATA_KEY = 'permission';
export declare const Permission: (
  feature: string,
  action: PermissionAction,
) => import('@nestjs/common').CustomDecorator<string>;
