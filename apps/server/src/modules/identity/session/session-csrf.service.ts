import { createHmac, timingSafeEqual } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESSION_TOKEN_PATTERN } from '../constants/index.js';

@Injectable()
export class SessionCsrfService {
  private readonly secret: Buffer;

  constructor(config: ConfigService) {
    this.secret = Buffer.from(config.getOrThrow<string>('SESSION_CSRF_SECRET'), 'base64url');
    if (this.secret.length !== 32) throw new Error('CSRF 密钥长度不正确');
  }

  generateToken(sessionToken: string): string {
    return createHmac('sha256', this.secret).update(sessionToken).digest('base64url');
  }

  verifyToken(sessionToken: string, csrfToken: string): boolean {
    if (!SESSION_TOKEN_PATTERN.test(csrfToken)) return false;
    return timingSafeEqual(Buffer.from(this.generateToken(sessionToken)), Buffer.from(csrfToken));
  }
}
