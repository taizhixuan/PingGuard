'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
  Settings,
  Trash2,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { statsApi, targetsApi, type Target, type UptimeStats } from '@/lib/api';
import { UptimeTrendChart, CheckHistorySparkline } from '@/components/charts';
import {
  Button,
  Card,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  ErrorState,
  FormField,
  Input,
  Select,
  Skeleton,
  StatCard,
  StatusBadge,
  type Status,
} from '@/components/ui';
import { cn } from '@/lib/utils';

type Period = '24h' | '7d' | '30d';
const PERIODS: Period[] = ['24h', '7d', '30d'];

function toStatus(value: string): Status {
  const v = value?.toUpperCase();
  return v === 'UP' ? 'up' : v === 'DOWN' ? 'down' : 'pending';
}

const editSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  url: z
    .string()
    .min(1, 'URL is required')
    .url('Enter a valid URL, including https://'),
  method: z.enum(['HEAD', 'GET', 'POST']),
  maxLatency: z.coerce.number().int().min(100, 'Minimum 100 ms').max(60000, 'Maximum 60000 ms'),
  maxCertExpiryDays: z.coerce.number().int().min(1, 'Minimum 1 day').max(365, 'Maximum 365 days'),
  checkIntervalSeconds: z.number().int().min(30).max(86400).optional(),
  expectedStatusMin: z.number().int().min(100).max(599).optional(),
  expectedStatusMax: z.number().int().min(100).max(599).optional(),
  bodyKeyword: z.string().max(255).optional(),
  enabled: z.boolean(),
});
type EditValues = z.infer<typeof editSchema>;

function EditTargetDialog({
  target,
  open,
  onOpenChange,
  onSaved,
}: {
  target: Target;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (t: Target) => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EditValues>({ resolver: zodResolver(editSchema) });

  useEffect(() => {
    if (open) {
      reset({
        name: target.name,
        url: target.url,
        method: (['HEAD', 'GET', 'POST'].includes(target.method)
          ? target.method
          : 'HEAD') as EditValues['method'],
        maxLatency: target.maxLatency,
        maxCertExpiryDays: target.maxCertExpiryDays,
        checkIntervalSeconds: target.checkIntervalSeconds ?? undefined,
        expectedStatusMin: target.expectedStatusMin ?? undefined,
        expectedStatusMax: target.expectedStatusMax ?? undefined,
        bodyKeyword: target.bodyKeyword ?? undefined,
        enabled: target.enabled,
      });
    }
  }, [open, target, reset]);

  const onSubmit = async (values: EditValues) => {
    try {
      const res = await targetsApi.update(target.id, values);
      if (res.success && res.data) {
        toast.success('Target updated');
        onSaved(res.data);
        onOpenChange(false);
      } else {
        setError('root', { message: res.error?.message || 'Failed to update target' });
      }
    } catch (err) {
      const e = err as { response?: { data?: { error?: { message?: string } } } };
      setError('root', {
        message: e.response?.data?.error?.message || 'Could not update target',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit target</DialogTitle>
          <DialogDescription>Update this endpoint’s configuration.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {errors.root && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {errors.root.message}
            </div>
          )}
          <FormField id="edit-name" label="Name" required error={errors.name?.message}>
            <Input id="edit-name" error={!!errors.name} {...register('name')} />
          </FormField>
          <FormField id="edit-url" label="URL" required error={errors.url?.message}>
            <Input id="edit-url" className="font-mono" error={!!errors.url} {...register('url')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="edit-method" label="Method" error={errors.method?.message}>
              <Select id="edit-method" {...register('method')}>
                <option value="HEAD">HEAD</option>
                <option value="GET">GET</option>
                <option value="POST">POST</option>
              </Select>
            </FormField>
            <FormField
              id="edit-maxLatency"
              label="Max latency (ms)"
              error={errors.maxLatency?.message}
            >
              <Input
                id="edit-maxLatency"
                type="number"
                error={!!errors.maxLatency}
                {...register('maxLatency')}
              />
            </FormField>
          </div>
          <FormField
            id="edit-cert"
            label="SSL certificate warning (days)"
            error={errors.maxCertExpiryDays?.message}
          >
            <Input
              id="edit-cert"
              type="number"
              error={!!errors.maxCertExpiryDays}
              {...register('maxCertExpiryDays')}
            />
          </FormField>
          <FormField
            id="edit-interval"
            label="Check interval (seconds)"
            error={errors.checkIntervalSeconds?.message}
            helper="Defaults to 300s"
          >
            <Input
              id="edit-interval"
              type="number"
              placeholder="300"
              error={!!errors.checkIntervalSeconds}
              {...register('checkIntervalSeconds', {
                setValueAs: (v) => (v === '' || v == null ? undefined : Number(v)),
              })}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="edit-statusmin"
              label="Expected status min"
              error={errors.expectedStatusMin?.message}
            >
              <Input
                id="edit-statusmin"
                type="number"
                placeholder="200"
                error={!!errors.expectedStatusMin}
                {...register('expectedStatusMin', {
                  setValueAs: (v) => (v === '' || v == null ? undefined : Number(v)),
                })}
              />
            </FormField>
            <FormField
              id="edit-statusmax"
              label="Expected status max"
              error={errors.expectedStatusMax?.message}
            >
              <Input
                id="edit-statusmax"
                type="number"
                placeholder="299"
                error={!!errors.expectedStatusMax}
                {...register('expectedStatusMax', {
                  setValueAs: (v) => (v === '' || v == null ? undefined : Number(v)),
                })}
              />
            </FormField>
          </div>
          <FormField
            id="edit-keyword"
            label="Response body must contain"
            error={errors.bodyKeyword?.message}
            helper="Optional keyword (use a GET request)"
          >
            <Input
              id="edit-keyword"
              placeholder="ok"
              error={!!errors.bodyKeyword}
              {...register('bodyKeyword', { setValueAs: (v) => (v === '' ? undefined : v) })}
            />
          </FormField>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-input accent-[hsl(var(--primary))]"
              {...register('enabled')}
            />
            Monitoring enabled
          </label>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function TargetDetailPage() {
  const params = useParams();
  const router = useRouter();
  const targetId = params.id as string;

  const [target, setTarget] = useState<Target | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [stats, setStats] = useState<UptimeStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);
  const [period, setPeriod] = useState<Period>('24h');

  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fetchTarget = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await targetsApi.get(targetId);
      if (response.success && response.data) setTarget(response.data);
      else setError(response.error?.message || 'Failed to load target');
    } catch {
      setError('An error occurred');
    } finally {
      setLoading(false);
    }
  }, [targetId]);

  const fetchStats = useCallback(
    async (p: Period) => {
      setStatsLoading(true);
      setStatsError(false);
      try {
        const res = await statsApi.getTargetStats(targetId, p);
        if (res.success && res.data) setStats(res.data);
        else setStatsError(true);
      } catch {
        setStatsError(true);
      } finally {
        setStatsLoading(false);
      }
    },
    [targetId],
  );

  useEffect(() => {
    if (targetId) fetchTarget();
  }, [targetId, fetchTarget]);

  useEffect(() => {
    if (targetId) fetchStats(period);
  }, [targetId, period, fetchStats]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await targetsApi.delete(targetId);
      toast.success('Target deleted');
      router.push('/dashboard/targets');
    } catch {
      toast.error('Failed to delete target');
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-10 w-80" />
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (error || !target) {
    return (
      <div className="mx-auto max-w-lg">
        <ErrorState
          title="Target not found"
          description={error || 'This target does not exist.'}
          onRetry={fetchTarget}
        />
        <div className="mt-4 text-center">
          <Link
            href="/dashboard/targets"
            className="text-sm font-medium text-primary-text hover:underline"
          >
            Back to targets
          </Link>
        </div>
      </div>
    );
  }

  const u = stats?.uptime;
  const hasChecks = (u?.totalChecks ?? 0) > 0;
  const dateFmt = period === '24h' ? 'HH:mm' : 'MM/dd';
  const certDays = target.certExpiresAt
    ? Math.ceil((new Date(target.certExpiresAt).getTime() - Date.now()) / 86_400_000)
    : null;

  const trendData = (stats?.timeSeries ?? []).map((p) => ({
    date: format(new Date(p.timestamp), dateFmt),
    uptime: p.uptime,
  }));
  const sparkData = (stats?.timeSeries ?? [])
    .slice(-20)
    .map((p) => ({ healthy: p.uptime >= 99.5 }));
  const recent = [...(stats?.timeSeries ?? [])].slice(-5).reverse();

  return (
    <div className="space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex items-center gap-1.5">
          <li>
            <Link href="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/dashboard/targets" className="hover:text-foreground">
              Targets
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="max-w-[40ch] truncate text-foreground">
            {target.name}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Link
            href="/dashboard/targets"
            aria-label="Back to targets"
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">{target.name}</h1>
              <StatusBadge status={toStatus(target.status)} pulse />
            </div>
            <p className="mt-1 break-all font-mono text-sm text-muted-foreground">
              {target.url}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button variant="secondary" onClick={() => setEditOpen(true)}>
            <Settings className="h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Period selector */}
      <div className="flex items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Time range"
          className="inline-flex gap-1 rounded-lg border border-border p-1"
        >
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              aria-pressed={period === p}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                period === p
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {p}
            </button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => fetchStats(period)}
          loading={statsLoading}
          aria-label="Refresh stats"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Stats */}
      {statsLoading ? (
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : statsError ? (
        <ErrorState
          title="Couldn’t load stats"
          description="There was a problem fetching this target’s statistics."
          onRetry={() => fetchStats(period)}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <StatCard
              title={`Uptime (${period})`}
              value={u ? `${u.uptimePercentage.toFixed(2)}%` : '—'}
              icon={Activity}
            />
            <StatCard
              title="Avg latency"
              value={hasChecks && u?.avgLatencyMs != null ? `${Math.round(u.avgLatencyMs)}ms` : '—'}
              icon={Clock}
            />
            <StatCard
              title="Total checks"
              value={u?.totalChecks ?? 0}
              icon={CheckCircle2}
            />
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Last check</p>
                <RefreshCw className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </div>
              <p className="mt-2 text-base font-medium">
                {u?.lastCheckAt
                  ? formatDistanceToNow(new Date(u.lastCheckAt), { addSuffix: true })
                  : '—'}
              </p>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="mb-4 text-lg font-semibold">Uptime trend</h2>
              <div className="h-64">
                {trendData.length > 0 ? (
                  <UptimeTrendChart data={trendData} />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    No data for this period yet
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="mb-4 text-lg font-semibold">Recent activity</h2>
              {recent.length > 0 ? (
                <>
                  <div className="mb-4 h-16">
                    <CheckHistorySparkline checks={sparkData} />
                  </div>
                  <div className="space-y-2">
                    {recent.map((p, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          {format(new Date(p.timestamp), period === '24h' ? 'HH:mm' : 'MM/dd HH:mm')}
                        </span>
                        <span
                          className={cn(
                            'font-mono tabular-nums',
                            p.uptime >= 99.5 ? 'text-status-up' : 'text-status-down',
                          )}
                        >
                          {p.latency != null ? `${Math.round(p.latency)}ms` : '—'}
                          {' · '}
                          {p.uptime.toFixed(0)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                  No checks recorded yet
                </div>
              )}
            </Card>
          </div>
        </>
      )}

      {/* Configuration */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold">Configuration</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="text-sm text-muted-foreground">HTTP method</span>
            <p className="font-mono font-medium">{target.method}</p>
          </div>
          <div>
            <span className="text-sm text-muted-foreground">Max latency</span>
            <p className="font-mono font-medium tabular-nums">{target.maxLatency}ms</p>
          </div>
          <div>
            <span className="text-sm text-muted-foreground">SSL warning</span>
            <p className="font-mono font-medium tabular-nums">
              {target.maxCertExpiryDays} days
            </p>
          </div>
          <div>
            <span className="text-sm text-muted-foreground">Certificate</span>
            <p
              className={cn(
                'font-medium tabular-nums',
                certDays !== null && certDays >= 0 && certDays <= target.maxCertExpiryDays && 'text-status-pending',
                certDays !== null && certDays < 0 && 'text-status-down',
              )}
            >
              {certDays === null ? '—' : certDays < 0 ? 'Expired' : `${certDays} days left`}
            </p>
          </div>
          <div>
            <span className="text-sm text-muted-foreground">Status</span>
            <p className="font-medium">{target.enabled ? 'Enabled' : 'Disabled'}</p>
          </div>
        </div>
      </Card>

      <EditTargetDialog
        target={target}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={setTarget}
      />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete target?"
        description={`This permanently deletes “${target.name}” and its check history. This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
