'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Activity, Check, Lock, Mail, User } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import { Button, FormField, Input, PasswordInput } from '@/components/ui';

const schema = z.object({
  name: z
    .string()
    .min(1, 'Name is required')
    .min(2, 'Name must be at least 2 characters'),
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormValues = z.infer<typeof schema>;

export default function RegisterForm() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '' },
  });

  const passwordLongEnough = (watch('password') ?? '').length >= 8;

  const onSubmit = async (values: FormValues) => {
    try {
      const response = await authApi.register(values);
      if (response.success && response.data) {
        setAuth(response.data.user, response.data.token);
        toast.success('Account created');
        router.push('/dashboard');
      } else {
        setError('root', {
          message: response.error?.message || 'Registration failed',
        });
      }
    } catch (err) {
      const e = err as { response?: { data?: { error?: { message?: string } } } };
      setError('root', {
        message: e.response?.data?.error?.message || 'Could not create account',
      });
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="mb-6 inline-flex items-center gap-2">
            <div className="rounded-lg bg-primary/10 p-2">
              <Activity className="h-8 w-8 text-primary" />
            </div>
            <span className="text-2xl font-bold tracking-tight">PingGuard</span>
          </Link>
          <h1 className="text-2xl font-bold">Create an account</h1>
          <p className="mt-2 text-muted-foreground">Get started with PingGuard</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="card space-y-4 p-6">
          {errors.root && (
            <div
              role="alert"
              className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {errors.root.message}
            </div>
          )}

          <FormField id="name" label="Name" required error={errors.name?.message}>
            <div className="relative">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="name"
                type="text"
                autoComplete="name"
                placeholder="Jane Doe"
                className="pl-10"
                error={!!errors.name}
                aria-describedby={errors.name ? 'name-error' : undefined}
                {...register('name')}
              />
            </div>
          </FormField>

          <FormField id="email" label="Email" required error={errors.email?.message}>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="pl-10"
                error={!!errors.email}
                aria-describedby={errors.email ? 'email-error' : undefined}
                {...register('email')}
              />
            </div>
          </FormField>

          <FormField
            id="password"
            label="Password"
            required
            error={errors.password?.message}
          >
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <PasswordInput
                id="password"
                autoComplete="new-password"
                placeholder="Create a password"
                className="pl-10"
                error={!!errors.password}
                aria-describedby="password-hint"
                {...register('password')}
              />
            </div>
            {!errors.password && (
              <p
                id="password-hint"
                className={cn(
                  'flex items-center gap-1.5 text-sm',
                  passwordLongEnough ? 'text-status-up' : 'text-muted-foreground',
                )}
              >
                <Check
                  className={cn('h-3.5 w-3.5', !passwordLongEnough && 'opacity-40')}
                  aria-hidden="true"
                />
                At least 8 characters
              </p>
            )}
          </FormField>

          <Button type="submit" loading={isSubmitting} className="w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/auth/login" className="font-medium text-primary-text hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
