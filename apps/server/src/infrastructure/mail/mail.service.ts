import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { type Transporter } from 'nodemailer';
import type { Env } from '../../config/env.js';
import { MailBuilder } from './mail.builder.js';

@Injectable()
export class MailService {
  private readonly transporter?: Transporter;
  private readonly defaultFrom?: string;

  constructor(configService: ConfigService<Env>) {
    const user = configService.get('MAIL_USER', { infer: true });
    const pass = configService.get('MAIL_PASS', { infer: true });
    if (!user || !pass) return;

    this.defaultFrom = configService.get('MAIL_FROM', { infer: true }) || user;
    this.transporter = nodemailer.createTransport({
      host: configService.getOrThrow('MAIL_HOST', { infer: true }),
      port: configService.getOrThrow('MAIL_PORT', { infer: true }),
      secure: configService.getOrThrow('MAIL_SECURE', { infer: true }),
      auth: {
        user,
        pass,
      },
    });
  }

  create() {
    const { transporter, defaultFrom } = this;
    if (!transporter || !defaultFrom) {
      throw new Error('邮件服务未启用，请配置 MAIL_USER 和 MAIL_PASS');
    }
    return new MailBuilder((options) => transporter.sendMail(options), defaultFrom);
  }
}
