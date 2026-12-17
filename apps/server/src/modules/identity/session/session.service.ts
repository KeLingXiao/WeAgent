import {
  ACCOUNT_STATUS,
  DIGEST_ALGORITHM,
  DIGEST_ENCODING,
  IDENTITY_ERROR,
  SESSION_IDLE_MS,
  SESSION_IDLE_TTL,
  SESSION_KEY_PREFIX,
  SESSION_MAX_AGE,
  SESSION_RENEW_DEFAULT,
  SESSION_TOKEN_BYTES,
  SESSION_TOKEN_PATTERN,
  TOKEN_ENCODING,
} from '../constants/index.js';
import { createHash, randomBytes } from 'node:crypto';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import type { CurrentUser } from '@weagent/contracts';
import { RedisService } from '../../../infrastructure/redis/redis.service.js';
import { AccountService } from '../account/account.service.js';
import { type SessionData, sessionSchema } from './session.schema.js';

@Injectable()
export class SessionService {
  constructor(
    private readonly redis: RedisService,
    private readonly accounts: AccountService,
  ) {}

  /**
   * 生成安全随机会话标识(256 位会话凭证)
   */
  private generateSessionToken(): string {
    return randomBytes(SESSION_TOKEN_BYTES).toString(TOKEN_ENCODING);
  }

  /**
   * 生成 Redis 会话 Key
   */
  private getSessionKey(token: string): string {
    // hash 的原因是因为 即使 Redis 中的 Key 被读取 攻击者也无法直接拿它作为浏览器 Cookie 登录
    const hash = createHash(DIGEST_ALGORITHM).update(token).digest(DIGEST_ENCODING);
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
      throw new ServiceUnavailableException(IDENTITY_ERROR.SESSION_CREATE, { cause });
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

    const expiresAt = Math.min(now + SESSION_IDLE_MS, session.expiresAt);

    return this.redis.expireAt(key, expiresAt);
  }

  /**
   * 认证当前会话
   */
  async authenticate(
    token: string,
    { renew = SESSION_RENEW_DEFAULT }: { renew?: boolean } = {},
  ): Promise<CurrentUser | null> {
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

      const account = await this.accounts.findAccountById(BigInt(session.userId));

      // 使用最新账号状态和版本校验会话。
      if (
        !account ||
        !this.accounts.isAccountActive(account) ||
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
        status: ACCOUNT_STATUS.ACTIVE,
      };
    } catch (cause) {
      throw new ServiceUnavailableException(IDENTITY_ERROR.AUTH_UNAVAILABLE, { cause });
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
      throw new ServiceUnavailableException(IDENTITY_ERROR.SESSION_REVOKE, { cause });
    }
  }

  /**
   * 撤销用户所有设备的会话
   */

  async revokeAllSessions(userId: bigint) {
    try {
      await this.accounts.incrementSessionVersion(userId);
    } catch (cause) {
      throw new ServiceUnavailableException(IDENTITY_ERROR.SESSION_REVOKE, { cause });
    }
  }
}
