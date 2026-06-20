// Repository: Prisma Alert Repository
import { prisma } from '../database/prisma.js';
import type { IAlertRepository } from '../../application/interfaces/repositories/IAlertRepository.js';
import { Alert } from '../../domain/entities/Alert.js';

export class PrismaAlertRepository implements IAlertRepository {
  async findById(id: string): Promise<Alert | null> {
    const alert = await prisma.alert.findUnique({ where: { id } });
    if (!alert) return null;
    return this.mapToEntity(alert);
  }

  async findByTargetId(targetId: string, limit?: number): Promise<Alert[]> {
    const alerts = await prisma.alert.findMany({
      where: { targetId },
      orderBy: { sentAt: 'desc' },
      take: limit,
    });
    return alerts.map(this.mapToEntity);
  }

  async findByUserId(userId: string, status?: 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED'): Promise<Alert[]> {
    const where = status ? { userId, status } : { userId };
    const alerts = await prisma.alert.findMany({
      where,
      orderBy: { sentAt: 'desc' },
    });
    return alerts.map(this.mapToEntity);
  }

  async findPending(): Promise<Alert[]> {
    const alerts = await prisma.alert.findMany({
      where: { status: 'PENDING' },
      orderBy: { sentAt: 'desc' },
    });
    return alerts.map(this.mapToEntity);
  }

  async save(alert: Alert): Promise<Alert> {
    const data = alert.toJSON();
    const created = await prisma.alert.create({
      data: {
        id: data.id,
        targetId: data.targetId,
        userId: data.userId,
        type: data.type,
        message: data.message,
        metadata: (data.metadata ?? null) as any,
        status: data.status,
        sentAt: data.sentAt,
        acknowledgedAt: data.acknowledgedAt,
        acknowledgedBy: data.acknowledgedBy,
      },
    });
    return this.mapToEntity(created);
  }

  async update(alert: Alert): Promise<Alert> {
    const data = alert.toJSON();
    const updated = await prisma.alert.update({
      where: { id: data.id },
      data: {
        status: data.status,
        acknowledgedAt: data.acknowledgedAt,
        acknowledgedBy: data.acknowledgedBy,
      },
    });
    return this.mapToEntity(updated);
  }

  private mapToEntity(data: {
    id: string;
    targetId: string;
    userId: string;
    type: 'DOWN' | 'RECOVERED' | 'HIGH_LATENCY' | 'TLS_EXPIRING';
    message: string;
    metadata: unknown;
    status: 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED';
    sentAt: Date;
    acknowledgedAt: Date | null;
    acknowledgedBy: string | null;
  }): Alert {
    return new Alert({
      id: data.id,
      targetId: data.targetId,
      userId: data.userId,
      type: data.type,
      message: data.message,
      metadata: typeof data.metadata === 'object' && data.metadata !== null ? data.metadata as Record<string, unknown> : null,
      status: data.status,
      sentAt: data.sentAt,
      acknowledgedAt: data.acknowledgedAt,
      acknowledgedBy: data.acknowledgedBy,
    });
  }
}
