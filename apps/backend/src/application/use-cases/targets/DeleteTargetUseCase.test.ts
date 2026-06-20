// Unit Tests for DeleteTargetUseCase
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DeleteTargetUseCase } from './DeleteTargetUseCase.js';
import type { ITargetRepository } from '../../interfaces/repositories/ITargetRepository.js';
import { Target } from '../../../domain/entities/index.js';

describe('DeleteTargetUseCase', () => {
  let mockRepository: ITargetRepository;
  let useCase: DeleteTargetUseCase;

  const mockTarget = new Target({
    id: 'target-1',
    userId: 'user-1',
    name: 'Test API',
    url: 'https://api.example.com',
    method: 'GET',
    headers: null,
    maxLatency: 1000,
    maxCertExpiryDays: 30,
    certExpiresAt: null,
    checkIntervalSeconds: null,
    expectedStatusMin: null,
    expectedStatusMax: null,
    bodyKeyword: null,
    lastCheckedAt: null,
    enabled: true,
    status: 'UP',
    consecutiveFailures: 0,
    regions: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  beforeEach(() => {
    mockRepository = {
      findById: vi.fn().mockResolvedValue(mockTarget),
      findByUserId: vi.fn(),
      findAll: vi.fn(),
      findEnabled: vi.fn(),
      save: vi.fn(),
      update: vi.fn(),
      delete: vi.fn().mockResolvedValue(undefined),
    };
    useCase = new DeleteTargetUseCase(mockRepository);
  });

  it('should delete a target successfully', async () => {
    const result = await useCase.execute('target-1', 'user-1');

    expect(result.success).toBe(true);
    expect(mockRepository.delete).toHaveBeenCalledWith('target-1');
  });

  it('should return error when target not found', async () => {
    mockRepository.findById = vi.fn().mockResolvedValue(null);

    const result = await useCase.execute('nonexistent', 'user-1');

    expect(result.success).toBe(false);
    expect(result.error).toBe('Target not found');
    expect(mockRepository.delete).not.toHaveBeenCalled();
  });

  it('should return error when user is not the owner', async () => {
    const result = await useCase.execute('target-1', 'other-user');

    expect(result.success).toBe(false);
    expect(result.error).toBe('Unauthorized');
    expect(mockRepository.delete).not.toHaveBeenCalled();
  });

  it('should return error when repository throws', async () => {
    mockRepository.delete = vi.fn().mockRejectedValue(new Error('Database error'));

    const result = await useCase.execute('target-1', 'user-1');

    expect(result.success).toBe(false);
    expect(result.error).toBe('Database error');
  });
});
