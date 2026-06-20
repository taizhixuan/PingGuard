'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  RefreshCw,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { alertsApi, type Alert } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { cn } from '@/lib/utils';

type AlertFilter = 'all' | 'pending' | 'acknowledged' | 'resolved';
const FILTERS: AlertFilter[] = ['all', 'pending', 'acknowledged', 'resolved'];
const PAGE_SIZE = 20;

const alertConfig: Record<
  Alert['type'],
  { icon: LucideIcon; color: string; bg: string; border: string }
> = {
  DOWN: {
    icon: XCircle,
    color: 'text-status-down',
    bg: 'bg-status-down/10',
    border: 'border-l-status-down/40',
  },
  RECOVERED: {
    icon: CheckCircle2,
    color: 'text-status-up',
    bg: 'bg-status-up/10',
    border: 'border-l-status-up/40',
  },
  HIGH_LATENCY: {
    icon: AlertTriangle,
    color: 'text-status-pending',
    bg: 'bg-status-pending/10',
    border: 'border-l-status-pending/40',
  },
  TLS_EXPIRING: {
    icon: Clock,
    color: 'text-status-pending',
    bg: 'bg-status-pending/10',
    border: 'border-l-status-pending/40',
  },
};

function statusBadgeVariant(status: Alert['status']) {
  if (status === 'PENDING') return 'warning' as const;
  if (status === 'ACKNOWLEDGED') return 'success' as const;
  return 'secondary' as const;
}

export default function AlertsPage() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<AlertFilter>('all');
  const [acknowledging, setAcknowledging] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await alertsApi.list();
      if (response.success && response.data) setAlerts(response.data);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
    fetchAlerts();
  }, [hydrate, fetchAlerts]);

  const handleAcknowledge = async (alertId: string) => {
    setAcknowledging(alertId);
    try {
      const response = await alertsApi.acknowledge(alertId);
      if (response.success) {
        setAlerts((prev) =>
          prev.map((a) =>
            a.id === alertId ? { ...a, status: 'ACKNOWLEDGED' as const } : a,
          ),
        );
        toast.success('Alert acknowledged');
      } else {
        toast.error('Could not acknowledge alert');
      }
    } catch {
      toast.error('Could not acknowledge alert');
    } finally {
      setAcknowledging(null);
    }
  };

  // Newest first.
  const sorted = useMemo(
    () =>
      [...alerts].sort(
        (a, b) => new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime(),
      ),
    [alerts],
  );

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? sorted
        : sorted.filter((a) => a.status.toLowerCase() === filter),
    [sorted, filter],
  );

  const shown = filtered.slice(0, visible);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Alerts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            View and manage alerts from your monitored services
          </p>
        </div>
        <Button variant="secondary" onClick={fetchAlerts} loading={loading}>
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Filter tabs */}
      <div
        role="tablist"
        aria-label="Filter alerts"
        className="flex w-fit items-center gap-1 rounded-lg border border-border bg-card p-1"
      >
        {FILTERS.map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(f);
                setVisible(PAGE_SIZE);
              }}
              className={cn(
                'rounded-md px-4 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Couldn’t load alerts"
          description="There was a problem fetching your alerts."
          onRetry={fetchAlerts}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No alerts"
          description={
            filter === 'all'
              ? 'You don’t have any alerts yet. We’ll notify you when something goes wrong.'
              : `No ${filter} alerts to show.`
          }
        />
      ) : (
        <>
          <ul className="space-y-3">
            {shown.map((alert) => {
              const config = alertConfig[alert.type];
              const Icon = config.icon;
              const metaEntries = Object.entries(alert.metadata ?? {});
              return (
                <li key={alert.id}>
                  <Card className={cn('border-l-4 p-4', config.border)}>
                    <div className="flex items-start gap-4">
                      <div className={cn('rounded-lg p-2', config.bg)}>
                        <Icon className={cn('h-5 w-5', config.color)} aria-hidden="true" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <h3 className="font-medium">{alert.message}</h3>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {formatDistanceToNow(new Date(alert.sentAt), {
                                addSuffix: true,
                              })}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            {alert.status === 'PENDING' && (
                              <Button
                                variant="secondary"
                                size="sm"
                                loading={acknowledging === alert.id}
                                onClick={() => handleAcknowledge(alert.id)}
                              >
                                Acknowledge
                              </Button>
                            )}
                            <Badge variant={statusBadgeVariant(alert.status)}>
                              {alert.status}
                            </Badge>
                          </div>
                        </div>

                        {metaEntries.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {metaEntries.slice(0, 4).map(([key, value]) => (
                              <span
                                key={key}
                                className="rounded bg-accent px-2 py-1 font-mono text-xs"
                              >
                                {key}: {String(value)}
                              </span>
                            ))}
                            {metaEntries.length > 4 && (
                              <span className="px-2 py-1 text-xs text-muted-foreground">
                                +{metaEntries.length - 4} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>

          {visible < filtered.length && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
              >
                Load more ({filtered.length - visible})
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
