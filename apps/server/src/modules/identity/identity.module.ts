import { APP_GUARD } from '@nestjs/core';
import { RedisModule } from '../../infrastructure/redis/redis.module.js';
import { AuthGuard } from './guards/auth.guard.js';
import { CsrfGuard } from './guards/csrf.guard.js';
import { RateLimitGuard } from './guards/rate-limit.guard.js';
import { Module } from '@nestjs/common';
import { IdentityService } from './identity.service.js';
import { IdentityController } from './identity.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { AccountModule } from './account/account.module.js';
import { ActivationModule } from './activation/activation.module.js';
import { SessionModule } from './session/session.module.js';

@Module({
  controllers: [IdentityController],
  providers: [
    IdentityService,
    { provide: APP_GUARD, useClass: RateLimitGuard },
    { provide: APP_GUARD, useClass: CsrfGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
  imports: [RedisModule, AuthModule, AccountModule, ActivationModule, SessionModule],
})
export class IdentityModule {}
