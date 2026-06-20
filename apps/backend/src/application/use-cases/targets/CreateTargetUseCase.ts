// Use Case: Create Target
import type { ITargetRepository } from '../../interfaces/repositories/ITargetRepository.js';
import { Target } from '../../../domain/entities/index.js';
import type { CreateTargetInput } from '@pingguard/shared';

export interface CreateTargetResult {
  success: boolean;
  target?: Target;
  error?: string;
}

export class CreateTargetUseCase {
  constructor(private readonly targetRepository: ITargetRepository) {}

  async execute(input: CreateTargetInput & { userId: string }): Promise<CreateTargetResult> {
    try {
      const { userId, ...rest } = input;
      const target = Target.create({
        userId,
        name: rest.name,
        url: rest.url,
        method: rest.method,
        headers: rest.headers ?? null,
        maxLatency: rest.maxLatency,
        maxCertExpiryDays: rest.maxCertExpiryDays,
        enabled: rest.enabled,
        regions: rest.regions ?? [],
        checkIntervalSeconds: rest.checkIntervalSeconds ?? null,
        expectedStatusMin: rest.expectedStatusMin ?? null,
        expectedStatusMax: rest.expectedStatusMax ?? null,
        bodyKeyword: rest.bodyKeyword ?? null,
      });

      const saved = await this.targetRepository.save(target);

      return {
        success: true,
        target: saved,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create target',
      };
    }
  }
}
