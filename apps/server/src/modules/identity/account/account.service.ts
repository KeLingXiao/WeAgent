import { BadRequestException, Injectable } from '@nestjs/common';
import { EmailSchema } from '@weagent/contracts';
import type { Prisma } from '../../../../generated/prisma/client.js';
import { AccountRepository } from './account.repository.js';

const activeAccount = { status: 'active', emailVerifiedAt: { not: null } } as const;

@Injectable()
export class AccountService {
  constructor(private readonly accounts: AccountRepository) {}

  private normalizeEmail(email: string): string {
    const result = EmailSchema.safeParse(email);
    if (!result.success) throw new BadRequestException('邮箱格式不正确');
    return result.data;
  }

  // 注册、激活、重置密码由调用方开启事务，确保账号写入和邮件令牌同进同退。
  createAccount(email: string, passwordHash: string, tx: Prisma.TransactionClient) {
    return this.accounts.createPending(this.normalizeEmail(email), passwordHash, tx);
  }

  findAccountById(id: bigint, tx?: Prisma.TransactionClient) {
    return this.accounts.findById(id, tx);
  }

  findAccountByEmail(email: string, tx?: Prisma.TransactionClient) {
    return this.accounts.findByEmail(this.normalizeEmail(email), tx);
  }

  findAccountForLogin(email: string) {
    return this.accounts.findForLogin(this.normalizeEmail(email));
  }

  isAccountActive(account: { status: string; emailVerifiedAt: Date | null }): boolean {
    return account.status === 'active' && account.emailVerifiedAt !== null;
  }

  async activateAccount(id: bigint, tx: Prisma.TransactionClient): Promise<void> {
    const updated = await this.accounts.updateIf(
      id,
      { status: 'pending', emailVerifiedAt: null },
      { status: 'active', emailVerifiedAt: new Date() },
      tx,
    );
    if (!updated) throw new BadRequestException('链接无效或已过期，请重新申请');
  }

  async updatePassword(
    id: bigint,
    passwordHash: string,
    sessionVersion: number,
    tx: Prisma.TransactionClient,
  ): Promise<void> {
    const updated = await this.accounts.updateIf(
      id,
      { ...activeAccount, sessionVersion },
      { passwordHash, passwordChangedAt: new Date(), sessionVersion: { increment: 1 } },
      tx,
    );
    if (!updated) throw new BadRequestException('链接无效或已过期，请重新申请');
  }

  // 使用验证密码时读取的版本。返回 false 时登录流程必须停止签发会话。
  updateLastLoginAt(id: bigint, sessionVersion: number, tx?: Prisma.TransactionClient) {
    return this.accounts.updateIf(
      id,
      { ...activeAccount, sessionVersion },
      { lastLoginAt: new Date() },
      tx,
    );
  }

  disableAccount(id: bigint, tx?: Prisma.TransactionClient) {
    return this.accounts.updateIf(
      id,
      { status: { in: ['pending', 'active'] } },
      { status: 'disabled', sessionVersion: { increment: 1 } },
      tx,
    );
  }

  incrementSessionVersion(id: bigint, tx?: Prisma.TransactionClient) {
    return this.accounts.updateIf(id, {}, { sessionVersion: { increment: 1 } }, tx);
  }
}
