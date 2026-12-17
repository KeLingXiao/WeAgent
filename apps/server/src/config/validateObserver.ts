import type { z } from 'zod';

export function validateObserver(
  env: { OBSERVE_ENABLED: boolean; OBSERVE_APP_KEY?: string; OBSERVE_APP_SECRET?: string },
  ctx: z.RefinementCtx,
) {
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
