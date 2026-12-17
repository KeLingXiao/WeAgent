import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

/// CLI 和独立 Seed 共享同一连接配置。进程环境优先于仓库根目录的 .env。
export function getDatabaseUrl(): string | undefined {
  config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)), quiet: true });
  const { DATABASE_URL, DB_HOST, DB_USER, DB_PASSWORD, DB_PORT, DB_NAME } = process.env;
  if (DATABASE_URL) return DATABASE_URL;
  if (!DB_HOST || !DB_USER || !DB_PASSWORD || !DB_NAME) return undefined;

  const url = new URL('postgresql://localhost');
  url.hostname = DB_HOST;
  url.port = DB_PORT ?? '5432';
  url.username = DB_USER;
  url.password = DB_PASSWORD;
  url.pathname = '/' + encodeURIComponent(DB_NAME);
  return url.href;
}
