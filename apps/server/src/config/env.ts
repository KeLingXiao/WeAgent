import { z } from 'zod';
import { validateObserver } from './validateObserver.js';

// 环境变量校验 - 防止随意填写
const envSchema = z
  .object({
    // 应用运行环境
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    // 应用名称
    APP_NAME: z.string().trim().min(1).default('weagent'),
    // 应用端口
    APP_PORT: z.coerce.number().int().min(1).max(65535).default(3000),

    // 可观测性
    OBSERVE_ENABLED: z.stringbool().default(false),

    OBSERVE_APP_KEY: z.string().trim().optional(),

    OBSERVE_APP_SECRET: z.string().optional(),
  })
  .superRefine(validateObserver);

// 推断 env schema
export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  // 校验
  const result = envSchema.safeParse(config);
  // 校验失败
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`环境变量校验失败，请检查以下配置项：${[...new Set(fields)].join(', ')}`);
  }

  return result.data;
}
