'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Activity } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { publicApi, type PublicStatus } from '@/lib/api';
import { ErrorState, Skeleton, StatusBadge, type Status } from '@/components/ui';
import { cn } from '@/lib/utils';

function toStatus(value: string): Status {
  const v = value?.toUpperCase();
  return v === 'UP' ? 'up' : v === 'DOWN' ? 'down' : 'pending';
}

export default function PublicStatusPage() {
  const params = useParams();
  const id = params.id as string;
  const [data, setData] = useState<PublicStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await publicApi.getStatus(id);
      if (res.success && res.data) setData(res.data);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const services = data?.services ?? [];
  const anyDown = services.some((s) => s.status.toUpperCase() === 'DOWN');
  const allUp = services.length > 0 && services.every((s) => s.status.toUpperCase() === 'UP');
  const overall = anyDown
    ? { label: 'Some services are down', cls: 'border-status-down/30 bg-status-down/10 text-[hsl(var(--status-down-fg))]' }
    : allUp
      ? { label: 'All systems operational', cls: 'border-status-up/30 bg-status-up/10 text-[hsl(var(--status-up-fg))]' }
      : { label: 'Some services are pending', cls: 'border-status-pending/30 bg-status-pending/10 text-[hsl(var(--status-pending-fg))]' };

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-5">
          <div className="rounded-lg bg-primary/10 p-2">
            <Activity className="h-5 w-5 text-primary" />
          </div>
          <span className="font-bold">PingGuard</span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : error || !data ? (
          <ErrorState
            title="Status page unavailable"
            description="This status page doesn’t exist or isn’t available."
            onRetry={load}
          />
        ) : (
          <>
            <h1 className="text-2xl font-bold tracking-tight">{data.title}</h1>
            <div className={cn('mt-4 rounded-lg border px-4 py-3 text-sm font-medium', overall.cls)}>
              {overall.label}
            </div>

            <ul className="mt-6 space-y-3">
              {services.length === 0 ? (
                <li className="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
                  No services are being monitored yet.
                </li>
              ) : (
                services.map((s, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium">{s.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {s.lastCheckedAt
                          ? `Checked ${formatDistanceToNow(new Date(s.lastCheckedAt), { addSuffix: true })}`
                          : 'Not checked yet'}
                      </p>
                    </div>
                    <StatusBadge status={toStatus(s.status)} />
                  </li>
                ))
              )}
            </ul>

            <p className="mt-8 text-center text-xs text-muted-foreground">
              Updated {formatDistanceToNow(new Date(data.generatedAt), { addSuffix: true })} · Powered by PingGuard
            </p>
          </>
        )}
      </main>
    </div>
  );
}
