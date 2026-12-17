export interface IRedisService {
  /**
   * 获取数据
   */
  get(key: string): Promise<string | null>;

  /**
   * 原子读取并删除
   */
  consume(key: string): Promise<string | null>;

  /**
   * 原子读取并续期
   */
  getAndExpire(key: string, seconds: number): Promise<string | null>;

  /**
   * 原子计数并设置过期时间
   */
  incrementWithExpiry(key: string, seconds: number): Promise<number>;

  /**
   * 保存数据
   */
  set(key: string, value: string, ttl: number): Promise<void>;

  /**
   * 更新绝对过期时间，单位毫秒
   */
  expireAt(key: string, timestamp: number): Promise<boolean>;

  /**
   * 删除数据
   */
  del(key: string): Promise<void>;
}
