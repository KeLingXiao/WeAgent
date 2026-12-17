import { createParamDecorator, UnauthorizedException, type ExecutionContext } from '@nestjs/common';
import type { CurrentUser as User } from '@weagent/contracts';
import type { Request } from 'express';

export type IdentityRequest = Request & { user?: User };

// 获取当前用户
export const CurrentUser = createParamDecorator((_: unknown, context: ExecutionContext): User => {
  const { user } = context.switchToHttp().getRequest<IdentityRequest>();
  if (!user) throw new UnauthorizedException();
  return user;
});
