/**
 * 读取运行环境、可信来源和 CSRF 密钥时使用的配置项名称
 */
export const SECURITY_CONFIG = {
  ENVIRONMENT: 'NODE_ENV',
  WEB_ORIGIN: 'WEB_ORIGIN',
  CSRF_SECRET: 'SESSION_CSRF_SECRET',
} as const;

/**
 * 会话摘要、限流键摘要和 CSRF 签名使用的哈希算法
 */
export const DIGEST_ALGORITHM = 'sha256';

/**
 * Redis 键中摘要的编码格式
 */
export const DIGEST_ENCODING = 'hex';

/**
 * 会话标识和 CSRF 令牌的编码格式
 */
export const TOKEN_ENCODING = 'base64url';

/**
 * 解码后的 CSRF 签名密钥长度，单位为字节
 */
export const CSRF_SECRET_BYTES = 32;
