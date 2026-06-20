// Repository Interface: Target Repository
import type { Target } from '../../../domain/entities/index.js';

export interface ITargetRepository {
  findById(id: string): Promise<Target | null>;
  findByUserId(userId: string): Promise<Target[]>;
  findAll(): Promise<Target[]>;
  findEnabled(): Promise<Target[]>;
  save(target: Target): Promise<Target>;
  update(target: Target): Promise<Target>;
  delete(id: string): Promise<void>;
}
