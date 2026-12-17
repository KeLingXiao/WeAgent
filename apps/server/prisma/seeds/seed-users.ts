import { argon2Sync, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { RoleCode, RoleName } from '@weagent/contracts';
import { getDatabaseUrl } from './database-url.js';
import { Logger } from '@nestjs/common';
import { z } from 'zod';

/// 仅限开发环境。由调用方从标准输入提供每个测试账号的独立随机密码。
const connectionString = getDatabaseUrl();
if (!connectionString || process.env.NODE_ENV !== 'development') {
  throw new Error('仅允许在已配置数据库的开发环境创建测试账号');
}

const accounts = Object.values(RoleCode).flatMap((roleCode) =>
  [1, 2].map((number) => ({
    roleCode,
    displayName: RoleName[roleCode] + number,
    email: roleCode + number + '@example.test',
  })),
);

const passwords = z
  .record(z.string(), z.string().min(20))
  .parse(JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, '')));
if (
  new Set(accounts.map(({ email }) => passwords[email])).size !== accounts.length ||
  accounts.some(({ email }) => !Object.hasOwn(passwords, email))
) {
  throw new Error('请为所有测试账号分别提供不同的密码');
}

/// 使用独立盐，按 PHC 格式保存 Argon2id 哈希。
function hashPassword(message: string) {
  const nonce = randomBytes(16);
  const hash = argon2Sync('argon2id', {
    message,
    nonce,
    memory: 65536,
    passes: 3,
    parallelism: 1,
    tagLength: 32,
  });
  const encode = (value: Buffer) => value.toString('base64').replace(/=+$/, '');
  return '$argon2id$v=19$m=65536,t=3,p=1$' + encode(nonce) + '$' + encode(hash);
}

const users = accounts.map((account) => ({
  ...account,
  passwordHash: hashPassword(passwords[account.email]),
}));
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const logger = new Logger('DevelopmentUsers');
try {
  const created = await prisma.$transaction(async (tx) => {
    let count = 0;
    for (const { roleCode, ...user } of users) {
      const existing = await tx.khUser.findUnique({
        where: { email: user.email },
        select: { roles: { select: { role: { select: { roleCode: true } } } } },
      });
      if (existing) {
        // 不向同名存量账号追加权限，也不修改其密码或激活状态。
        if (existing.roles.length !== 1 || existing.roles[0].role.roleCode !== roleCode) {
          throw new Error('同名账号角色不匹配');
        }
        continue;
      }
      await tx.khUser.create({
        data: {
          ...user,
          status: 'active',
          emailVerifiedAt: new Date(),
          roles: { create: { role: { connect: { roleCode } } } },
        },
        select: { id: true },
      });
      count++;
    }
    return count;
  });
  logger.log({ event: 'development.users.created', created });
} catch {
  logger.error('创建测试用户失败，检查数据库连接、预置角色及同名账号');
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
