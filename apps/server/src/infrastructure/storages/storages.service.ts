import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadBucketCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable, type OnApplicationShutdown, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class StoragesService implements OnModuleInit, OnApplicationShutdown {
  private readonly storage: { directory: string } | { client: S3Client; bucket: string };

  constructor(config: ConfigService) {
    if (config.getOrThrow('STORAGE_TYPE') === 'local') {
      this.storage = { directory: resolve(config.getOrThrow<string>('LOCAL_STORAGE_BASE_DIR')) };
      return;
    }
    this.storage = {
      bucket: config.getOrThrow('RUSTFS_BUCKET'),
      client: new S3Client({
        endpoint: config.getOrThrow('RUSTFS_ENDPOINT'),
        region: config.getOrThrow('RUSTFS_REGION'),
        forcePathStyle: true,
        credentials: {
          accessKeyId: config.getOrThrow('RUSTFS_ACCESS_KEY'),
          secretAccessKey: config.getOrThrow('RUSTFS_SECRET_KEY'),
        },
      }),
    };
  }

  async onModuleInit() {
    const storage = this.storage;
    if ('directory' in storage) {
      await mkdir(storage.directory, { recursive: true });
    } else {
      await storage.client.send(new HeadBucketCommand({ Bucket: storage.bucket }));
    }
  }

  async putObject(key: string, body: Buffer) {
    const storage = this.storage;
    if ('directory' in storage) return writeFile(localPath(storage.directory, key), body);
    await storage.client.send(
      new PutObjectCommand({ Bucket: storage.bucket, Key: key, Body: body }),
    );
  }

  async getObject(key: string): Promise<Buffer> {
    const storage = this.storage;
    if ('directory' in storage) return readFile(localPath(storage.directory, key));
    const { Body } = await storage.client.send(
      new GetObjectCommand({ Bucket: storage.bucket, Key: key }),
    );
    if (!Body) throw new Error('Missing object body');
    return Buffer.from(await Body.transformToByteArray());
  }

  async deleteObject(key: string) {
    const storage = this.storage;
    if ('directory' in storage) return rm(localPath(storage.directory, key), { force: true });
    await storage.client.send(new DeleteObjectCommand({ Bucket: storage.bucket, Key: key }));
  }

  onApplicationShutdown() {
    if ('client' in this.storage) this.storage.client.destroy();
  }
}

// 对象键不直接参与文件路径解析，避免路径穿越和 Windows 保留文件名。
function localPath(directory: string, key: string) {
  return resolve(directory, createHash('sha256').update(key).digest('hex'));
}
