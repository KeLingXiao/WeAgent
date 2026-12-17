import { z } from 'zod';

// 定义账号基础字段、账号状态和公开账号信息

export const EmailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email());

export const AccountStatusSchema = z.enum(['pending', 'active', 'disabled']);

export const AccountSchema = z.object({
  id: z.string(),
  email: EmailSchema,
  status: AccountStatusSchema,
  emailVerifiedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});

export type AccountStatus = z.infer<typeof AccountStatusSchema>;
export type Account = z.infer<typeof AccountSchema>;
