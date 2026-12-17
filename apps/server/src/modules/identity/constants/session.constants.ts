/**
 * Redis 会话 Key 前缀
 */
export const SESSION_KEY_PREFIX = 'identity:session:';

/**
 * Cookie 名称
 */
export const SESSION_COOKIE_NAME = 'weagent_session';

/**
 * 会话标识随机字节长度
 */
export const SESSION_TOKEN_BYTES = 32;

/**
 * 会话标识格式
 * 32 字节经过 Base64URL 编码后为 43 个字符
 */
export const SESSION_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

/**
 * 空闲有效期，单位秒
 * 30 分钟
 */
export const SESSION_IDLE_TTL = 30 * 60;

/**
 * 绝对有效期，单位毫秒
 * 12 小时
 */
export const SESSION_MAX_AGE = 12 * 60 * 60 * 1000;

/**
 * CSRF 请求头名称
 */
export const SESSION_CSRF_HEADER = 'X-CSRF-Token';
