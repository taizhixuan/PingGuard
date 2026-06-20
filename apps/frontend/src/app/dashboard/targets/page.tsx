'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Server } from 'lucide-react';
import { statsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import {
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Select,
  Skeleton,
  StatusBadge,
  type Status,
} from '@/components/ui';
import { cn } from '@/lib/utils';

interface OverviewTarget {
  targetId: string;
  name: string;
  url: string;
  status: string;
  uptime: number;
  avgLatency: number;
  checks: number;
  failures: number;
  lastCheck: string | null;
}

function toStatus(value: string): Status {
  const v = value?.toUpperCase();
  return v === 'UP' ? 'up' : v === 'DOWN' ? 'down' : 'pending';
}

function Metric({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="text-right">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-mono text-sm tabular-nums text-foreground">{value}</p>
    </div>
  );
}

export default function TargetsPage() {
  const hydrate = useAuthStore((s) => s.hydrate);
  const [targets, setTargets] = useState<OverviewTarget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'name' | 'uptime' | 'latency'>('name');

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await statsApi.getOverview();
      if (res.success && res.data) setTargets(res.data.targets);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrate();
    load();
  }, [hydrate, load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? targets.filter(
          (t) =>
            t.name.toLowerCase().includes(q) || t.url.toLowerCase().includes(q),
        )
      : targets;
    return [...list].sort((a, b) => {
      if (sort === 'uptime') return b.uptime - a.uptime;
      if (sort === 'latency') return a.avgLatency - b.avgLatency;
      return a.name.localeCompare(b.name);
    });
  }, [targets, query, sort]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Targets</h1>
          <p className="text-sm text-muted-foreground">
            Monitored endpoints and their current status
          </p>
        </div>
        <Link href="/dashboard/targets/new" className={buttonVariants()}>
          <Plus className="h-4 w-4" />
          New target
        </Link>
      </div>

      {!loading && !error && targets.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or URL"
              aria-label="Search targets"
              className="pl-10"
            />
          </div>
          <Select
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
            aria-label="Sort targets"
            className="sm:w-48"
          >
            <option value="name">Sort: Name</option>
            <option value="uptime">Sort: Uptime</option>
            <option value="latency">Sort: Latency</option>
          </Select>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Couldn’t load targets"
          description="There was a problem fetching your targets."
          onRetry={load}
        />
      ) : targets.length === 0 ? (
        <EmptyState
          icon={Server}
          title="No targets yet"
          description="Add your first endpoint to start monitoring its uptime and latency."
          action={
            <Link href="/dashboard/targets/new" className={buttonVariants()}>
              <Plus className="h-4 w-4" />
              Add a target
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No targets match “{query}”.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((t) => (
            <li key={t.targetId}>
              <Link
                href={`/dashboard/targets/${t.targetId}`}
                className="block rounded-lg focus-visible:outline-none"
              >
                <Card
                  className={cn(
                    'p-4 transition-colors hover:border-primary/40 hover:bg-accent/40',
                  )}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium">{t.name}</span>
                        <StatusBadge status={toStatus(t.status)} />
                      </div>
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {t.url}
                      </p>
                    </div>
                    <div className="hidden shrink-0 items-center gap-6 sm:flex">
                      <Metric label="Uptime" value={`${Number(t.uptime).toFixed(1)}%`} />
                      <Metric
                        label="Latency"
                        value={t.avgLatency != null ? `${Math.round(t.avgLatency)}ms` : '—'}
                      />
                      <Metric label="Checks" value={t.checks} />
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-6 sm:hidden">
                    <Metric label="Uptime" value={`${Number(t.uptime).toFixed(1)}%`} />
                    <Metric
                      label="Latency"
                      value={t.avgLatency != null ? `${Math.round(t.avgLatency)}ms` : '—'}
                    />
                  </div>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
