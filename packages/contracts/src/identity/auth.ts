import { z } from 'zod';
import { AccountSchema, EmailSchema } from './account.js';
import { PasswordSchema } from './password.js';

// 定义注册、登录、当前用户的请求和响应

export const RegisterRequestSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
});

export const LoginRequestSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1),
});

export const CurrentUserSchema = AccountSchema.pick({
  id: true,
  email: true,
  status: true,
});

export const LoginResponseSchema = CurrentUserSchema;

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type CurrentUser = z.infer<typeof CurrentUserSchema>;
