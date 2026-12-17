import {
  COOKIE_SEPARATOR,
  HTTP_COOKIE_ENVIRONMENTS,
  SECURITY_CONFIG,
  SESSION_COOKIE_NAME,
  SESSION_COOKIE_OPTIONS,
  SESSION_COOKIE_PREFIX,
  SESSION_COOKIE_REQUIRED_COUNT,
  SESSION_MAX_AGE,
  SESSION_TOKEN_PATTERN,
} from '../constants/index.js';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Request, Response, CookieOptions } from 'express';

@Injectable()
export class SessionCookieService {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Cookie 公共配置
   */
  private getCookieOptions(): CookieOptions {
    const environment = this.configService.get<string>(SECURITY_CONFIG.ENVIRONMENT);

    return {
      ...SESSION_COOKIE_OPTIONS,
      secure: !environment || !HTTP_COOKIE_ENVIRONMENTS.has(environment),
    };
  }

  /**
   * 写入会话 Cookie
   */
  setSessionCookie(response: Response, token: string): void {
    response.cookie(SESSION_COOKIE_NAME, token, {
      ...this.getCookieOptions(),
      maxAge: SESSION_MAX_AGE,
    });
  }

  /**
   * 获取会话 Cookie
   */
  getSessionCookie(request: Request): string | undefined {
    const cookie = request.headers.cookie;

    if (!cookie) {
      return undefined;
    }

    const matched = cookie
      .split(COOKIE_SEPARATOR)
      .map((item) => item.trim())
      .filter((item) => item.startsWith(SESSION_COOKIE_PREFIX));

    // 拒绝缺失或重复 Cookie
    if (matched.length !== SESSION_COOKIE_REQUIRED_COUNT) {
      return undefined;
    }

    const [sessionCookie] = matched;
    const token = sessionCookie.slice(SESSION_COOKIE_PREFIX.length);

    if (!SESSION_TOKEN_PATTERN.test(token)) {
      return undefined;
    }

    return token;
  }

  /**
   * 清除会话 Cookie
   */
  clearSessionCookie(response: Response): void {
    response.clearCookie(SESSION_COOKIE_NAME, this.getCookieOptions());
  }
}
