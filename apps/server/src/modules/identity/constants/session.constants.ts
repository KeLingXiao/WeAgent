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

/**
 * 计算续期截止时间时使用的空闲时长，单位为毫秒
 */
export const SESSION_IDLE_MS = SESSION_IDLE_TTL * 1000;

/**
 * 写入和清除会话 Cookie 时共用的属性
 */
export const SESSION_COOKIE_OPTIONS = { httpOnly: true, sameSite: 'lax', path: '/' } as const;

/**
 * 允许通过明文 HTTP 传输会话 Cookie 的本地环境
 */
export const HTTP_COOKIE_ENVIRONMENTS: ReadonlySet<string> = new Set(['development', 'test']);

/**
 * 从 Cookie 请求头匹配会话名称时包含等号，避免误匹配同名前缀
 */
export const SESSION_COOKIE_PREFIX = SESSION_COOKIE_NAME + '=';

/**
 * 请求中只允许出现一个同名会话 Cookie，避免凭证歧义
 */
export const SESSION_COOKIE_REQUIRED_COUNT = 1;

/**
 * 请求头中相邻 Cookie 的分隔符
 */
export const COOKIE_SEPARATOR = ';';

/**
 * 正常认证成功后默认延长空闲有效期
 */
export const SESSION_RENEW_DEFAULT = true;

/**
 * 公开接口检查旧 Cookie 时不延长会话有效期
 */
export const SESSION_PROBE_OPTIONS = { renew: false } as const;
