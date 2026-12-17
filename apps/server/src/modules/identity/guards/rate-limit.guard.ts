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

const POLICY = Symbol('identity.rate-limit');
type Policy = 'login' | 'activate' | 'reset';
export const RateLimit = (policy: Policy) => SetMetadata(POLICY, policy);

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly redis: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const policy = this.reflector.get<Policy | undefined>(POLICY, context.getHandler());
    if (!policy) return true;
    const request = context.switchToHttp().getRequest<Request>();
    const source = request.ip ?? request.socket.remoteAddress ?? 'unknown';
    const login = policy === 'login';
    await this.check(login ? 'login:ip' : 'mail:ip', source, login ? 30 : 10);
    const email: unknown = request.body?.email;
    if (typeof email === 'string' && email.trim()) {
      await this.check(policy + ':email', email.trim().toLowerCase(), login ? 5 : 1);
    }
    return true;
  }

  private async check(scope: string, value: string, limit: number) {
    const digest = createHash('sha256').update(value).digest('hex');
    let count: number;
    try {
      count = await this.redis.incrementWithExpiry('identity:limit:' + scope + ':' + digest, 60);
    } catch (cause) {
      throw new ServiceUnavailableException('限流服务暂不可用', { cause });
    }
    if (count > limit)
      throw new HttpException('请求过于频繁，请稍后重试', HttpStatus.TOO_MANY_REQUESTS);
  }
}
