// Service: Discord Notification Service
import type { INotificationService, AlertNotification } from './SlackNotificationService.js';

export class DiscordNotificationService implements INotificationService {
  private webhookUrl: string;

  constructor(webhookUrl?: string) {
    this.webhookUrl = webhookUrl ?? process.env.DISCORD_WEBHOOK_URL ?? '';
  }

  setWebhookUrl(url: string): void {
    this.webhookUrl = url;
  }

  async sendAlert(notification: AlertNotification): Promise<void> {
    if (!this.webhookUrl) {
      console.log('[Discord] Webhook not configured, skipping alert');
      return;
    }

    const color = this.getColor(notification.type);

    const embed = {
      title: `${this.getEmoji(notification.type)} ${notification.type.replace('_', ' ')}`,
      description: notification.message,
      color,
      fields: [
        { name: 'Service', value: notification.targetName, inline: true },
        { name: 'URL', value: notification.targetUrl, inline: true },
      ],
      timestamp: new Date().toISOString(),
      footer: { text: 'PingGuard Uptime Monitoring' },
    };

    if (notification.metadata) {
      Object.entries(notification.metadata).forEach(([key, value]) => {
        embed.fields.push({ name: key, value: String(value), inline: true });
      });
    }

    await this.sendToDiscord({ embeds: [embed] });
  }

  async sendRecoveryAlert(target: { name: string; url: string }, downtimeDuration?: number): Promise<void> {
    await this.sendAlert({
      type: 'RECOVERED',
      targetName: target.name,
      targetUrl: target.url,
      message: downtimeDuration
        ? `Service recovered after ${Math.round(Number(downtimeDuration) / 1000 / 60)} minutes`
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

  private async sendToDiscord(payload: object): Promise<void> {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.error('[Discord] Failed to send webhook:', response.statusText);
      }
    } catch (error) {
      console.error('[Discord] Error sending webhook:', error);
    }
  }

  private getColor(type: string): number {
    const colors: Record<string, number> = {
      DOWN: 0xff0000,
      RECOVERED: 0x00ff00,
      HIGH_LATENCY: 0xffaa00,
      TLS_EXPIRING: 0xff6600,
    };
    return colors[type] ?? 0x888888;
  }

  private getEmoji(type: string): string {
    const emojis: Record<string, string> = {
      DOWN: '🔴',
      RECOVERED: '🟢',
      HIGH_LATENCY: '⚠️',
      TLS_EXPIRING: '🔒',
    };
    return emojis[type] ?? '🔔';
  }
}
