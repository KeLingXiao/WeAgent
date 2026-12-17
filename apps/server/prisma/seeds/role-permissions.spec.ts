import { expect, it } from 'vitest';
import {
  LibraryPermissionSchema,
  PermissionCode,
  PermissionCodeSchema,
  PermissionName,
  RoleCode,
  RoleCodeSchema,
  RoleName,
} from '@weagent/contracts';
import { ROLE_PERMISSIONS } from './role-permissions.js';

it('预置角色和权限编码唯一，名称完整，默认映射无重复', () => {
  const counts = { employee: 7, contributor: 10, knowledge_admin: 15, system_admin: 3 };
  expect(Object.keys(ROLE_PERMISSIONS).sort()).toEqual(Object.keys(counts).sort());
  expect(new Set(Object.values(RoleCode)).size).toBe(4);
  expect(new Set(Object.values(PermissionCode)).size).toBe(18);
  for (const code of Object.values(RoleCode)) {
    expect(RoleName[RoleCodeSchema.parse(code)]).toBeTruthy();
    const permissions = ROLE_PERMISSIONS[code];
    expect(permissions).toHaveLength(counts[code]);
    expect(new Set(permissions).size).toBe(counts[code]);
    for (const permission of permissions) {
      expect(PermissionName[PermissionCodeSchema.parse(permission)]).toBeTruthy();
    }
  }
});

it('系统管理员只拥有配置能力，知识库授权与操作权限不可混用', () => {
  expect(ROLE_PERMISSIONS.system_admin).toEqual(['role:assign', 'library:grant', 'library:revoke']);
  expect(PermissionCodeSchema.safeParse('read').success).toBe(false);
  expect(LibraryPermissionSchema.safeParse('document:read').success).toBe(false);
  expect(RoleCodeSchema.safeParse('admin').success).toBe(false);
});
