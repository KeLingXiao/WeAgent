import { z } from 'zod';

/// 业务操作权限，实际授权范围由服务端核定。
export const PermissionCode = {
  /// 查看知识库列表
  LIBRARY_LIST: 'library:list',
  /// 浏览文档与原文
  DOCUMENT_READ: 'document:read',
  /// 下载原件
  DOCUMENT_DOWNLOAD: 'document:download',
  /// 检索知识
  SEARCH_QUERY: 'search:query',
  /// 发起问答
  QA_ASK: 'qa:ask',
  /// 查看本人问答历史
  QA_HISTORY: 'qa:history',
  /// 提交反馈并跟踪结果
  FEEDBACK_SUBMIT: 'feedback:submit',
  /// 上传新文档
  DOCUMENT_UPLOAD: 'document:upload',
  /// 编辑草稿与创建修订
  DOCUMENT_REVISE: 'document:revise',
  /// 提交审核
  DOCUMENT_SUBMIT: 'document:submit',
  /// 审核文档
  DOCUMENT_REVIEW: 'document:review',
  /// 追溯文档历史
  DOCUMENT_HISTORY: 'document:history',
  /// 查看处理任务
  INDEX_TASK_READ: 'index_task:read',
  /// 重试失败任务
  INDEX_TASK_RETRY: 'index_task:retry',
  /// 处理知识反馈
  FEEDBACK_HANDLE: 'feedback:handle',
  /// 调整用户角色
  ROLE_ASSIGN: 'role:assign',
  /// 授予知识库权限
  LIBRARY_GRANT: 'library:grant',
  /// 撤销知识库权限
  LIBRARY_REVOKE: 'library:revoke',
} as const;

export const PermissionCodeSchema = z.enum(PermissionCode);
export type PermissionCode = z.infer<typeof PermissionCodeSchema>;

export const PermissionName = {
  [PermissionCode.LIBRARY_LIST]: '查看知识库列表',
  [PermissionCode.DOCUMENT_READ]: '浏览文档与原文',
  [PermissionCode.DOCUMENT_DOWNLOAD]: '下载原件',
  [PermissionCode.SEARCH_QUERY]: '检索知识',
  [PermissionCode.QA_ASK]: '发起问答',
  [PermissionCode.QA_HISTORY]: '查看本人问答历史',
  [PermissionCode.FEEDBACK_SUBMIT]: '提交反馈并跟踪结果',
  [PermissionCode.DOCUMENT_UPLOAD]: '上传新文档',
  [PermissionCode.DOCUMENT_REVISE]: '编辑草稿与创建修订',
  [PermissionCode.DOCUMENT_SUBMIT]: '提交审核',
  [PermissionCode.DOCUMENT_REVIEW]: '审核文档',
  [PermissionCode.DOCUMENT_HISTORY]: '追溯文档历史',
  [PermissionCode.INDEX_TASK_READ]: '查看处理任务',
  [PermissionCode.INDEX_TASK_RETRY]: '重试失败任务',
  [PermissionCode.FEEDBACK_HANDLE]: '处理知识反馈',
  [PermissionCode.ROLE_ASSIGN]: '调整用户角色',
  [PermissionCode.LIBRARY_GRANT]: '授予知识库权限',
  [PermissionCode.LIBRARY_REVOKE]: '撤销知识库权限',
} as const satisfies Record<PermissionCode, string>;
