import { Module } from '@nestjs/common';

import { PrismaModule } from '../../../infrastructure/prisma/prisma.module.js';
import { RedisModule } from '../../../infrastructure/redis/redis.module.js';

import { SessionService } from './session.service.js';
import { SessionRepository } from './session.repository.js';
import { SessionCookieService } from './session-cookie.service.js';
import { SessionCsrfService } from './session-csrf.service.js';

@Module({
  imports: [PrismaModule, RedisModule],

  providers: [SessionRepository, SessionService, SessionCookieService, SessionCsrfService],

  exports: [SessionService, SessionCookieService, SessionCsrfService],
})
export class SessionModule {}
