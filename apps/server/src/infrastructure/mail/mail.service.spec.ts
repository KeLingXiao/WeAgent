import { ConfigService } from '@nestjs/config';
import { beforeEach, expect, it, vi } from 'vitest';
import nodemailer from 'nodemailer';
import { validateEnv } from '../../config/env.js';
import { MailService } from './mail.service.js';

const sendMail = vi.hoisted(() => vi.fn().mockResolvedValue({ messageId: 'test' }));
vi.mock('nodemailer', () => ({
  default: { createTransport: vi.fn(() => ({ sendMail })) },
}));

function service(mail: Record<string, string | undefined>) {
  const env = validateEnv({
    DB_HOST: 'localhost',
    DB_USER: 'test',
    DB_PASSWORD: 'test',
    DB_NAME: 'test',
    REDIS_URL: 'redis://localhost',
    REDIS_HOST: 'localhost',
    ...mail,
  });
  return new MailService(new ConfigService(env));
}

const auth = { MAIL_USER: 'sender@example.com', MAIL_PASS: 'test' };
beforeEach(() => {
  vi.clearAllMocks();
});

it('未配置凭证时允许启动并阻止发信', () => {
  for (const mail of [{}, { MAIL_USER: ' ', MAIL_PASS: ' ' }]) {
    expect(() => service(mail).create()).toThrow('邮件服务未启用');
  }
  expect(nodemailer.createTransport).not.toHaveBeenCalled();
});

it('凭证不完整时指出缺失字段', () => {
  expect(() => service({ ...auth, MAIL_PASS: ' ' })).toThrow('MAIL_PASS');
  expect(() => service({ ...auth, MAIL_USER: '' })).toThrow('MAIL_USER');
});

it('复用 SMTP 连接配置并隔离每封邮件', async () => {
  const mail = service({ ...auth, MAIL_PORT: '587', MAIL_SECURE: 'false', MAIL_FROM: ' ' });
  const first = mail.create().addTo(' a@example.com ').addSubject('A').addText('hello');
  const second = mail.create().addTo('b@example.com').addSubject('B').addHtml('<p>B</p>');
  await Promise.all([first.send(), second.send()]);
  expect(nodemailer.createTransport).toHaveBeenCalledExactlyOnceWith({
    host: 'smtp.qq.com',
    port: 587,
    secure: false,
    auth: { user: auth.MAIL_USER, pass: auth.MAIL_PASS },
  });
  expect(sendMail.mock.calls).toEqual([
    [{ from: auth.MAIL_USER, to: 'a@example.com', subject: 'A', text: 'hello' }],
    [{ from: auth.MAIL_USER, to: 'b@example.com', subject: 'B', html: '<p>B</p>' }],
  ]);
});

it('拒绝空白字段和包含空地址的列表', () => {
  const builder = service(auth).create().addTo(['a@example.com', ' ']).addSubject(' ').addText(' ');
  expect(() => builder.build()).toThrow('收件人');
  expect(() => builder.addTo('a@example.com').build()).toThrow('主题');
  expect(() => builder.addSubject('A').build()).toThrow('内容');
  expect(() => builder.addText('hello').addFrom(' ').build()).toThrow('发件人');
});
