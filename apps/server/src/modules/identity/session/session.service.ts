import { createHash, randomBytes } from 'node:crypto';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { CurrentUser } from '@weagent/contracts';
import { RedisService } from '../../../infrastructure/redis/redis.service.js';
import { SessionRepository } from './session.repository.js';
import { type SessionData, sessionSchema } from './session.schema.js';
import {
  SESSION_TOKEN_BYTES,
  SESSION_IDLE_TTL,
  SESSION_MAX_AGE,
  SESSION_KEY_PREFIX,
  SESSION_TOKEN_PATTERN,
} from '../constants/session.constants.js';

@Injectable()
export class SessionService {
  constructor(
    private readonly redis: RedisService,
    private readonly repository: SessionRepository,
  ) {}

  /**
   * 生成安全随机会话标识(256 位会话凭证)
   */
  private generateSessionToken(): string {
    return randomBytes(SESSION_TOKEN_BYTES).toString('base64url');
  }

  /**
   * 生成 Redis 会话 Key
   */
  private getSessionKey(token: string): string {
    // hash 的原因是因为 即使 Redis 中的 Key 被读取 攻击者也无法直接拿它作为浏览器 Cookie 登录
    const hash = createHash('sha256').update(token).digest('hex');
    return `${SESSION_KEY_PREFIX}${hash}`;
  }

  /**
   * 创建登录会话
   */
  async createSession(userId: string, sessionVersion: number) {
    const token = this.generateSessionToken();
    const key = this.getSessionKey(token);
    const now = Date.now();

    const session: SessionData = sessionSchema.parse({
      userId,
      sessionVersion,
      issuedAt: now,
      expiresAt: now + SESSION_MAX_AGE,
    });

    try {
      await this.redis.set(key, JSON.stringify(session), SESSION_IDLE_TTL);
      return token;
    } catch (cause) {
      throw new ServiceUnavailableException('会话创建失败，请稍后重试', { cause });
    }
  }

  /**
   * 读取 Redis 会话
   */
  private async readSession(key: string) {
    const raw = await this.redis.get(key);
    if (raw === null) {
      return null;
    }
    let data: unknown;
    try {
      data = JSON.parse(raw);
    } catch {
      await this.redis.del(key);
      return null;
    }

    const result = sessionSchema.safeParse(data);

    if (!result.success) {
      await this.redis.del(key);
      return null;
    }

    return result.data;
  }

  /**
   * 判断会话是否已过期
   */

  private isSessionExpired(session: SessionData) {
    const now = Date.now();
    return (
      session.issuedAt > now ||
      session.expiresAt <= now ||
      session.expiresAt <= session.issuedAt ||
      session.expiresAt - session.issuedAt > SESSION_MAX_AGE
    );
  }

  /**
   * 自动续期
   */
  private async refreshSession(key: string, session: SessionData) {
    const now = Date.now();

    // 过期则不能自动续期
    if (this.isSessionExpired(session)) {
      await this.redis.del(key);
      return false;
    }

    const expiresAt = Math.min(now + SESSION_IDLE_TTL * 1000, session.expiresAt);

    return this.redis.expireAt(key, expiresAt);
  }

  /**
   * 认证当前会话
   */
  async authenticate(token: string, { renew = true } = {}): Promise<CurrentUser | null> {
    // 查看会话格式是否正确
    if (!SESSION_TOKEN_PATTERN.test(token)) {
      return null;
    }
    // 生成 key
    const key = this.getSessionKey(token);
    try {
      // 读取会话
      const session = await this.readSession(key);

      if (!session) {
        return null;
      }

      // 检查有效期
      if (this.isSessionExpired(session)) {
        await this.redis.del(key);
        return null;
      }

      // 检查状态会话版本
      const account = await this.repository.findAccount(BigInt(session.userId));

      // 校验账号可用性 与 会话版本 与 检查密码是否在签发后发生变化
      if (
        !account ||
        account.status !== 'active' ||
        !account.emailVerifiedAt ||
        account.sessionVersion !== session.sessionVersion ||
        (account.passwordChangedAt && account.passwordChangedAt.getTime() >= session.issuedAt)
      ) {
        await this.redis.del(key);
        return null;
      }

      // 自动续期
      if (renew && !(await this.refreshSession(key, session))) {
        return null;
      }
      if (session.expiresAt <= Date.now()) {
        return null;
      }

      // 返回可信用户信息
      return {
        id: account.id.toString(),
        email: account.email,
        status: 'active',
      };
    } catch (cause) {
      throw new ServiceUnavailableException('认证服务暂不可用', { cause });
    }
  }

  /**
   * 撤销当前设备会话
   */
  async revokeSession(token: string) {
    if (!SESSION_TOKEN_PATTERN.test(token)) {
      return;
    }
    const key = this.getSessionKey(token);
    try {
      await this.redis.del(key);
    } catch (cause) {
      throw new ServiceUnavailableException('会话撤销失败，请稍后重试', { cause });
    }
  }

  /**
   * 撤销用户所有设备的会话
   */

  async revokeAllSessions(userId: bigint) {
    try {
      await this.repository.incrementSessionVersion(userId);
    } catch (cause) {
      throw new ServiceUnavailableException('会话撤销失败，请稍后重试', { cause });
    }
  }
}
