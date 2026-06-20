export type HttpMethod = 'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
export type AlertType = 'DOWN' | 'RECOVERED' | 'HIGH_LATENCY' | 'TLS_EXPIRING';
export type TargetStatus = 'UP' | 'DOWN' | 'PENDING';
export type AlertStatus = 'PENDING' | 'ACKNOWLEDGED' | 'RESOLVED';
export type Region = 'US_EAST' | 'US_WEST' | 'EU_WEST' | 'EU_CENTRAL' | 'ASIA_EAST' | 'ASIA_SOUTH' | 'AUSTRALIA';
export type NotificationChannel = 'DISCORD' | 'EMAIL' | 'SLACK' | 'PAGERDUTY';
export interface Target {
    id: string;
    userId: string;
    name: string;
    url: string;
    method: HttpMethod;
    headers: Record<string, string>;
    maxLatency: number;
    maxCertExpiryDays: number;
    enabled: boolean;
    status: TargetStatus;
    consecutiveFailures: number;
    regions: Region[];
    createdAt: Date;
    updatedAt: Date;
}
export interface HealthCheck {
    id: string;
    targetId: string;
    statusCode: number | null;
    latencyMs: number | null;
    healthy: boolean;
    error: string | null;
    checkedAt: Date;
}
export interface Alert {
    id: string;
    targetId: string;
    userId: string;
    type: AlertType;
    message: string;
    metadata: Record<string, unknown>;
    status: AlertStatus;
    sentAt: Date;
    acknowledgedAt: Date | null;
    acknowledgedBy: string | null;
}
export interface Incident {
    id: string;
    targetId: string;
    startedAt: Date;
    endedAt: Date | null;
    durationSeconds: number | null;
    createdAt: Date;
}
export interface User {
    id: string;
    email: string;
    name: string;
    role: 'ADMIN' | 'USER';
    createdAt: Date;
    updatedAt: Date;
}
export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: {
        code: string;
        message: string;
        details?: unknown;
    };
}
export interface TargetMetrics {
    targetId: string;
    uptimePercentage: number;
    avgLatencyMs: number;
    minLatencyMs: number;
    maxLatencyMs: number;
    totalChecks: number;
    successfulChecks: number;
    failedChecks: number;
    lastCheckAt: Date | null;
}
export interface TimeSeriesDataPoint {
    timestamp: Date;
    value: number;
}
export interface UptimeStats {
    targetId: string;
    period: '24h' | '7d' | '30d' | 'custom';
    uptimePercentage: number;
    totalIncidents: number;
    avgResolutionTimeSeconds: number;
    dataPoints: TimeSeriesDataPoint[];
}
//# sourceMappingURL=index.d.ts.map