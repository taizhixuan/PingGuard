// Service: Slack Notification Service
export interface AlertNotification {
  type: string;
  targetName: string;
  targetUrl: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface INotificationService {
  sendAlert(notification: AlertNotification): Promise<void>;
  sendRecoveryAlert(target: { name: string; url: string }, downtimeDuration?: number): Promise<void>;
  sendHighLatencyAlert(target: { name: string; url: string }, currentLatency: number): Promise<void>;
  sendTlsWarning(target: { name: string; url: string }, daysUntilExpiry: number): Promise<void>;
}

export class SlackNotificationService implements INotificationService {
  private webhookUrl: string;

  constructor(webhookUrl?: string) {
    this.webhookUrl = webhookUrl ?? process.env.SLACK_WEBHOOK_URL ?? '';
  }

  setWebhookUrl(url: string): void {
    this.webhookUrl = url;
  }

  async sendAlert(notification: AlertNotification): Promise<void> {
    if (!this.webhookUrl) {
      console.log('[Slack] Webhook not configured, skipping alert');
      return;
    }

    const color = this.getColor(notification.type);
    const emoji = this.getEmoji(notification.type);

    const payload = {
      attachments: [
        {
          color,
          blocks: [
            {
              type: 'header',
              text: {
                type: 'plain_text',
                text: `${emoji} ${notification.type.replace('_', ' ')}`,
                emoji: true,
              },
            },
            {
              type: 'section',
              fields: [
                { type: 'mrkdwn', text: `*Service:*\n${notification.targetName}` },
                { type: 'mrkdwn', text: `*URL:*\n${notification.targetUrl}` },
              ],
            },
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: notification.message,
              },
            },
            ...(notification.metadata
              ? [
                  {
                    type: 'context',
                    elements: Object.entries(notification.metadata).slice(0, 4).map(([key, value]) => ({
                      type: 'mrkdwn',
                      text: `*${key}:* \`${value}\``,
                    })),
                  },
                ]
              : []),
          ],
        },
      ],
    };

    await this.sendToSlack(payload);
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

  private async sendToSlack(payload: object): Promise<void> {
    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.error('[Slack] Failed to send webhook:', response.statusText);
      }
    } catch (error) {
      console.error('[Slack] Error sending webhook:', error);
    }
  }

  private getColor(type: string): string {
    const colors: Record<string, string> = {
      DOWN: '#FF0000',
      RECOVERED: '#00FF00',
      HIGH_LATENCY: '#FFAA00',
      TLS_EXPIRING: '#FF6600',
    };
    return colors[type] ?? '#888888';
  }

  private getEmoji(type: string): string {
    const emojis: Record<string, string> = {
      DOWN: ':red_circle:',
      RECOVERED: ':green_circle:',
      HIGH_LATENCY: ':warning:',
      TLS_EXPIRING: ':lock:',
    };
    return emojis[type] ?? ':bell:';
  }
}
