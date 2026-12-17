import { z } from 'zod';
import { validateObserver } from './validateObserver.js';

// 环境变量校验 - 防止随意填写
const envSchema = z
  .object({
    // 应用运行环境
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    WEB_ORIGIN: z.url({ protocol: /^https?$/ }),
    SESSION_CSRF_SECRET: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
    // 应用名称
    APP_NAME: z.string().trim().min(1).default('weagent'),
    // 应用端口
    APP_PORT: z.coerce.number().int().min(1).max(65535).default(3000),

    // 可观测性
    OBSERVE_ENABLED: z.stringbool().default(false),

    OBSERVE_APP_KEY: z.string().trim().optional(),

    OBSERVE_APP_SECRET: z.string().optional(),

    // DB
    DB_HOST: z.string().trim().min(1),

    DB_PORT: z.coerce.number().int().min(1).max(65535).default(5432),

    DB_USER: z.string().trim().min(1),

    DB_PASSWORD: z.string().min(1),

    DB_NAME: z.string().trim().min(1),

    MONGODB_URI: z
      .string()
      .trim()
      .regex(/^mongodb(?:\+srv)?:\/\/[^\s/]+/)
      .default('mongodb://127.0.0.1:27017/weagent'),

    // Redis
    REDIS_URL: z.string().trim().min(1),

    REDIS_HOST: z.string().trim().min(1),

    REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6379),

    REDIS_USERNAME: z.string().optional(),

    REDIS_PASSWORD: z.string().optional(),

    REDIS_DB: z.coerce.number().int().nonnegative().default(0),

    REDIS_PREFIX: z.string().default('weagent:'),

    // SMTP 邮件
    MAIL_HOST: z.string().trim().min(1).default('smtp.qq.com'),

    MAIL_PORT: z.coerce.number().int().min(1).max(65535).default(465),

    MAIL_SECURE: z.stringbool().default(true),

    MAIL_USER: z.string().trim().optional(),

    MAIL_PASS: z
      .string()
      .optional()
      .transform((pass) => (pass?.trim() ? pass : undefined)),

    MAIL_FROM: z.string().trim().optional(),

    // ES
    ES_URL: z.string().optional(),

    ES_USERNAME: z.string().optional(),

    ES_PASSWORD: z.string().optional(),

    // RabbitMQ
    RABBITMQ_HOST: z.string().optional(),

    RABBITMQ_PORT: z.coerce.number().int().min(1).max(65535).optional(),

    RABBITMQ_USERNAME: z.string().optional(),

    RABBITMQ_PASSWORD: z.string().optional(),

    RABBITMQ_VHOST: z.string().default('/'),
  })
  .and(
    z.discriminatedUnion('STORAGE_TYPE', [
      z.object({
        STORAGE_TYPE: z.literal('local'),
        LOCAL_STORAGE_BASE_DIR: z.string().trim().min(1).default('./storage'),
      }),
      z.object({
        STORAGE_TYPE: z.literal('rustfs'),
        RUSTFS_ENDPOINT: z.url(),

        RUSTFS_REGION: z.string().default('us-east-1'),

        RUSTFS_ACCESS_KEY: z.string().min(1),

        RUSTFS_SECRET_KEY: z.string().min(1),

        RUSTFS_BUCKET: z.string().min(1),
      }),
    ]),
  )
  .superRefine(validateObserver)
  .superRefine(({ NODE_ENV, WEB_ORIGIN }, ctx) => {
    if (NODE_ENV === 'production' && !WEB_ORIGIN.startsWith('https://')) {
      ctx.addIssue({ code: 'custom', path: ['WEB_ORIGIN'], message: '生产环境必须使用 HTTPS' });
    }
  })
  .superRefine(({ MAIL_USER, MAIL_PASS }, ctx) => {
    if (Boolean(MAIL_USER) !== Boolean(MAIL_PASS)) {
      ctx.addIssue({
        code: 'custom',
        path: [MAIL_USER ? 'MAIL_PASS' : 'MAIL_USER'],
        message: 'SMTP 账号和密码需要同时配置',
      });
    }
  });

// 推断 env schema
export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  // 校验
  const result = envSchema.safeParse({ STORAGE_TYPE: 'local', ...config });
  // 校验失败
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`环境变量校验失败，请检查以下配置项：${[...new Set(fields)].join(', ')}`);
  }

  return result.data;
}
