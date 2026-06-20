'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { targetsApi } from '@/lib/api';
import { Button, Card, FormField, Input, Select } from '@/components/ui';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  url: z
    .string()
    .min(1, 'URL is required')
    .url('Enter a valid URL, including https://'),
  method: z.enum(['HEAD', 'GET', 'POST']),
  maxLatency: z.coerce
    .number()
    .int('Must be a whole number')
    .min(100, 'Minimum 100 ms')
    .max(60000, 'Maximum 60000 ms'),
  maxCertExpiryDays: z.coerce
    .number()
    .int('Must be a whole number')
    .min(1, 'Minimum 1 day')
    .max(365, 'Maximum 365 days'),
  checkIntervalSeconds: z
    .number()
    .int()
    .min(30, 'Minimum 30 seconds')
    .max(86400, 'Maximum 86400 seconds')
    .optional(),
  expectedStatusMin: z.number().int().min(100).max(599).optional(),
  expectedStatusMax: z.number().int().min(100).max(599).optional(),
  bodyKeyword: z.string().max(255).optional(),
});

type FormValues = z.infer<typeof schema>;

export default function NewTargetPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      url: '',
      method: 'HEAD',
      maxLatency: 1000,
      maxCertExpiryDays: 30,
    },
  });

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await targetsApi.create(values);
      if (res.success) {
        toast.success('Target created');
        router.push('/dashboard/targets');
      } else {
        setError('root', {
          message: res.error?.message || 'Failed to create target',
        });
      }
    } catch (err) {
      const e = err as { response?: { data?: { error?: { message?: string } } } };
      setError('root', {
        message: e.response?.data?.error?.message || 'Could not create target',
      });
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href="/dashboard/targets"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to targets
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Add a target</h1>
        <p className="text-sm text-muted-foreground">
          Monitor a new endpoint’s uptime, latency, and TLS certificate.
        </p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {errors.root && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {errors.root.message}
            </div>
          )}

          <FormField id="name" label="Name" required error={errors.name?.message}>
            <Input
              id="name"
              type="text"
              placeholder="Production API"
              error={!!errors.name}
              {...register('name')}
            />
          </FormField>

          <FormField
            id="url"
            label="URL"
            required
            error={errors.url?.message}
            helper="Include the full URL, e.g. https://api.example.com/health"
          >
            <Input
              id="url"
              type="url"
              inputMode="url"
              placeholder="https://api.example.com/health"
              className="font-mono"
              error={!!errors.url}
              {...register('url')}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="method"
              label="Method"
              error={errors.method?.message}
              helper="HEAD is fastest; use GET to verify a response body."
            >
              <Select id="method" error={!!errors.method} {...register('method')}>
                <option value="HEAD">HEAD</option>
                <option value="GET">GET</option>
                <option value="POST">POST</option>
              </Select>
            </FormField>

            <FormField
              id="maxLatency"
              label="Max latency (ms)"
              error={errors.maxLatency?.message}
              helper="Alert when responses are slower than this."
            >
              <Input
                id="maxLatency"
                type="number"
                min={100}
                max={60000}
                error={!!errors.maxLatency}
                {...register('maxLatency')}
              />
            </FormField>
          </div>

          <FormField
            id="maxCertExpiryDays"
            label="SSL certificate warning (days)"
            error={errors.maxCertExpiryDays?.message}
            helper="Warn this many days before the TLS certificate expires."
          >
            <Input
              id="maxCertExpiryDays"
              type="number"
              min={1}
              max={365}
              error={!!errors.maxCertExpiryDays}
              {...register('maxCertExpiryDays')}
            />
          </FormField>

          <div className="space-y-5 border-t border-border pt-5">
            <div>
              <p className="text-sm font-medium">Advanced (optional)</p>
              <p className="text-sm text-muted-foreground">
                Override check frequency and what counts as healthy.
              </p>
            </div>

            <FormField
              id="checkIntervalSeconds"
              label="Check interval (seconds)"
              error={errors.checkIntervalSeconds?.message}
              helper="How often to run this check. Defaults to 300s."
            >
              <Input
                id="checkIntervalSeconds"
                type="number"
                placeholder="300"
                error={!!errors.checkIntervalSeconds}
                {...register('checkIntervalSeconds', {
                  setValueAs: (v) => (v === '' || v == null ? undefined : Number(v)),
                })}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="expectedStatusMin"
                label="Expected status — min"
                error={errors.expectedStatusMin?.message}
                helper="e.g. 200 (defaults to any 2xx)"
              >
                <Input
                  id="expectedStatusMin"
                  type="number"
                  placeholder="200"
                  error={!!errors.expectedStatusMin}
                  {...register('expectedStatusMin', {
                    setValueAs: (v) => (v === '' || v == null ? undefined : Number(v)),
                  })}
                />
              </FormField>
              <FormField
                id="expectedStatusMax"
                label="Expected status — max"
                error={errors.expectedStatusMax?.message}
                helper="e.g. 299"
              >
                <Input
                  id="expectedStatusMax"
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
              id="bodyKeyword"
              label="Response body must contain"
              error={errors.bodyKeyword?.message}
              helper="Optional keyword the response body must include (use a GET request)."
            >
              <Input
                id="bodyKeyword"
                placeholder="ok"
                error={!!errors.bodyKeyword}
                {...register('bodyKeyword', {
                  setValueAs: (v) => (v === '' ? undefined : v),
                })}
              />
            </FormField>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" loading={isSubmitting}>
              Create target
            </Button>
            <Link
              href="/dashboard/targets"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Cancel
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
