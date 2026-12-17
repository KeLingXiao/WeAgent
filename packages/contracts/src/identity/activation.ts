import { z } from 'zod';
import { EmailSchema } from './account.js';

// 定义邮箱激活、重发激活邮件的请求

export const ActivateRequestSchema = z.object({
  token: z.string().min(1),
});

export const ResendActivationRequestSchema = z.object({
  email: EmailSchema,
});

export type ActivateRequest = z.infer<typeof ActivateRequestSchema>;

export type ResendActivationRequest = z.infer<typeof ResendActivationRequestSchema>;
