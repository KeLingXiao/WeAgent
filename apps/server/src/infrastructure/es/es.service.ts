import { Client } from '@elastic/elasticsearch';
import { Injectable, type OnApplicationShutdown, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.js';

@Injectable()
export class EsService implements OnModuleInit, OnApplicationShutdown {
  readonly client: Client;

  constructor(config: ConfigService<Env, true>) {
    this.client = new Client({
      node: config.getOrThrow('ES_URL'),
      auth: {
        username: config.getOrThrow('ES_USERNAME'),
        password: config.getOrThrow('ES_PASSWORD'),
      },
    });
  }

  async onModuleInit() {
    await this.client.ping({}, { requestTimeout: 5000, maxRetries: 0 });
  }

  async onApplicationShutdown() {
    await this.client.close();
  }
}
