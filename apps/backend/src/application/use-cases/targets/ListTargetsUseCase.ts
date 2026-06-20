// Use Case: List Targets
import type { ITargetRepository } from '../../interfaces/repositories/ITargetRepository.js';
import { Target } from '../../../domain/entities/index.js';

export interface ListTargetsResult {
  success: boolean;
  targets?: Target[];
  error?: string;
}

export class ListTargetsUseCase {
  constructor(private readonly targetRepository: ITargetRepository) {}

  async execute(userId: string): Promise<ListTargetsResult> {
    try {
      const targets = await this.targetRepository.findByUserId(userId);
      return { success: true, targets };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to list targets',
      };
    }
  }
}
