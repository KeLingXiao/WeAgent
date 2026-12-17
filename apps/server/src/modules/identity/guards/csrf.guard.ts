import {
  IDENTITY_ERROR,
  ORIGIN_HEADER,
  SAFE_METHODS,
  SECURITY_CONFIG,
  SESSION_CSRF_HEADER,
  SESSION_PROBE_OPTIONS,
} from '../constants/index.js';
import {
  Injectable,
  ForbiddenException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC } from '../decorators/public.decorator.js';
import { SessionService } from '../session/session.service.js';

import { SessionCookieService } from '../session/session-cookie.service.js';

import { SessionCsrfService } from '../session/session-csrf.service.js';

@Injectable()
export class CsrfGuard implements CanActivate {
  private readonly trustedOrigin: string;

  constructor(
    configService: ConfigService,
    private readonly reflector: Reflector,
    private readonly sessions: SessionService,
    private readonly cookieService: SessionCookieService,
    private readonly csrfService: SessionCsrfService,
  ) {
    this.trustedOrigin = new URL(
      configService.getOrThrow<string>(SECURITY_CONFIG.WEB_ORIGIN),
    ).origin;
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();

    // 安全读取请求无需验证 CSRF
    if (SAFE_METHODS.has(request.method)) {
      return true;
    }

    // 所有写操作都检查来源
    const origin = request.get(ORIGIN_HEADER);

    if (!origin || origin !== this.trustedOrigin) {
      throw new ForbiddenException(IDENTITY_ERROR.INVALID_ORIGIN);
    }

    const sessionToken = this.cookieService.getSessionCookie(request);

    // 未携带会话的公开请求，仅检查来源
    if (!sessionToken) {
      return true;
    }

    const csrfToken = request.get(SESSION_CSRF_HEADER);

    if (!csrfToken || !this.csrfService.verifyToken(sessionToken, csrfToken)) {
      // 公开接口允许清理失效 Cookie，探测时不延长有效会话。
      const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
        context.getHandler(),
        context.getClass(),
      ]);
      if (isPublic && !(await this.sessions.authenticate(sessionToken, SESSION_PROBE_OPTIONS))) {
        this.cookieService.clearSessionCookie(context.switchToHttp().getResponse<Response>());
        return true;
      }
      throw new ForbiddenException(IDENTITY_ERROR.INVALID_CSRF);
    }

    return true;
  }
}
