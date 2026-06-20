// API Client for backend communication
import axios from 'axios';
import type { ApiResponse } from '@pingguard/shared';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const apiClient = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('pingguard_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('pingguard_token');
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: async (data: { email: string; name: string; password: string }) => {
    const response = await apiClient.post<ApiResponse<{ user: { id: string; email: string; name: string }; token: string }>>('/auth/register', data);
    return response.data;
  },

  login: async (data: { email: string; password: string }) => {
    const response = await apiClient.post<ApiResponse<{ user: { id: string; email: string; name: string; role: string }; token: string }>>('/auth/login', data);
    return response.data;
  },
};

// Targets API
export interface Target {
  id: string;
  userId: string;
  name: string;
  url: string;
  method: string;
  headers: Record<string, string> | null;
  maxLatency: number;
  maxCertExpiryDays: number;
  certExpiresAt: string | null;
  checkIntervalSeconds: number | null;
  expectedStatusMin: number | null;
  expectedStatusMax: number | null;
  bodyKeyword: string | null;
  lastCheckedAt: string | null;
  enabled: boolean;
  status: 'UP' | 'DOWN' | 'PENDING';
  consecutiveFailures: number;
  regions: string[];
  createdAt: string;
  updatedAt: string;
}

export const targetsApi = {
  list: async () => {
    const response = await apiClient.get<ApiResponse<Target[]>>('/targets');
    return response.data;
  },

  get: async (id: string) => {
    const response = await apiClient.get<ApiResponse<Target>>(`/targets/${id}`);
    return response.data;
  },

  create: async (data: {
    name: string;
    url: string;
    method?: string;
    headers?: Record<string, string>;
    maxLatency?: number;
    maxCertExpiryDays?: number;
    checkIntervalSeconds?: number;
    expectedStatusMin?: number;
    expectedStatusMax?: number;
    bodyKeyword?: string;
  }) => {
    const response = await apiClient.post<ApiResponse<Target>>('/targets', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Target>) => {
    const response = await apiClient.put<ApiResponse<Target>>(`/targets/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await apiClient.delete(`/targets/${id}`);
  },

  triggerCheck: async (id: string) => {
    const response = await apiClient.post<ApiResponse<{ targetId: string }>>(`/targets/${id}/check`);
    return response.data;
  },
};

// Alerts API
export interface Alert {
  id: string;
  targetId: string;
  userId: string;
  type: 'DOWN' | 'RECOVERED' | 'HIGH_LATENCY' | 'TLS_EXPIRING';
  message: string;
  metadata: Record<string, unknown>;
  status: 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED';
  sentAt: string;
  acknowledgedAt: string | null;
  acknowledgedBy: string | null;
}

export const alertsApi = {
  list: async (status?: string) => {
    const params = status ? { status } : {};
    const response = await apiClient.get<ApiResponse<Alert[]>>('/alerts', { params });
    return response.data;
  },

  acknowledge: async (id: string) => {
    const response = await apiClient.put<ApiResponse<Alert>>(`/alerts/${id}/acknowledge`);
    return response.data;
  },

  pending: async () => {
    const response = await apiClient.get<ApiResponse<Alert[]>>('/alerts/pending');
    return response.data;
  },
};

// Metrics API
export interface TargetMetrics {
  targetId: string;
  name: string;
  url: string;
  status: string;
  uptimePercentage: number;
  avgLatencyMs: number | null;
  lastCheckAt: string | null;
}

export const metricsApi = {
  get: async () => {
    const response = await apiClient.get<ApiResponse<TargetMetrics[]>>('/metrics/json');
    return response.data;
  },
};

// Stats API
export interface UptimeStats {
  targetId: string;
  targetName: string;
  period: { start: string; end: string };
  uptime: {
    uptimePercentage: number;
    totalChecks: number;
    successfulChecks: number;
    failedChecks: number;
    avgLatencyMs: number;
    minLatencyMs: number;
    maxLatencyMs: number;
    totalIncidents: number;
    avgResolutionTimeSeconds: number;
    lastCheckAt: string | null;
  };
  incidents: Array<{
    id: string;
    startedAt: string;
    endedAt: string | null;
    durationSeconds: number | null;
  }>;
  timeSeries: Array<{
    timestamp: string;
    uptime: number;
    latency: number | null;
  }>;
  slaBreaches: Array<{
    threshold: number;
    actual: number;
    breached: boolean;
  }>;
}

export const statsApi = {
  getTargetStats: async (targetId: string, period: '24h' | '7d' | '30d' = '24h') => {
    const response = await apiClient.get<ApiResponse<UptimeStats>>(`/stats/targets/${targetId}`, {
      params: { period },
    });
    return response.data;
  },

  getOverview: async () => {
    const response = await apiClient.get<ApiResponse<{
      summary: {
        totalTargets: number;
        healthyTargets: number;
        avgUptime: number;
      };
      targets: Array<{
        targetId: string;
        name: string;
        url: string;
        status: string;
        uptime: number;
        avgLatency: number;
        checks: number;
        failures: number;
        lastCheck: string | null;
      }>;
    }>>('/stats/overview');
    return response.data;
  },
};

// Notifications API
export interface NotificationPreference {
  id: string;
  channel: 'DISCORD' | 'EMAIL' | 'SLACK' | 'PAGERDUTY';
  enabled: boolean;
  config: Record<string, unknown> | null;
}

export const notificationsApi = {
  getAll: async () => {
    const response = await apiClient.get<ApiResponse<NotificationPreference[]>>('/notifications');
    return response.data;
  },

  update: async (data: { channel: string; enabled?: boolean; config?: Record<string, string> }) => {
    const response = await apiClient.put<ApiResponse<NotificationPreference>>('/notifications', data);
    return response.data;
  },

  test: async (channel: string) => {
    const response = await apiClient.post<ApiResponse<null>>('/notifications/test', { channel });
    return response.data;
  },

  delete: async (channel: string) => {
    await apiClient.delete(`/notifications/${channel}`);
  },
};

// Public Status Page API (no auth required)
export interface PublicStatusService {
  name: string;
  status: string;
  lastCheckedAt: string | null;
}

export interface PublicStatus {
  title: string;
  generatedAt: string;
  services: PublicStatusService[];
}

export const publicApi = {
  getStatus: async (userId: string) => {
    const response = await apiClient.get<ApiResponse<PublicStatus>>(
      `/public/status/${userId}`,
    );
    return response.data;
  },
};

export default apiClient;
