import { Injectable } from '@nestjs/common';
import type { Prisma } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';

// 只有登录校验可以读取密码哈希。
const accountSelect = {
  id: true,
  email: true,
  status: true,
  emailVerifiedAt: true,
  passwordChangedAt: true,
  sessionVersion: true,
} satisfies Prisma.KhUserSelect;

@Injectable()
export class AccountRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createPending(email: string, passwordHash: string, tx: Prisma.TransactionClient) {
    // 并发注册只允许插入者继续签发令牌，重复请求不覆盖账号。
    const [account] = await tx.khUser.createManyAndReturn({
      data: [{ email, passwordHash, status: 'pending' }],
      skipDuplicates: true,
      select: accountSelect,
    });
    return account ?? null;
  }

  findById(id: bigint, tx: Prisma.TransactionClient = this.prisma) {
    return tx.khUser.findUnique({ where: { id }, select: accountSelect });
  }

  findByEmail(email: string, tx: Prisma.TransactionClient = this.prisma) {
    return tx.khUser.findUnique({ where: { email }, select: accountSelect });
  }

  findForLogin(email: string) {
    return this.prisma.khUser.findUnique({
      where: { email },
      select: { ...accountSelect, passwordHash: true },
    });
  }

  // 状态和版本条件与写入在同一条 SQL 中执行。
  async updateIf(
    id: bigint,
    condition: Pick<Prisma.KhUserWhereInput, 'status' | 'emailVerifiedAt' | 'sessionVersion'>,
    data: Pick<
      Prisma.KhUserUpdateManyMutationInput,
      | 'status'
      | 'emailVerifiedAt'
      | 'passwordHash'
      | 'passwordChangedAt'
      | 'lastLoginAt'
      | 'sessionVersion'
    >,
    tx: Prisma.TransactionClient = this.prisma,
  ): Promise<boolean> {
    const { count } = await tx.khUser.updateMany({ where: { ...condition, id }, data });
    return count === 1;
  }
}
