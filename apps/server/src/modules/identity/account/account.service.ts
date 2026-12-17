import { ACCOUNT_STATUS, ACCOUNT_VERSION_INCREMENT, IDENTITY_ERROR } from '../constants/index.js';
import { BadRequestException, Injectable } from '@nestjs/common';
import { EmailSchema } from '@weagent/contracts';
import type { Prisma } from '../../../../generated/prisma/client.js';
import { AccountRepository } from './account.repository.js';

const activeAccount = { status: ACCOUNT_STATUS.ACTIVE, emailVerifiedAt: { not: null } } as const;

@Injectable()
export class AccountService {
  constructor(private readonly accounts: AccountRepository) {}

  /**
   * 校验邮箱并统一去除首尾空白、转为小写
   */
  private normalizeEmail(email: string): string {
    const result = EmailSchema.safeParse(email);
    if (!result.success) throw new BadRequestException(IDENTITY_ERROR.INVALID_EMAIL);
    return result.data;
  }

  /**
   * 在签发激活令牌的事务中创建待激活账号
   * 邮箱已注册时返回 null，调用方应跳过令牌签发
   */
  createAccount(email: string, passwordHash: string, tx: Prisma.TransactionClient) {
    return this.accounts.createPending(this.normalizeEmail(email), passwordHash, tx);
  }

  /**
   * 根据用户 ID 查询账号状态和会话版本
   */
  findAccountById(id: bigint, tx?: Prisma.TransactionClient) {
    return this.accounts.findById(id, tx);
  }

  /**
   * 根据规范化邮箱查询账号
   */
  findAccountByEmail(email: string, tx?: Prisma.TransactionClient) {
    return this.accounts.findByEmail(this.normalizeEmail(email), tx);
  }

  /**
   * 查询登录校验所需的账号和密码哈希，结果仅供服务端使用
   */
  findAccountForLogin(email: string) {
    return this.accounts.findForLogin(this.normalizeEmail(email));
  }

  /**
   * 判断账号是否处于激活状态且已验证邮箱
   */
  isAccountActive(account: { status: string; emailVerifiedAt: Date | null }): boolean {
    return account.status === ACCOUNT_STATUS.ACTIVE && account.emailVerifiedAt !== null;
  }

  /**
   * 在消费激活令牌的事务中激活账号并记录邮箱验证时间
   */
  async activateAccount(id: bigint, tx: Prisma.TransactionClient): Promise<void> {
    const updated = await this.accounts.updateIf(
      id,
      { status: ACCOUNT_STATUS.PENDING, emailVerifiedAt: null },
      { status: ACCOUNT_STATUS.ACTIVE, emailVerifiedAt: new Date() },
      tx,
    );
    if (!updated) throw new BadRequestException(IDENTITY_ERROR.INVALID_LINK);
  }

  /**
   * 在消费重置令牌的事务中更新密码并使所有旧会话失效
   */
  async updatePassword(
    id: bigint,
    passwordHash: string,
    sessionVersion: number,
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    const updated = await this.accounts.updateIf(
      id,
      { ...activeAccount, sessionVersion },
      {
        passwordHash,
        passwordChangedAt: new Date(),
        sessionVersion: { increment: ACCOUNT_VERSION_INCREMENT },
      },
      tx,
    );
    if (!updated) throw new BadRequestException(IDENTITY_ERROR.INVALID_LINK);
  }

  /**
   * 使用验证密码时读取的会话版本更新最后登录时间
   * 返回 false 时，调用方必须停止签发会话
   */
  updateLastLoginAt(id: bigint, sessionVersion: number, tx?: Prisma.TransactionClient) {
    return this.accounts.updateIf(
      id,
      { ...activeAccount, sessionVersion },
      { lastLoginAt: new Date() },
      tx,
    );
  }

  /**
   * 禁用账号并撤销所有旧会话，重复禁用时不再递增版本
   */
  disableAccount(id: bigint, tx?: Prisma.TransactionClient) {
    return this.accounts.updateIf(
      id,
      { status: { in: [ACCOUNT_STATUS.PENDING, ACCOUNT_STATUS.ACTIVE] } },
      { status: ACCOUNT_STATUS.DISABLED, sessionVersion: { increment: ACCOUNT_VERSION_INCREMENT } },
      tx,
    );
  }

  /**
   * 递增会话版本，使用户在所有设备上退出登录
   */
  incrementSessionVersion(id: bigint, tx?: Prisma.TransactionClient) {
    return this.accounts.updateIf(
      id,
      {},
      { sessionVersion: { increment: ACCOUNT_VERSION_INCREMENT } },
      tx,
    );
  }
}
