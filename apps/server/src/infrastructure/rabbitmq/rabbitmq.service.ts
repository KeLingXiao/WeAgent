import { Injectable, Logger, type OnApplicationShutdown, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect, type RecoveringChannelModel } from 'amqplib';
import type { Env } from '../../config/env.js';

@Injectable()
export class RabbitMqService implements OnModuleInit, OnApplicationShutdown {
  private readonly logger = new Logger(RabbitMqService.name);
  private connection?: RecoveringChannelModel;

  constructor(private readonly config: ConfigService<Env, true>) {}

  async onModuleInit() {
    const config = this.config;
    const connection = await connect(
      {
        hostname: config.getOrThrow('RABBITMQ_HOST'),
        port: config.getOrThrow('RABBITMQ_PORT'),
        username: config.getOrThrow('RABBITMQ_USERNAME'),
        password: config.getOrThrow('RABBITMQ_PASSWORD'),
        vhost: config.getOrThrow('RABBITMQ_VHOST'),
        heartbeat: 30,
      },
      { timeout: 5000, recovery: { initialMaxRetries: 2, waitForConnect: false } },
    );
    this.connection = connection;
    connection.on('reconnect-scheduled', ({ attempt, delay }) => {
      this.logger.warn({ event: 'rabbitmq.reconnect', attempt, delay });
    });
    await connection.waitForConnect();
  }

  createChannel() {
    if (!this.connection) throw new Error('RabbitMQ is unavailable');
    return this.connection.createConfirmChannel();
  }

  async onApplicationShutdown() {
    await this.connection?.close();
    this.connection = undefined;
  }
}
