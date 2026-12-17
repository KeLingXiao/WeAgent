import { IDENTITY_ERROR } from '../constants/index.js';
import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Response } from 'express';
import { IS_PUBLIC } from '../decorators/public.decorator.js';
import type { IdentityRequest } from '../decorators/current-user.decorator.js';
import { SessionService } from '../session/session.service.js';
import { SessionCookieService } from '../session/session-cookie.service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessionService: SessionService,
    private readonly cookieService: SessionCookieService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 判断是否为公开接口
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true;

    // 获取请求和响应对象
    const http = context.switchToHttp();

    const request = http.getRequest<IdentityRequest>();

    const response = http.getResponse<Response>();

    // 获取会话凭证
    const token = this.cookieService.getSessionCookie(request);

    if (!token) {
      throw new UnauthorizedException(IDENTITY_ERROR.LOGIN_REQUIRED);
    }

    // 验证会话
    const user = await this.sessionService.authenticate(token);

    if (!user) {
      this.cookieService.clearSessionCookie(response);

      throw new UnauthorizedException(IDENTITY_ERROR.SESSION_EXPIRED);
    }

    request.user = user;

    return true;
  }
}
