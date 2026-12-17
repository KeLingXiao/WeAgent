import {
  DIGEST_ALGORITHM,
  DIGEST_ENCODING,
  IDENTITY_ERROR,
  RATE_LIMIT_METADATA,
  RATE_LIMIT_RULES,
  RATE_LIMIT_WINDOW_SECONDS,
  UNKNOWN_SOURCE,
} from '../constants/index.js';
import { createHash } from 'node:crypto';
import {
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
  SetMetadata,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { RedisService } from '../../../infrastructure/redis/redis.service.js';

type Policy = keyof typeof RATE_LIMIT_RULES;
export const RateLimit = (policy: Policy) => SetMetadata(RATE_LIMIT_METADATA, policy);

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly redis: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const policy = this.reflector.get<Policy | undefined>(
      RATE_LIMIT_METADATA,
      context.getHandler(),
    );
    if (!policy) return true;
    const request = context.switchToHttp().getRequest<Request>();
    const source = request.ip ?? request.socket.remoteAddress ?? UNKNOWN_SOURCE;
    const { ip, email: emailRule } = RATE_LIMIT_RULES[policy];
    await this.check(ip.prefix, source, ip.limit);
    const email: unknown = request.body?.email;
    if (typeof email === 'string' && email.trim()) {
      await this.check(emailRule.prefix, email.trim().toLowerCase(), emailRule.limit);
    }
    return true;
  }

  private async check(prefix: string, value: string, limit: number) {
    const digest = createHash(DIGEST_ALGORITHM).update(value).digest(DIGEST_ENCODING);
    let count: number;
    try {
      count = await this.redis.incrementWithExpiry(prefix + digest, RATE_LIMIT_WINDOW_SECONDS);
    } catch (cause) {
      throw new ServiceUnavailableException(IDENTITY_ERROR.LIMIT_UNAVAILABLE, { cause });
    }
    if (count > limit)
      throw new HttpException(IDENTITY_ERROR.TOO_MANY_REQUESTS, HttpStatus.TOO_MANY_REQUESTS);
  }
}
