export interface IRedisService {
  get(key: string): Promise<string>;
  set(key: string, value: string, ttl: number): void;
  del(key: string): void;
}
