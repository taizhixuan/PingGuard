// Service: PagerDuty Notification Service (Events API v2)
import type {
  INotificationService,
  AlertNotification,
  NotificationTarget,
} from '../../application/interfaces/services/INotificationService.js';

const ENDPOINT = 'https://events.pagerduty.com/v2/enqueue';

export class PagerDutyNotificationService implements INotificationService {
  private routingKey: string;

  constructor(routingKey?: string) {
    this.routingKey = routingKey ?? process.env.PAGERDUTY_ROUTING_KEY ?? '';
  }

  async sendAlert(notification: AlertNotification): Promise<void> {
    await this.trigger(
      this.severity(notification.type),
      notification.message,
      notification.targetUrl,
      notification.metadata,
    );
  }

  async sendRecoveryAlert(target: NotificationTarget): Promise<void> {
    // Resolve the incident keyed to this target.
    await this.resolve(target.url);
  }

  async sendHighLatencyAlert(target: NotificationTarget, currentLatency: number): Promise<void> {
    await this.trigger('warning', `High latency: ${currentLatency}ms`, target.url, {
      currentLatency,
    });
  }

  async sendTlsWarning(target: NotificationTarget, daysUntilExpiry: number): Promise<void> {
    await this.trigger('warning', `TLS certificate expires in ${daysUntilExpiry} days`, target.url, {
      daysUntilExpiry,
    });
  }

  private dedupKey(source: string): string {
    return `pingguard-${source}`;
  }

  private severity(type: string): 'critical' | 'warning' {
    return type === 'DOWN' ? 'critical' : 'warning';
  }

  private async trigger(
    severity: 'critical' | 'warning',
    summary: string,
    source: string,
    custom?: Record<string, unknown>,
  ): Promise<void> {
    await this.send({
      routing_key: this.routingKey,
      event_action: 'trigger',
      dedup_key: this.dedupKey(source),
      payload: { summary, source, severity, custom_details: custom },
    });
  }

  private async resolve(source: string): Promise<void> {
    await this.send({
      routing_key: this.routingKey,
      event_action: 'resolve',
      dedup_key: this.dedupKey(source),
    });
  }

  private async send(body: object): Promise<void> {
    if (!this.routingKey) {
      console.log('[PagerDuty] Routing key not configured, skipping alert');
      return;
    }
    try {
      const response = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) {
        console.error('[PagerDuty] Failed to send event:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('[PagerDuty] Error sending event:', error);
    }
  }
}
