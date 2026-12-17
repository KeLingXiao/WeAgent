import { Injectable, OnModuleInit, OnApplicationShutdown, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, RedisClientOptions } from 'redis';
import { Env } from '../../config/env.js';
import { IRedisService } from './redis.interface.js';

export type RedisClient = ReturnType<typeof createClient>;

@Injectable()
export class RedisService implements OnModuleInit, OnApplicationShutdown, IRedisService {
  private readonly logger = new Logger(RedisService.name);

  private readonly client!: RedisClient;

  constructor(private readonly configService: ConfigService<Env>) {
    this.client = createClient({
      url: configService.getOrThrow('REDIS_URL'),
      username: configService.getOrThrow('REDIS_USERNAME'),
      password: configService.get('REDIS_PASSWORD'),
      database: configService.getOrThrow('REDIS_DB'),
    });
  }

  async onModuleInit() {
    this.client.on('error', (error: Error) => {
      this.logger.error(error.message);
    });

    await this.client.connect();
  }

  // 应用关闭时
  async onApplicationShutdown(signal?: string) {
    if (this.client.isOpen) {
      await this.client.close();
    }
  }

  // implements
  async get(key: string): Promise<string> {
    return (await this.client.get(key))!;
  }

  async set(key: string, value: string, ttl: number) {
    await this.client.set(key, value, {
      EX: ttl,
    });
  }

  async del(key: string) {
    await this.client.del(key);
  }
}
