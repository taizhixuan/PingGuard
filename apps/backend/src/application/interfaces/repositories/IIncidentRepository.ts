// Repository Interface: Incident Repository
import type { Incident } from '../../../domain/entities/Incident.js';

export interface IIncidentRepository {
  findById(id: string): Promise<Incident | null>;
  findByTargetId(targetId: string, limit?: number): Promise<Incident[]>;
  findByTargetIdInRange(targetId: string, startDate: Date, endDate: Date): Promise<Incident[]>;
  findActive(targetId: string): Promise<Incident | null>;
  save(incident: Incident): Promise<Incident>;
  end(incident: Incident, endedAt: Date): Promise<Incident>;
}
