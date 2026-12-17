import { z } from 'zod';

/// 系统角色编码，账号可以兼任多个角色。
export const RoleCode = {
  /// 普通员工
  EMPLOYEE: 'employee',
  /// 知识贡献者
  CONTRIBUTOR: 'contributor',
  /// 知识管理员
  KNOWLEDGE_ADMIN: 'knowledge_admin',
  /// 系统管理员
  SYSTEM_ADMIN: 'system_admin',
} as const;

export const RoleCodeSchema = z.enum(RoleCode);
export type RoleCode = z.infer<typeof RoleCodeSchema>;

export const RoleName = {
  [RoleCode.EMPLOYEE]: '普通员工',
  [RoleCode.CONTRIBUTOR]: '知识贡献者',
  [RoleCode.KNOWLEDGE_ADMIN]: '知识管理员',
  [RoleCode.SYSTEM_ADMIN]: '系统管理员',
} as const satisfies Record<RoleCode, string>;
