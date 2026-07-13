import { BadRequestException, createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export const TENANT_HEADER = 'x-tenant-id';

/**
 * Resolves the tenant id from the X-Tenant-Id header.
 * Falls back to "default" so the demo UI works without extra setup.
 */
export const TenantId = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const request = ctx.switchToHttp().getRequest<Request>();
  const raw = request.header(TENANT_HEADER);
  const tenant = (raw ?? 'default').trim();
  if (tenant === '') {
    throw new BadRequestException(`${TENANT_HEADER} header must not be empty`);
  }
  return tenant;
});
