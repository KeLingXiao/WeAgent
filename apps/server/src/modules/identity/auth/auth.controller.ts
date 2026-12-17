import {
  IDENTITY_ERROR,
  PRIVATE_RESPONSE_HEADER,
  RATE_LIMIT_POLICY,
  SESSION_CSRF_HEADER,
} from '../constants/index.js';
import { Public } from '../decorators/public.decorator.js';
import { RateLimit } from '../guards/rate-limit.guard.js';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { CurrentUser as User } from '@weagent/contracts';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { SessionCookieService } from '../session/session-cookie.service.js';
import { SessionCsrfService } from '../session/session-csrf.service.js';
import { SessionService } from '../session/session.service.js';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly sessions: SessionService,
    private readonly cookies: SessionCookieService,
    private readonly csrf: SessionCsrfService,
  ) {}

  @Public()
  @RateLimit(RATE_LIMIT_POLICY.ACTIVATE)
  @Post('register')
  register() {}

  @Public()
  @RateLimit(RATE_LIMIT_POLICY.LOGIN)
  @Post('login')
  login() {}

  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    const token = this.cookies.getSessionCookie(request);
    try {
      if (token) await this.sessions.revokeSession(token);
    } finally {
      this.cookies.clearSessionCookie(response);
    }
  }

  @Get('me')
  me(
    @CurrentUser() user: User,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): User {
    const token = this.cookies.getSessionCookie(request);
    if (!token) throw new UnauthorizedException(IDENTITY_ERROR.LOGIN_REQUIRED);
    response.setHeader(...PRIVATE_RESPONSE_HEADER);
    response.setHeader(SESSION_CSRF_HEADER, this.csrf.generateToken(token));
    return user;
  }
}
