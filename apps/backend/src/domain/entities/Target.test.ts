// Tests: Target Entity
import { describe, it, expect, beforeEach } from 'vitest';
import { Target } from '../../domain/entities/Target.js';

describe('Target Entity', () => {
  it('should create a target with PENDING status', () => {
    const target = Target.create({
      name: 'My API',
      url: 'https://api.example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST'],
    });

    expect(target.id).toBeDefined();
    expect(target.status).toBe('PENDING');
    expect(target.consecutiveFailures).toBe(0);
    expect(target.name).toBe('My API');
    expect(target.url).toBe('https://api.example.com');
    expect(target.enabled).toBe(true);
  });

  it('should mark target as UP', () => {
    const target = Target.create({
      name: 'My API',
      url: 'https://api.example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST'],
    });

    target.markUp();

    expect(target.status).toBe('UP');
    expect(target.consecutiveFailures).toBe(0);
  });

  it('should mark target as DOWN', () => {
    const target = Target.create({
      name: 'My API',
      url: 'https://api.example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST'],
    });

    target.markDown();

    expect(target.status).toBe('DOWN');
  });

  it('should increment consecutive failures', () => {
    const target = Target.create({
      name: 'My API',
      url: 'https://api.example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST'],
    });

    expect(target.consecutiveFailures).toBe(0);
    
    target.incrementFailures();
    expect(target.consecutiveFailures).toBe(1);
    
    target.incrementFailures();
    expect(target.consecutiveFailures).toBe(2);
  });

  it('should update name', () => {
    const target = Target.create({
      name: 'Original Name',
      url: 'https://api.example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST'],
    });

    target.updateName('New Name');

    expect(target.name).toBe('New Name');
  });

  it('should update URL', () => {
    const target = Target.create({
      name: 'My API',
      url: 'https://old.example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST'],
    });

    target.updateUrl('https://new.example.com');

    expect(target.url).toBe('https://new.example.com');
  });

  it('should update configuration', () => {
    const target = Target.create({
      name: 'My API',
      url: 'https://api.example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST'],
    });

    target.updateConfig({
      maxLatency: 2000,
      enabled: false,
    });

    expect(target.maxLatency).toBe(2000);
    expect(target.enabled).toBe(false);
  });

  it('should serialize to JSON correctly', () => {
    const target = Target.create({
      name: 'My API',
      url: 'https://api.example.com',
      method: 'POST',
      headers: { Authorization: 'Bearer token' },
      maxLatency: 500,
      maxCertExpiryDays: 60,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST', 'EU_WEST'],
    });

    const json = target.toJSON();

    expect(json.id).toBeDefined();
    expect(json.userId).toBe('user-123');
    expect(json.name).toBe('My API');
    expect(json.url).toBe('https://api.example.com');
    expect(json.method).toBe('POST');
    expect(json.headers).toEqual({ Authorization: 'Bearer token' });
    expect(json.maxLatency).toBe(500);
    expect(json.maxCertExpiryDays).toBe(60);
    expect(json.enabled).toBe(true);
    expect(json.status).toBe('PENDING');
    expect(json.consecutiveFailures).toBe(0);
    expect(json.createdAt).toBeInstanceOf(Date);
    expect(json.updatedAt).toBeInstanceOf(Date);
  });

  it('should support multiple HTTP methods', () => {
    const methods = ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'PATCH'] as const;

    methods.forEach(method => {
      const target = Target.create({
        name: 'Test',
        url: 'https://example.com',
        method,
        headers: null,
        maxLatency: 1000,
        maxCertExpiryDays: 30,
        enabled: true,
        userId: 'user-123',
        regions: ['US_EAST'],
      });

      expect(target.method).toBe(method);
    });
  });

  it('should have a valid UUID', () => {
    const target = Target.create({
      name: 'My API',
      url: 'https://api.example.com',
      method: 'GET',
      headers: null,
      maxLatency: 1000,
      maxCertExpiryDays: 30,
      enabled: true,
      userId: 'user-123',
      regions: ['US_EAST'],
    });

    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    expect(target.id).toMatch(uuidRegex);
  });
});
