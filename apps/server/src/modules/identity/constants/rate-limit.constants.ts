/**
 * 供限流守卫读取接口策略的元数据键
 */
export const RATE_LIMIT_METADATA = Symbol('identity.rate-limit');

/**
 * 登录、邮箱激活和密码重置的限流策略标识
 */
export const RATE_LIMIT_POLICY = {
  LOGIN: 'login',
  ACTIVATE: 'activate',
  RESET: 'reset',
} as const;

/**
 * 限流计数窗口，单位为秒
 */
export const RATE_LIMIT_WINDOW_SECONDS = 60;

/**
 * 无法识别来源 IP 时共用的计数标识
 */
export const UNKNOWN_SOURCE = 'unknown';

/**
 * Redis 限流计数键前缀
 */
const PREFIX = 'identity:limit:';

/**
 * 激活邮件和密码重置邮件共用的单个 IP 发送上限
 */
const MAIL_IP = { prefix: PREFIX + 'mail:ip:', limit: 10 } as const;

/**
 * 每个窗口内按来源 IP 和邮箱分别计数，注册与重发激活邮件共用激活策略
 */
export const RATE_LIMIT_RULES = {
  [RATE_LIMIT_POLICY.LOGIN]: {
    ip: { prefix: PREFIX + 'login:ip:', limit: 30 },
    email: { prefix: PREFIX + 'login:email:', limit: 5 },
  },
  [RATE_LIMIT_POLICY.ACTIVATE]: {
    ip: MAIL_IP,
    email: { prefix: PREFIX + 'activate:email:', limit: 1 },
  },
  [RATE_LIMIT_POLICY.RESET]: {
    ip: MAIL_IP,
    email: { prefix: PREFIX + 'reset:email:', limit: 1 },
  },
} as const;
