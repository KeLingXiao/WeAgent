import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import type { Request, Response, CookieOptions } from 'express';

import { SESSION_COOKIE_NAME, SESSION_MAX_AGE, SESSION_TOKEN_PATTERN } from '../constants/index.js';

@Injectable()
export class SessionCookieService {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Cookie 公共配置
   */
  private getCookieOptions(): CookieOptions {
    const environment = this.configService.get<string>('NODE_ENV');

    return {
      httpOnly: true,

      secure: environment !== 'development' && environment !== 'test',

      sameSite: 'lax',

      path: '/',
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

    const prefix = `${SESSION_COOKIE_NAME}=`;

    const matched = cookie
      .split(';')
      .map((item) => item.trim())
      .filter((item) => item.startsWith(prefix));

    // 拒绝缺失或重复 Cookie
    if (matched.length !== 1) {
      return undefined;
    }

    const token = matched[0].slice(prefix.length);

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
