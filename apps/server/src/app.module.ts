import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { fileURLToPath } from 'node:url';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.js';
import { PrismaModule } from './infrastructure/prisma/prisma.module.js';
import { RedisModule } from './infrastructure/redis/redis.module.js';
import { MongoDbModule } from './infrastructure/mongodb/mongodb.module.js';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { MailModule } from './infrastructure/mail/mail.module.js';
import { IdentityModule } from './modules/identity/identity.module.js';
import { APP_GUARD } from '@nestjs/core';

const envFilePath = fileURLToPath(
  new URL(import.meta.url.endsWith('.ts') ? '../../../.env' : '../../../../.env', import.meta.url),
);

@Module({
  imports: [
    ConfigModule.forRoot({
      // 全局提供 ConfigService
      isGlobal: true,
      // 启用环境变量读取缓存
      cache: true,
      // 指定环境文件路径
      envFilePath,
      // 应用启动时执行配置校验
      validate: validateEnv,
      // 读取配置时不再回退到原始 process.env
      skipProcessEnv: true,
    }),
    // 限流模块
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 100,
      },
    ]),
    PrismaModule,
    RedisModule,
    MongoDbModule,
    MailModule,
    IdentityModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,

    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
