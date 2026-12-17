import { ACCOUNT_EXPECTED_UPDATE_COUNT, ACCOUNT_STATUS } from '../constants/index.js';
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

  /**
   * 插入待激活账号，邮箱冲突时返回 null
   */
  async createPending(email: string, passwordHash: string, tx: Prisma.TransactionClient) {
    // 依靠邮箱唯一约束处理并发注册，保留已有账号的密码和状态。
    const [account] = await tx.khUser.createManyAndReturn({
      data: [{ email, passwordHash, status: ACCOUNT_STATUS.PENDING }],
      skipDuplicates: true,
      select: accountSelect,
    });
    return account ?? null;
  }

  /**
   * 按用户主键查询账号
   */
  findById(id: bigint, tx: Prisma.TransactionClient = this.prisma) {
    return tx.khUser.findUnique({ where: { id }, select: accountSelect });
  }

  /**
   * 按规范化邮箱精确查询账号
   */
  findByEmail(email: string, tx: Prisma.TransactionClient = this.prisma) {
    return tx.khUser.findUnique({ where: { email }, select: accountSelect });
  }

  /**
   * 按邮箱查询登录凭据及对应的会话版本
   */
  findForLogin(email: string) {
    return this.prisma.khUser.findUnique({
      where: { email },
      select: { ...accountSelect, passwordHash: true },
    });
  }

  /**
   * 按条件更新单个账号，未匹配时返回 false
   */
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
    // 在同一条 SQL 中判断条件并写入，避免并发请求覆盖已变更的账号状态。
    const { count } = await tx.khUser.updateMany({ where: { ...condition, id }, data });
    return count === ACCOUNT_EXPECTED_UPDATE_COUNT;
  }
}
