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

  // 原子读取并删除一次性数据，键不存在或已消费时返回 null。
  consume(key: string): Promise<string | null> {
    return this.client.getDel(key);
  }

  async getAndExpire(key: string, seconds: number) {
    return this.client.getEx(key, { EX: seconds });
  }

  async incrementWithExpiry(key: string, seconds: number): Promise<number> {
    const count = await this.client.eval(
      `local count = redis.call('INCR', KEYS[1])
       if count == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end
       return count`,
      { keys: [key], arguments: [String(seconds)] },
    );
    if (typeof count !== 'number') throw new Error('Invalid Redis counter');
    return count;
  }

  // implements
  /**
   * 获取数据
   */
  get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  /**
   * 设置绝对过期时间
   */
  async expireAt(key: string, timestamp: number): Promise<boolean> {
    const result = await this.client.pExpireAt(key, timestamp);

    return result === 1;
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
