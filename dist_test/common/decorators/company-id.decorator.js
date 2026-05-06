"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetCompanyId = void 0;
const common_1 = require("@nestjs/common");
exports.GetCompanyId = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.companyId;
});
//# sourceMappingURL=company-id.decorator.js.map