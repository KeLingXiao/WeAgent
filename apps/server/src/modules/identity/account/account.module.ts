import { Module } from '@nestjs/common';
import { PrismaModule } from '../../../infrastructure/prisma/prisma.module.js';
import { AccountRepository } from './account.repository.js';
import { AccountService } from './account.service.js';
import { AccountController } from './account.controller.js';

@Module({
  controllers: [AccountController],
  imports: [PrismaModule],
  providers: [AccountRepository, AccountService],
  exports: [AccountService],
})
export class AccountModule {}
