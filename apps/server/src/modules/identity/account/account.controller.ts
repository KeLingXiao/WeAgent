import { RATE_LIMIT_POLICY } from '../constants/index.js';
import { Public } from '../decorators/public.decorator.js';
import { RateLimit } from '../guards/rate-limit.guard.js';
import { Controller, Post } from '@nestjs/common';
import { AccountService } from './account.service.js';

@Controller('account')
export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Public()
  @RateLimit(RATE_LIMIT_POLICY.RESET)
  @Post('password/forget')
  forget() {}

  @Public()
  @Post('password/reset')
  reset() {}
}
