import { PermissionCode, RoleCode } from '@weagent/contracts';

const employee = [
  PermissionCode.LIBRARY_LIST,
  PermissionCode.DOCUMENT_READ,
  PermissionCode.DOCUMENT_DOWNLOAD,
  PermissionCode.SEARCH_QUERY,
  PermissionCode.QA_ASK,
  PermissionCode.QA_HISTORY,
  PermissionCode.FEEDBACK_SUBMIT,
] as const;

const contributor = [
  ...employee,
  PermissionCode.DOCUMENT_UPLOAD,
  PermissionCode.DOCUMENT_REVISE,
  PermissionCode.DOCUMENT_SUBMIT,
] as const;

/// 仅用于初始化。运行时按数据库中的角色关联和知识库授权判权。
export const ROLE_PERMISSIONS = {
  [RoleCode.EMPLOYEE]: employee,
  [RoleCode.CONTRIBUTOR]: contributor,
  [RoleCode.KNOWLEDGE_ADMIN]: [
    ...contributor,
    PermissionCode.DOCUMENT_REVIEW,
    PermissionCode.DOCUMENT_HISTORY,
    PermissionCode.INDEX_TASK_READ,
    PermissionCode.INDEX_TASK_RETRY,
    PermissionCode.FEEDBACK_HANDLE,
  ],
  // 系统管理员不自动拥有业务内容访问权限。
  [RoleCode.SYSTEM_ADMIN]: [
    PermissionCode.ROLE_ASSIGN,
    PermissionCode.LIBRARY_GRANT,
    PermissionCode.LIBRARY_REVOKE,
  ],
} as const satisfies Record<RoleCode, readonly PermissionCode[]>;
