/**
 * 标记允许匿名访问的控制器或接口
 */
export const PUBLIC_METADATA = Symbol('identity.public');

/**
 * 免于 CSRF 校验的 HTTP 方法
 */
export const SAFE_METHODS: ReadonlySet<string> = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * 用于核对请求来源的 HTTP 请求头
 */
export const ORIGIN_HEADER = 'origin';

/**
 * 禁止缓存包含用户身份和 CSRF 令牌的响应
 */
export const PRIVATE_RESPONSE_HEADER = ['Cache-Control', 'no-store'] as const;
