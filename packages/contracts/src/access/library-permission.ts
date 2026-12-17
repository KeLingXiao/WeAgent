import { z } from 'zod';

/// 单个知识库的授权值，独立于操作权限。
export const LibraryPermission = {
  /// 查看现行知识
  READ: 'read',
  /// 贡献与修订，需同库读权
  WRITE: 'write',
  /// 审核与管理，需同库读权
  REVIEW: 'review',
} as const;

export const LibraryPermissionSchema = z.enum(LibraryPermission);
export type LibraryPermission = z.infer<typeof LibraryPermissionSchema>;
