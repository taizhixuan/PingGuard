// Repository: Prisma Target Repository
import { prisma } from '../database/prisma.js';
import type { ITargetRepository } from '../../application/interfaces/repositories/ITargetRepository.js';
import { Target } from '../../domain/entities/Target.js';

export class PrismaTargetRepository implements ITargetRepository {
  async findById(id: string): Promise<Target | null> {
    const target = await prisma.target.findUnique({ where: { id } });
    if (!target) return null;
    return this.mapToEntity(target);
  }

  async findByUserId(userId: string): Promise<Target[]> {
    const targets = await prisma.target.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return targets.map(this.mapToEntity);
  }

  async findAll(): Promise<Target[]> {
    const targets = await prisma.target.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return targets.map(this.mapToEntity);
  }

  async findEnabled(): Promise<Target[]> {
    const targets = await prisma.target.findMany({
      where: { enabled: true },
    });
    return targets.map(this.mapToEntity);
  }

  async save(target: Target): Promise<Target> {
    const data = target.toJSON();
    const created = await prisma.target.create({
      data: {
        id: data.id,
        userId: data.userId,
        name: data.name,
        url: data.url,
        method: data.method,
        headers: (data.headers ?? null) as any,
        maxLatency: data.maxLatency,
        maxCertExpiryDays: data.maxCertExpiryDays,
        checkIntervalSeconds: data.checkIntervalSeconds,
        expectedStatusMin: data.expectedStatusMin,
        expectedStatusMax: data.expectedStatusMax,
        bodyKeyword: data.bodyKeyword,
        enabled: data.enabled,
        status: data.status,
        consecutiveFailures: data.consecutiveFailures,
        regions: data.regions,
      },
    });
    return this.mapToEntity(created);
  }

  async update(target: Target): Promise<Target> {
    const data = target.toJSON();
    const updated = await prisma.target.update({
      where: { id: data.id },
      data: {
        name: data.name,
        url: data.url,
        method: data.method,
        headers: (data.headers ?? null) as any,
        maxLatency: data.maxLatency,
        maxCertExpiryDays: data.maxCertExpiryDays,
        certExpiresAt: data.certExpiresAt,
        checkIntervalSeconds: data.checkIntervalSeconds,
        expectedStatusMin: data.expectedStatusMin,
        expectedStatusMax: data.expectedStatusMax,
        bodyKeyword: data.bodyKeyword,
        lastCheckedAt: data.lastCheckedAt,
        enabled: data.enabled,
        status: data.status,
        consecutiveFailures: data.consecutiveFailures,
        regions: data.regions,
      },
    });
    return this.mapToEntity(updated);
  }

  async delete(id: string): Promise<void> {
    await prisma.target.delete({ where: { id } });
  }

  private mapToEntity(data: {
    id: string;
    userId: string;
    name: string;
    url: string;
    method: string;
    headers: unknown;
    maxLatency: number;
    maxCertExpiryDays: number;
    certExpiresAt: Date | null;
    checkIntervalSeconds: number | null;
    expectedStatusMin: number | null;
    expectedStatusMax: number | null;
    bodyKeyword: string | null;
    lastCheckedAt: Date | null;
    enabled: boolean;
    status: string;
    consecutiveFailures: number;
    regions: string[];
    createdAt: Date;
    updatedAt: Date;
  }): Target {
    return new Target({
      id: data.id,
      userId: data.userId,
      name: data.name,
      url: data.url,
      method: data.method as 'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
      headers: (data.headers as Record<string, string>) ?? null,
      maxLatency: data.maxLatency,
      maxCertExpiryDays: data.maxCertExpiryDays,
      certExpiresAt: data.certExpiresAt,
      checkIntervalSeconds: data.checkIntervalSeconds,
      expectedStatusMin: data.expectedStatusMin,
      expectedStatusMax: data.expectedStatusMax,
      bodyKeyword: data.bodyKeyword,
      lastCheckedAt: data.lastCheckedAt,
      enabled: data.enabled,
      status: data.status as 'UP' | 'DOWN' | 'PENDING',
      consecutiveFailures: data.consecutiveFailures,
      regions: data.regions,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  }
}
