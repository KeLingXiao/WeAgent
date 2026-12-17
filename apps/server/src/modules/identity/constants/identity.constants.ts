/**
 * 保留身份服务的脚手架响应，供尚未接入数据访问的方法使用
 */
export const IDENTITY_PLACEHOLDER = {
  CREATE: 'This action adds a new identity',
  FIND_ALL: 'This action returns all identity',
  FIND_ONE: (id: number) => `This action returns a #${id} identity`,
  UPDATE: (id: number) => `This action updates a #${id} identity`,
  REMOVE: (id: number) => `This action removes a #${id} identity`,
} as const;
