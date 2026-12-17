import { z } from 'zod';

/**
 * Redis 会话数据结构
 */
export const sessionSchema = z.object({
  /**
   * 用户 ID
   */
  userId: z
    .string()
    .regex(/^[1-9]\d{0,18}$/)
    .refine((value) => value.length < 19 || value <= '9223372036854775807'),

  /**
   * 当前账号会话版本
   */
  sessionVersion: z.int().nonnegative(),

  /**
   * 会话签发时间
   */
  issuedAt: z.int().positive(),

  /**
   * 会话绝对过期时间
   */
  expiresAt: z.int().positive(),
});

/**
 * Redis 会话数据类型
 */
export type SessionData = z.infer<typeof sessionSchema>;
