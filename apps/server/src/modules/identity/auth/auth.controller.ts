import { Public } from '../decorators/public.decorator.js';
import { RateLimit } from '../guards/rate-limit.guard.js';
import { Controller, Get, HttpCode, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import type { CurrentUser as User } from '@weagent/contracts';
import { CurrentUser } from '../decorators/current-user.decorator.js';
import { SESSION_CSRF_HEADER } from '../constants/index.js';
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
  @RateLimit('activate')
  @Post('register')
  register() {}

  @Public()
  @RateLimit('login')
  @Post('login')
  login() {}

  @Public()
  @Post('logout')
  @HttpCode(204)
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
    if (!token) throw new UnauthorizedException('请先登录');
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader(SESSION_CSRF_HEADER, this.csrf.generateToken(token));
    return user;
  }
}
