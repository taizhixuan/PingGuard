// Service: Email Notification Service
import type { INotificationService, AlertNotification } from './SlackNotificationService.js';

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
}

export class EmailNotificationService implements INotificationService {
  private config: EmailConfig | null = null;
  private readonly recipient?: string;

  constructor(config?: EmailConfig, recipient?: string) {
    this.recipient = recipient;
    if (config) {
      this.config = config;
    } else {
      const host = process.env.SMTP_HOST;
      const port = parseInt(process.env.SMTP_PORT ?? '587', 10);
      const user = process.env.SMTP_USER;
      const pass = process.env.SMTP_PASS;
      const from = process.env.SMTP_FROM ?? 'PingGuard <noreply@pingguard.io>';

      if (host && user && pass) {
        this.config = {
          host,
          port,
          secure: port === 465,
          auth: { user, pass },
          from,
        };
      }
    }
  }

  async sendAlert(notification: AlertNotification): Promise<void> {
    if (!this.config) {
      console.log('[Email] SMTP not configured, skipping alert');
      return;
    }

    const subject = this.getSubject(notification.type);
    const html = this.getHtmlContent(notification);

    await this.sendEmail({
      to: this.recipient ?? process.env.SMTP_TO ?? '',
      subject,
      html,
    });
  }

  async sendRecoveryAlert(target: { name: string; url: string }, downtimeDuration?: number): Promise<void> {
    await this.sendAlert({
      type: 'RECOVERED',
      targetName: target.name,
      targetUrl: target.url,
      message: downtimeDuration
        ? `Service recovered after ${Math.round(downtimeDuration / 1000 / 60)} minutes`
        : 'Service has recovered and is now online',
      metadata: downtimeDuration ? { downtimeDuration } : undefined,
    });
  }

  async sendHighLatencyAlert(
    target: { name: string; url: string },
    currentLatency: number
  ): Promise<void> {
    await this.sendAlert({
      type: 'HIGH_LATENCY',
      targetName: target.name,
      targetUrl: target.url,
      message: `Response time exceeded threshold: ${currentLatency}ms`,
      metadata: { currentLatency },
    });
  }

  async sendTlsWarning(target: { name: string; url: string }, daysUntilExpiry: number): Promise<void> {
    await this.sendAlert({
      type: 'TLS_EXPIRING',
      targetName: target.name,
      targetUrl: target.url,
      message: `TLS certificate expires in ${daysUntilExpiry} days!`,
      metadata: { daysUntilExpiry },
    });
  }

  private async sendEmail(email: { to: string; subject: string; html: string }): Promise<void> {
    if (!this.config) return;

    try {
      const nodemailer = await import('nodemailer');
      const transporter = nodemailer.createTransport({
        host: this.config.host,
        port: this.config.port,
        secure: this.config.secure,
        auth: this.config.auth,
      });

      await transporter.sendMail({
        from: this.config.from,
        to: email.to,
        subject: email.subject,
        html: email.html,
      });

      console.log('[Email] Alert sent successfully');
    } catch (error) {
      console.error('[Email] Failed to send alert:', error);
    }
  }

  private getSubject(type: string): string {
    const subjects: Record<string, string> = {
      DOWN: '[PingGuard] Service Down Alert',
      RECOVERED: '[PingGuard] Service Recovered',
      HIGH_LATENCY: '[PingGuard] High Latency Detected',
      TLS_EXPIRING: '[PingGuard] TLS Certificate Expiring',
    };
    return subjects[type] ?? '[PingGuard] Alert';
  }

  private getHtmlContent(notification: AlertNotification): string {
    const colors: Record<string, string> = {
      DOWN: '#FF0000',
      RECOVERED: '#00FF00',
      HIGH_LATENCY: '#FFAA00',
      TLS_EXPIRING: '#FF6600',
    };
    const color = colors[notification.type] ?? '#888888';

    const metadataRows = notification.metadata
      ? Object.entries(notification.metadata)
          .slice(0, 4)
          .map(
            ([key, value]) => `
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>${key}</strong></td>
            <td style="padding: 8px; border-bottom: 1px solid #eee; font-family: monospace;">${value}</td>
          </tr>
        `
          )
          .join('')
      : '';

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: ${color}; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">${notification.type.replace('_', ' ')}</h1>
        </div>
        <div style="background: #f9f9f9; padding: 20px; border: 1px solid #ddd; border-top: none; border-radius: 0 0 8px 8px;">
          <p style="margin: 0 0 20px; color: #333;">${notification.message}</p>
          
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Service</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #eee;">${notification.targetName}</td>
            </tr>
            <tr>
              <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>URL</strong></td>
              <td style="padding: 8px; border-bottom: 1px solid #eee; font-family: monospace; font-size: 14px;">${notification.targetUrl}</td>
            </tr>
            ${metadataRows}
          </table>
          
          <p style="color: #666; font-size: 12px; margin: 0;">
            This alert was sent by PingGuard. Manage your notification preferences in your dashboard.
          </p>
        </div>
      </body>
      </html>
    `;
  }
}
