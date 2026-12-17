import type { SendMailOptions, SentMessageInfo } from 'nodemailer';

export class MailBuilder {
  private readonly options: {
    from: string;
    to?: string | string[];
    subject?: string;
    html?: string;
    text?: string;
  };
  constructor(
    private readonly sender: (options: SendMailOptions) => Promise<SentMessageInfo>,
    defaultFrom: string,
  ) {
    this.options = { from: defaultFrom.trim() };
  }

  addFrom(from: string): this {
    this.options.from = from.trim();
    return this;
  }

  addTo(to: string | string[]): this {
    this.options.to = Array.isArray(to) ? to.map((address) => address.trim()) : to.trim();
    return this;
  }

  addHtml(html: string): this {
    this.options.html = html;
    return this;
  }

  addText(text: string): this {
    this.options.text = text;
    return this;
  }

  addSubject(subject: string): this {
    this.options.subject = subject.trim();
    return this;
  }

  build(): SendMailOptions {
    if (!this.options.from) {
      throw new Error('邮件发件人不能为空');
    }

    const { to } = this.options;
    if (!to || (Array.isArray(to) && (!to.length || to.some((address) => !address)))) {
      throw new Error('邮件收件人不能为空');
    }

    if (!this.options.subject) {
      throw new Error('邮件主题不能为空');
    }

    const { html, text } = this.options;
    if (!html?.trim() && !text?.trim()) {
      throw new Error('邮件内容不能为空');
    }

    return {
      ...this.options,
      to: Array.isArray(this.options.to) ? [...this.options.to] : this.options.to,
    };
  }

  send() {
    return this.sender(this.build());
  }
}
