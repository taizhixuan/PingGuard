// Repository: Prisma Incident Repository
import { prisma } from '../database/prisma.js';
import type { IIncidentRepository } from '../../application/interfaces/repositories/IIncidentRepository.js';
import { Incident } from '../../domain/entities/Incident.js';

export class PrismaIncidentRepository implements IIncidentRepository {
  async findById(id: string): Promise<Incident | null> {
    const incident = await prisma.incident.findUnique({ where: { id } });
    if (!incident) return null;
    return this.mapToEntity(incident);
  }

  async findByTargetId(targetId: string, limit = 50): Promise<Incident[]> {
    const incidents = await prisma.incident.findMany({
      where: { targetId },
      orderBy: { startedAt: 'desc' },
      take: limit,
    });
    return incidents.map(this.mapToEntity);
  }

  async findByTargetIdInRange(targetId: string, startDate: Date, endDate: Date): Promise<Incident[]> {
    const incidents = await prisma.incident.findMany({
      where: {
        targetId,
        startedAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { startedAt: 'asc' },
    });
    return incidents.map(this.mapToEntity);
  }

  async findActive(targetId: string): Promise<Incident | null> {
    const incident = await prisma.incident.findFirst({
      where: {
        targetId,
        endedAt: null,
      },
      orderBy: { startedAt: 'desc' },
    });
    if (!incident) return null;
    return this.mapToEntity(incident);
  }

  async save(incident: Incident): Promise<Incident> {
    const data = incident.toJSON();
    const created = await prisma.incident.create({
      data: {
        id: data.id,
        targetId: data.targetId,
        startedAt: data.startedAt,
        endedAt: data.endedAt,
        durationSeconds: data.durationSeconds,
      },
    });
    return this.mapToEntity(created);
  }

  async end(incident: Incident, endedAt: Date): Promise<Incident> {
    incident.end(endedAt);
    const data = incident.toJSON();
    const updated = await prisma.incident.update({
      where: { id: data.id },
      data: {
        endedAt: data.endedAt,
        durationSeconds: data.durationSeconds,
      },
    });
    return this.mapToEntity(updated);
  }

  private mapToEntity(data: {
    id: string;
    targetId: string;
    startedAt: Date;
    endedAt: Date | null;
    durationSeconds: number | null;
  }): Incident {
    return new Incident({
      id: data.id,
      targetId: data.targetId,
      startedAt: data.startedAt,
      endedAt: data.endedAt,
      durationSeconds: data.durationSeconds,
    });
  }
}
