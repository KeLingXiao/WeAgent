import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { fileURLToPath } from 'node:url';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.js';
import { PrismaService } from './infrastructure/prisma/prisma.service.js';
import { RedisModule } from './infrastructure/redis/redis.module.js';
import { MongoDbModule } from './infrastructure/mongodb/mongodb.module.js';
// import { RabbitMqModule } from './infrastructure/rabbitmq/rabbitmq.module.js';
// import { EsModule } from './infrastructure/es/es.module.js';
// import { StoragesModule } from './infrastructure/storages/storages.module.js';
import { MailModule } from './infrastructure/mail/mail.module.js';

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
    RedisModule,
    MongoDbModule,
    MailModule,
    // RabbitMqModule,
    // EsModule,
    // StoragesModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
