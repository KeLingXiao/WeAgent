import { Injectable, type OnApplicationShutdown, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongoClient, type Db } from 'mongodb';
import type { Env } from '../../config/env.js';

@Injectable()
export class MongoDbService implements OnModuleInit, OnApplicationShutdown {
  private readonly client: MongoClient;
  readonly db: Db;

  constructor(config: ConfigService<Env, true>) {
    try {
      this.client = new MongoClient(config.getOrThrow('MONGODB_URI', { infer: true }), {
        serverSelectionTimeoutMS: 5000,
      });
      this.db = this.client.db();
    } catch {
      throw new Error('MongoDB 配置无效，请检查 MONGODB_URI');
    }
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.client.connect();
      await this.db.command({ ping: 1 }, { timeoutMS: 5000 });
    } catch {
      await this.client.close();
      throw new Error('MongoDB 连接失败，请检查服务可用性和 MONGODB_URI');
    }
  }

  async onApplicationShutdown(): Promise<void> {
    await this.client.close();
  }
}
