// Service: Multi-Region Health Check Service
export type Region = 'US_EAST' | 'US_WEST' | 'EU_WEST' | 'EU_CENTRAL' | 'ASIA_EAST' | 'ASIA_SOUTH' | 'AUSTRALIA';

export interface RegionCheckResult {
  region: Region;
  statusCode: number | null;
  latencyMs: number | null;
  healthy: boolean;
  error: string | null;
  timestamp: Date;
}

export interface MultiRegionCheckResult {
  targetId: string;
  targetName: string;
  results: RegionCheckResult[];
  overallHealthy: boolean;
  avgLatencyMs: number;
  slowestRegion: Region | null;
  fastestRegion: Region | null;
}

export interface TargetForCheck {
  id: string;
  userId: string;
  name: string;
  url: string;
  method: string;
  headers: Record<string, string> | null;
  maxLatency: number;
  enabled: boolean;
  regions: string[];
}

export class MultiRegionHealthCheckService {
  private readonly requestTimeout: number;

  constructor(options?: { requestTimeout?: number }) {
    this.requestTimeout = options?.requestTimeout ?? 10000;
  }

  async checkTargetFromRegion(target: TargetForCheck, region: Region): Promise<RegionCheckResult> {
    const startTime = performance.now();
    let statusCode: number | null = null;
    let latencyMs: number | null = null;
    let healthy = false;
    let error: string | null = null;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.requestTimeout);

      const response = await fetch(target.url, {
        method: target.method as 'GET' | 'HEAD' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
        headers: target.headers ?? {},
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const endTime = performance.now();
      latencyMs = Math.round(endTime - startTime);
      statusCode = response.status;
      healthy = response.ok;
      error = response.ok ? null : `HTTP ${response.status} ${response.statusText}`;
    } catch (err) {
      const endTime = performance.now();
      latencyMs = Math.round(endTime - startTime);
      healthy = false;
      error = err instanceof Error ? err.message : 'Unknown error';
    }

    return {
      region,
      statusCode,
      latencyMs,
      healthy,
      error,
      timestamp: new Date(),
    };
  }

  async checkTargetFromAllRegions(target: TargetForCheck): Promise<MultiRegionCheckResult> {
    const results: RegionCheckResult[] = [];
    const regionsToCheck = target.regions.length > 0 ? (target.regions as Region[]) : (['US_EAST'] as Region[]);

    for (const region of regionsToCheck) {
      const result = await this.checkTargetFromRegion(target, region);
      results.push(result);
    }

    const successfulResults = results.filter(r => r.healthy);
    const latencies = successfulResults.map(r => r.latencyMs).filter((l): l is number => l !== null);
    const avgLatencyMs = latencies.length > 0
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : 0;

    const sortedByLatency = [...results].sort((a, b) => (b.latencyMs ?? 0) - (a.latencyMs ?? 0));

    return {
      targetId: target.id,
      targetName: target.name,
      results,
      overallHealthy: successfulResults.length === results.length,
      avgLatencyMs,
      fastestRegion: sortedByLatency[sortedByLatency.length - 1]?.region ?? null,
      slowestRegion: sortedByLatency[0]?.region ?? null,
    };
  }

  async checkAllTargetsMultiRegion(targets: TargetForCheck[]): Promise<MultiRegionCheckResult[]> {
    const results: MultiRegionCheckResult[] = [];

    for (const target of targets) {
      if (target.enabled) {
        const result = await this.checkTargetFromAllRegions(target);
        results.push(result);
      }
    }

    return results;
  }
}

// Region utilities
export const REGIONS = [
  { id: 'US_EAST', name: 'US East (N. Virginia)', flag: '🇺🇸' },
  { id: 'US_WEST', name: 'US West (Oregon)', flag: '🇺🇸' },
  { id: 'EU_WEST', name: 'EU West (Ireland)', flag: '🇪🇺' },
  { id: 'EU_CENTRAL', name: 'EU Central (Frankfurt)', flag: '🇩🇪' },
  { id: 'ASIA_EAST', name: 'Asia East (Tokyo)', flag: '🇯🇵' },
  { id: 'ASIA_SOUTH', name: 'Asia South (Singapore)', flag: '🇸🇬' },
  { id: 'AUSTRALIA', name: 'Australia (Sydney)', flag: '🇦🇺' },
] as const;
