// Repository Interface: Alert Repository
import type { Alert } from '../../../domain/entities/index.js';

export interface IAlertRepository {
  findById(id: string): Promise<Alert | null>;
  findByTargetId(targetId: string, limit?: number): Promise<Alert[]>;
  findByUserId(userId: string, status?: 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED'): Promise<Alert[]>;
  findPending(): Promise<Alert[]>;
  save(alert: Alert): Promise<Alert>;
  update(alert: Alert): Promise<Alert>;
}
