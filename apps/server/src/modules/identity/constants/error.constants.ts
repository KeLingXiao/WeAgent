/**
 * 身份认证错误提示，公开响应不披露账号是否存在
 */
export const IDENTITY_ERROR = {
  INVALID_EMAIL: '邮箱格式不正确',
  INVALID_LINK: '链接无效或已过期，请重新申请',
  LOGIN_REQUIRED: '请先登录',
  SESSION_EXPIRED: '登录已失效，请重新登录',
  SESSION_CREATE: '会话创建失败，请稍后重试',
  SESSION_REVOKE: '会话撤销失败，请稍后重试',
  AUTH_UNAVAILABLE: '认证服务暂不可用',
  INVALID_CSRF_SECRET: 'CSRF 密钥长度不正确',
  INVALID_ORIGIN: '请求来源不可信',
  INVALID_CSRF: '请求安全校验失败',
  LIMIT_UNAVAILABLE: '限流服务暂不可用',
  TOO_MANY_REQUESTS: '请求过于频繁，请稍后重试',
} as const;
