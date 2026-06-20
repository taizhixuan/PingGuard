'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Bell,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  Server,
  XCircle,
} from 'lucide-react';
import { targetsApi, alertsApi, statsApi, type Target, type Alert } from '@/lib/api';
import { StatusChart, LatencyByTargetChart } from '@/components/charts';
import { useAuthStore } from '@/store/authStore';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  Skeleton,
  StatCard,
  StatusBadge,
  type Status,
} from '@/components/ui';
import { cn } from '@/lib/utils';

function toStatus(value: string): Status {
  const v = value?.toUpperCase();
  return v === 'UP' ? 'up' : v === 'DOWN' ? 'down' : 'pending';
}

export default function DashboardPage() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const [targets, setTargets] = useState<Target[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [latency, setLatency] = useState<{ name: string; latency: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    setError(false);
    try {
      const [targetsRes, alertsRes, overviewRes] = await Promise.all([
        targetsApi.list(),
        alertsApi.pending(),
        statsApi.getOverview(),
      ]);
      if (targetsRes.success && targetsRes.data) setTargets(targetsRes.data);
      if (alertsRes.success && alertsRes.data) setAlerts(alertsRes.data);
      if (overviewRes.success && overviewRes.data) {
        setLatency(
          overviewRes.data.targets.map((t) => ({
            name: t.name,
            latency: Math.round(t.avgLatency || 0),
          })),
        );
      }
      if (!targetsRes.success) setError(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
    fetchData();
  }, [hydrate, fetchData]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const healthy = targets.filter((t) => t.status === 'UP').length;
  const down = targets.filter((t) => t.status === 'DOWN').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor your services and track uptime performance
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" onClick={handleRefresh} loading={refreshing}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
          <Link href="/dashboard/targets/new" className={buttonVariants()}>
            <Plus className="h-4 w-4" />
            Add target
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="space-y-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-80 w-full" />
            <Skeleton className="h-80 w-full" />
          </div>
        </div>
      ) : error ? (
        <ErrorState
          title="Couldn’t load your dashboard"
          description="There was a problem fetching your monitoring data."
          onRetry={fetchData}
        />
      ) : (
        <>
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total targets" value={targets.length} icon={Server} />
            <StatCard
              title="Healthy"
              value={healthy}
              icon={CheckCircle2}
              changeLabel={targets.length > 0 ? `of ${targets.length}` : undefined}
            />
            <StatCard title="Down" value={down} icon={XCircle} />
            <StatCard title="Pending alerts" value={alerts.length} icon={Bell} />
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Uptime overview</h2>
                <Activity className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="h-64">
                {targets.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    No data yet
                  </div>
                ) : (
                  <StatusChart targets={targets} />
                )}
              </div>
            </Card>

            <Card className="p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Avg latency by service</h2>
                <Clock className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </div>
              <div className="h-64">
                <LatencyByTargetChart data={latency} />
              </div>
            </Card>
          </div>

          {/* Targets */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Monitored services</h2>
              <Link
                href="/dashboard/targets"
                className="text-sm font-medium text-primary-text hover:underline"
              >
                View all
              </Link>
            </div>

            {targets.length === 0 ? (
              <EmptyState
                icon={Server}
                title="No targets yet"
                description="Start monitoring your first endpoint to track uptime and receive alerts."
                action={
                  <Link href="/dashboard/targets/new" className={buttonVariants()}>
                    <Plus className="h-4 w-4" />
                    Add your first target
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {targets.slice(0, 6).map((target) => (
                  <Link key={target.id} href={`/dashboard/targets/${target.id}`}>
                    <Card
                      className={cn(
                        'p-6 transition-colors hover:border-primary/40 hover:bg-accent/40',
                        target.status === 'UP' && 'card-glow-up',
                        target.status === 'DOWN' && 'card-glow-down',
                      )}
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-medium">{target.name}</h3>
                          <p className="mt-1 truncate font-mono text-sm text-muted-foreground">
                            {target.url}
                          </p>
                        </div>
                        <StatusBadge status={toStatus(target.status)} pulse />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-4 font-mono text-muted-foreground">
                          <span>{target.method}</span>
                          <span className="tabular-nums">{target.maxLatency}ms</span>
                        </div>
                        {target.status === 'DOWN' && target.consecutiveFailures > 0 && (
                          <Badge variant="danger">
                            {target.consecutiveFailures} failures
                          </Badge>
                        )}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
