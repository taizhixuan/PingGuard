// Tests: Incident Entity
import { describe, it, expect, beforeEach } from 'vitest';
import { Incident } from '../../domain/entities/Incident.js';

describe('Incident Entity', () => {
  it('should create an incident', () => {
    const incident = Incident.create('target-123');

    expect(incident.id).toBeDefined();
    expect(incident.targetId).toBe('target-123');
    expect(incident.endedAt).toBeNull();
    expect(incident.durationSeconds).toBeNull();
  });

  it('should end an incident and calculate duration', () => {
    const incident = Incident.create('target-123');
    const startTime = incident.startedAt;
    const endTime = new Date(startTime.getTime() + 60000); // 60 seconds later

    incident.end(endTime);

    expect(incident.endedAt).toEqual(endTime);
    expect(incident.durationSeconds).toBe(60);
  });

  it('should not allow ending an already ended incident', () => {
    const incident = Incident.create('target-123');
    const endTime = new Date();

    incident.end(endTime);

    expect(() => incident.end(new Date())).toThrow('Incident already ended');
  });

  it('should serialize to JSON correctly', () => {
    const incident = Incident.create('target-123');
    const json = incident.toJSON();

    expect(json).toEqual({
      id: incident.id,
      targetId: 'target-123',
      startedAt: incident.startedAt,
      endedAt: null,
      durationSeconds: null,
    });
  });

  it('should handle long-running incidents', () => {
    const incident = Incident.create('target-123');
    const startTime = incident.startedAt;
    const endTime = new Date(startTime.getTime() + 3600000); // 1 hour later

    incident.end(endTime);

    expect(incident.durationSeconds).toBe(3600);
  });
});
