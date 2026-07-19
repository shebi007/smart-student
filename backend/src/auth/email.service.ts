import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private config: ConfigService) {
    const user = this.config.get('SMTP_USER');
    const pass = this.config.get('SMTP_PASS');
    if (user && pass) {
      this.transporter = nodemailer.createTransport({
        host: this.config.get('SMTP_HOST'),
        port: parseInt(this.config.get('SMTP_PORT', '587'), 10),
        secure: false,
        auth: { user, pass },
      });
    }
  }

  async sendVerificationEmail(email: string, token: string) {
    const frontendUrl = this.config.get('FRONTEND_URL', 'http://localhost:3000');
    const link = `${frontendUrl}/verify-email?token=${token}`;
    const subject = 'Verify your Smart Student account';
    const html = `<p>Click to verify: <a href="${link}">${link}</a></p><p>Token: ${token}</p>`;
    await this.send(email, subject, html);
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const frontendUrl = this.config.get('FRONTEND_URL', 'http://localhost:3000');
    const link = `${frontendUrl}/reset-password?token=${token}`;
    const subject = 'Reset your Smart Student password';
    const html = `<p>Click to reset: <a href="${link}">${link}</a></p><p>Token: ${token}</p>`;
    await this.send(email, subject, html);
  }

  private async send(to: string, subject: string, html: string) {
    if (!this.transporter) {
      this.logger.warn(`Email not configured. Would send to ${to}: ${subject}`);
      this.logger.warn(html);
      return;
    }
    await this.transporter.sendMail({
      from: this.config.get('SMTP_FROM'),
      to,
      subject,
      html,
    });
  }
}
