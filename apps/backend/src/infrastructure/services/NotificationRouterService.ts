// Service: Notification Router
// Implements INotificationService but, instead of sending to one fixed channel,
// it looks up the target owner's enabled NotificationPreferences and fans the
// alert out to each configured channel (Discord/Slack/Email/PagerDuty) using
// that user's per-channel config. Falls back to the global Discord webhook when
// the user hasn't configured any channels.
import type {
  INotificationService,
  AlertNotification,
  NotificationTarget,
} from '../../application/interfaces/services/INotificationService.js';
import { prisma } from '../database/prisma.js';
import { config } from '../../config.js';
import { DiscordNotificationService } from './DiscordNotificationService.js';
import { SlackNotificationService } from './SlackNotificationService.js';
import { EmailNotificationService } from './EmailNotificationService.js';
import { PagerDutyNotificationService } from './PagerDutyNotificationService.js';

interface ChannelConfig {
  webhookUrl?: string;
  email?: string;
  routingKey?: string;
}

export class NotificationRouterService implements INotificationService {
  async sendAlert(notification: AlertNotification): Promise<void> {
    const services = await this.resolve(notification.userId);
    await Promise.all(services.map((s) => s.sendAlert(notification)));
  }

  async sendRecoveryAlert(target: NotificationTarget, downtimeDuration?: number): Promise<void> {
    const services = await this.resolve(target.userId);
    await Promise.all(services.map((s) => s.sendRecoveryAlert(target, downtimeDuration)));
  }

  async sendHighLatencyAlert(target: NotificationTarget, currentLatency: number): Promise<void> {
    const services = await this.resolve(target.userId);
    await Promise.all(services.map((s) => s.sendHighLatencyAlert(target, currentLatency)));
  }

  async sendTlsWarning(target: NotificationTarget, daysUntilExpiry: number): Promise<void> {
    const services = await this.resolve(target.userId);
    await Promise.all(services.map((s) => s.sendTlsWarning(target, daysUntilExpiry)));
  }

  /** Send a one-off test notification to a single channel using the user's config. */
  async sendTest(userId: string, channel: string): Promise<boolean> {
    const service = await this.buildForUserChannel(userId, channel);
    if (!service) return false;
    await service.sendAlert({
      type: 'TEST',
      userId,
      targetName: 'PingGuard test',
      targetUrl: 'https://pingguard.app',
      message: `This is a test ${channel} notification from PingGuard. If you can read this, the channel is configured correctly.`,
    });
    return true;
  }

  /** Build the list of channel services for a user from their preferences. */
  private async resolve(userId?: string): Promise<INotificationService[]> {
    const services: INotificationService[] = [];

    if (userId) {
      const prefs = await prisma.notificationPreference.findMany({
        where: { userId, enabled: true },
      });

      for (const pref of prefs) {
        const service = await this.buildService(
          userId,
          pref.channel,
          (pref.config ?? {}) as ChannelConfig,
        );
        if (service) services.push(service);
      }
    }

    // Fallback: if the user configured no channels, use the global Discord webhook.
    if (services.length === 0 && config.discordWebhookUrl) {
      services.push(new DiscordNotificationService(config.discordWebhookUrl));
    }

    return services;
  }

  /** Build a single channel service from a user's stored preference (for tests). */
  private async buildForUserChannel(
    userId: string,
    channel: string,
  ): Promise<INotificationService | null> {
    const pref = await prisma.notificationPreference.findFirst({
      where: { userId, channel },
    });
    return this.buildService(userId, channel, (pref?.config ?? {}) as ChannelConfig);
  }

  private async buildService(
    userId: string,
    channel: string,
    cfg: ChannelConfig,
  ): Promise<INotificationService | null> {
    switch (channel) {
      case 'DISCORD': {
        const url = cfg.webhookUrl || config.discordWebhookUrl;
        return url ? new DiscordNotificationService(url) : null;
      }
      case 'SLACK': {
        const url = cfg.webhookUrl || process.env.SLACK_WEBHOOK_URL || '';
        return url ? new SlackNotificationService(url) : null;
      }
      case 'EMAIL': {
        let to = cfg.email;
        if (!to) {
          const user = await prisma.user.findUnique({ where: { id: userId } });
          to = user?.email ?? undefined;
        }
        return to ? new EmailNotificationService(undefined, to) : null;
      }
      case 'PAGERDUTY': {
        return cfg.routingKey ? new PagerDutyNotificationService(cfg.routingKey) : null;
      }
      default:
        return null;
    }
  }
}
