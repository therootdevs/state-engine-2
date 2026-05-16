import { ExecutionContext, createParamDecorator } from '@nestjs/common';

export const GetCompanyId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.tenantId || request.user?.companyId;
  },
);
