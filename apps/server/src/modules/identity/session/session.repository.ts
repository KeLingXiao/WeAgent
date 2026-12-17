import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service.js';

@Injectable()
export class SessionRepository {
  constructor(private readonly prisma: PrismaService) {}
  /**
   * 查询会话认证所需的账号信息
   */
  findAccount(id: bigint) {
    return this.prisma.khUser.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        status: true,
        emailVerifiedAt: true,
        passwordChangedAt: true,
        sessionVersion: true,
      },
    });
  }

  /**
   * 递增账号会话版本
   * 用于主动退出所有设备
   */
  incrementSessionVersion(id: bigint) {
    return this.prisma.khUser.update({
      where: {
        id,
      },
      data: {
        sessionVersion: {
          increment: 1,
        },
      },
      select: {
        sessionVersion: true,
      },
    });
  }
}
