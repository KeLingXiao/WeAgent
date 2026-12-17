import { Module } from '@nestjs/common';

import { AccountModule } from '../account/account.module.js';
import { RedisModule } from '../../../infrastructure/redis/redis.module.js';

import { SessionService } from './session.service.js';
import { SessionCookieService } from './session-cookie.service.js';
import { SessionCsrfService } from './session-csrf.service.js';

@Module({
  imports: [AccountModule, RedisModule],

  providers: [SessionService, SessionCookieService, SessionCsrfService],

  exports: [SessionService, SessionCookieService, SessionCsrfService],
})
export class SessionModule {}
