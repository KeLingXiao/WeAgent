import { RATE_LIMIT_POLICY } from '../constants/index.js';
import { Public } from '../decorators/public.decorator.js';
import { RateLimit } from '../guards/rate-limit.guard.js';
import { Controller, Post } from '@nestjs/common';
import { ActivationService } from './activation.service.js';

@Controller('activation')
export class ActivationController {
  constructor(private readonly activationService: ActivationService) {}

  // 激活账号
  @Public()
  @Post('activate')
  activate() {}

  // 重发激活邮件
  @Public()
  @RateLimit(RATE_LIMIT_POLICY.ACTIVATE)
  @Post('activate/resend')
  resendActivate() {}
}
