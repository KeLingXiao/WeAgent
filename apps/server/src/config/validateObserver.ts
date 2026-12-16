import { type Env } from './env.js';

export function validateObserver(env: Env, ctx: any) {
  if (!env.OBSERVE_ENABLED) {
    return;
  }
  if (!env.OBSERVE_APP_KEY) {
    ctx.addIssue({
      code: 'custom',
      path: ['OBSERVE_APP_KEY'],
      message: '启用 Observe 时必须提供应用密钥标识',
    });
  }

  if (!env.OBSERVE_APP_SECRET?.trim()) {
    ctx.addIssue({
      code: 'custom',
      path: ['OBSERVE_APP_SECRET'],
      message: '启用 Observe 时必须提供应用密钥',
    });
  }
}
