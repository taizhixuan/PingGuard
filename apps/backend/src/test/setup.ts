// Test Setup - Global mocks and utilities
import { vi } from 'vitest';

// Mock environment variables
process.env.JWT_SECRET = 'test-jwt-secret-key';
process.env.NODE_ENV = 'test';

// Mock console methods to reduce noise in tests
const originalConsole = { ...console };

beforeAll(() => {
  // Suppress console output during tests unless explicitly needed
  console.log = vi.fn();
  console.info = vi.fn();
  console.warn = vi.fn();
});

afterAll(() => {
  // Restore console
  Object.assign(console, originalConsole);
});

// Global test utilities
export const mockDate = (date: Date) => {
  vi.useFakeTimers();
  vi.setSystemTime(date);
  return () => {
    vi.useRealTimers();
  };
};

export const createMockTarget = (overrides = {}) => ({
  id: 'target-123',
  userId: 'user-123',
  name: 'Test Target',
  url: 'https://example.com',
  method: 'GET' as const,
  headers: null,
  maxLatency: 1000,
  maxCertExpiryDays: 30,
  enabled: true,
  status: 'PENDING' as const,
  consecutiveFailures: 0,
  regions: ['US_EAST'],
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const createMockUser = (overrides = {}) => ({
  id: 'user-123',
  email: 'test@example.com',
  name: 'Test User',
  passwordHash: 'hashed-password',
  role: 'USER' as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
});

export const createMockAlert = (overrides = {}) => ({
  id: 'alert-123',
  targetId: 'target-123',
  userId: 'user-123',
  type: 'DOWN' as const,
  message: 'Service is down',
  metadata: null,
  status: 'PENDING' as const,
  sentAt: new Date(),
  acknowledgedAt: null,
  acknowledgedBy: null,
  ...overrides,
});
