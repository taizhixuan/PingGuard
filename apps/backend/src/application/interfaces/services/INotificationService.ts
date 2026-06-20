// Service Interface: Notification Service
export interface AlertNotification {
  type: string;
  targetName: string;
  targetUrl: string;
  message: string;
  metadata?: Record<string, unknown>;
  /** Owner of the target — used to route to that user's notification channels. */
  userId?: string;
}

/** Minimal target shape for notifications; userId enables per-user routing. */
export interface NotificationTarget {
  name: string;
  url: string;
  userId?: string;
}

export interface INotificationService {
  sendAlert(notification: AlertNotification): Promise<void>;
  sendRecoveryAlert(target: NotificationTarget, downtimeDuration?: number): Promise<void>;
  sendHighLatencyAlert(target: NotificationTarget, currentLatency: number): Promise<void>;
  sendTlsWarning(target: NotificationTarget, daysUntilExpiry: number): Promise<void>;
}
