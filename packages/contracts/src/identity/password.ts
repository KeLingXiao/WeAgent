import { z } from 'zod';
import { EmailSchema } from './account.js';

// 定义密码规则、忘记密码和重置密码请求

export const PasswordSchema = z.string().min(15).max(128);

export const ForgotPasswordRequestSchema = z.object({
  email: EmailSchema,
});

export const ResetPasswordRequestSchema = z.object({
  token: z.string().min(1),
  password: PasswordSchema,
});

export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;

export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
