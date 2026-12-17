import { Logger } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { PermissionCode, PermissionName, RoleCode, RoleName } from '@weagent/contracts';
import { getDatabaseUrl } from './database-url.js';
import { ROLE_PERMISSIONS } from './seeds/role-permissions.js';

const logger = new Logger('DatabaseSeed');

/// 只补齐缺少的预置项，不删除额外关联，不创建账号或知识库授权。
async function seed() {
  const connectionString = getDatabaseUrl();
  if (!connectionString) throw new Error('缺少数据库连接配置');

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  const roleCodes = Object.values(RoleCode);
  const permissionCodes = Object.values(PermissionCode);

  try {
    const created = await prisma.$transaction(async (tx) => {
      const roles = await tx.khRole.createMany({
        data: roleCodes.map((roleCode) => ({ roleCode, roleName: RoleName[roleCode] })),
        skipDuplicates: true,
      });
      const permissions = await tx.khPermission.createMany({
        data: permissionCodes.map((permissionCode) => ({
          permissionCode,
          permissionName: PermissionName[permissionCode],
        })),
        skipDuplicates: true,
      });

      // 同时读取存量与本次新增的 ID，不依赖自增序列或插入顺序。
      const roleRows = await tx.khRole.findMany({
        where: { roleCode: { in: roleCodes } },
        select: { id: true, roleCode: true },
      });
      const permissionRows = await tx.khPermission.findMany({
        where: { permissionCode: { in: permissionCodes } },
        select: { id: true, permissionCode: true },
      });
      const roleIds = new Map(roleRows.map((row) => [row.roleCode, row.id]));
      const permissionIds = new Map(permissionRows.map((row) => [row.permissionCode, row.id]));
      const data = roleCodes.flatMap((code) => {
        const roleId = roleIds.get(code);
        if (roleId === undefined) throw new Error('预置角色缺失');
        return ROLE_PERMISSIONS[code].map((permission) => {
          const permissionId = permissionIds.get(permission);
          if (permissionId === undefined) throw new Error('预置权限缺失');
          return { roleId, permissionId };
        });
      });
      const relations = await tx.khRolePermission.createMany({ data, skipDuplicates: true });
      return { roles: roles.count, permissions: permissions.count, relations: relations.count };
    });
    logger.log({ event: 'database.seed.completed', created });
  } finally {
    await prisma.$disconnect();
  }
}

try {
  await seed();
} catch (error) {
  const code = error instanceof Error && 'code' in error ? error.code : undefined;
  logger.error({
    event: 'database.seed.failed',
    code,
    message: '请检查连接配置、迁移状态和预置权限映射',
  });
  process.exitCode = 1;
}
