import {
  CSRF_SECRET_BYTES,
  DIGEST_ALGORITHM,
  IDENTITY_ERROR,
  SECURITY_CONFIG,
  SESSION_TOKEN_PATTERN,
  TOKEN_ENCODING,
} from '../constants/index.js';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SessionCsrfService {
  private readonly secret: Buffer;

  /**
   * function Object() { [native code] }
   */
  constructor(config: ConfigService) {
    this.secret = Buffer.from(
      config.getOrThrow<string>(SECURITY_CONFIG.CSRF_SECRET),
      TOKEN_ENCODING,
    );
    if (this.secret.length !== CSRF_SECRET_BYTES)
      throw new Error(IDENTITY_ERROR.INVALID_CSRF_SECRET);
  }

  /**
   * 从当前会话标识派生 CSRF 令牌
   */
  generateToken(sessionToken: string): string {
    return createHmac(DIGEST_ALGORITHM, this.secret).update(sessionToken).digest(TOKEN_ENCODING);
  }

  /**
   * 校验 CSRF 令牌是否与当前会话绑定
   */
  verifyToken(sessionToken: string, csrfToken: string): boolean {
    if (!SESSION_TOKEN_PATTERN.test(csrfToken)) return false;
    return timingSafeEqual(Buffer.from(this.generateToken(sessionToken)), Buffer.from(csrfToken));
  }
}
