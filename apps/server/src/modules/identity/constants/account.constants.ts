import { AccountStatusSchema } from '@weagent/contracts';

/**
 * 复用共享契约中的账号状态，供账号写入和会话校验使用
 */
export const ACCOUNT_STATUS = {
  PENDING: AccountStatusSchema.enum.pending,
  ACTIVE: AccountStatusSchema.enum.active,
  DISABLED: AccountStatusSchema.enum.disabled,
} as const;

/**
 * 撤销全部会话时，账号会话版本的递增步长
 */
export const ACCOUNT_VERSION_INCREMENT = 1;

/**
 * 按用户主键更新时，成功操作应影响的记录数
 */
export const ACCOUNT_EXPECTED_UPDATE_COUNT = 1;

/**
 * PostgreSQL 有符号 BIGINT 的最大值，使用十进制字符串避免精度损失
 */
export const ACCOUNT_ID_MAX = '9223372036854775807';

/**
 * 账号 ID 只允许 1 至 19 位正整数，不允许前导零
 */
export const ACCOUNT_ID_PATTERN = /^[1-9]\d{0,18}$/;
