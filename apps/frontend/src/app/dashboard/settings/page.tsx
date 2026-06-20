'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { toast } from 'sonner';
import { Monitor, Moon, Sun } from 'lucide-react';
import { notificationsApi, type NotificationPreference } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import {
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorState,
  Input,
  Skeleton,
} from '@/components/ui';
import { cn } from '@/lib/utils';

type Channel = NotificationPreference['channel'];
type ConfigField = 'webhookUrl' | 'email' | 'routingKey';

const CHANNELS: {
  id: Channel;
  label: string;
  description: string;
  field: ConfigField;
  placeholder: string;
}[] = [
  {
    id: 'EMAIL',
    label: 'Email',
    description: 'Receive alerts in your inbox',
    field: 'email',
    placeholder: 'alerts@example.com (defaults to your account email)',
  },
  {
    id: 'DISCORD',
    label: 'Discord',
    description: 'Post alerts to a Discord webhook',
    field: 'webhookUrl',
    placeholder: 'https://discord.com/api/webhooks/...',
  },
  {
    id: 'SLACK',
    label: 'Slack',
    description: 'Post alerts to a Slack webhook',
    field: 'webhookUrl',
    placeholder: 'https://hooks.slack.com/services/...',
  },
  {
    id: 'PAGERDUTY',
    label: 'PagerDuty',
    description: 'Trigger PagerDuty incidents',
    field: 'routingKey',
    placeholder: 'Events API v2 routing key',
  },
];

function Switch({
  checked,
  onClick,
  disabled,
  label,
}: {
  checked: boolean;
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-primary' : 'bg-muted',
      )}
    >
      <span
        className={cn(
          'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-5' : 'translate-x-0.5',
        )}
      />
    </button>
  );
}

function ThemeSetting() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const options = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ] as const;

  return (
    <div
      role="group"
      aria-label="Theme"
      className="inline-flex flex-wrap gap-1 rounded-lg border border-border p-1"
    >
      {options.map((o) => {
        const Icon = o.icon;
        const active = mounted && theme === o.value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => setTheme(o.value)}
            aria-pressed={active}
            className={cn(
              'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
              active
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4" />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function ChannelRow({
  channel,
  label,
  description,
  field,
  placeholder,
  pref,
}: {
  channel: Channel;
  label: string;
  description: string;
  field: ConfigField;
  placeholder: string;
  pref?: NotificationPreference;
}) {
  const initialValue =
    ((pref?.config as Record<string, string> | null | undefined)?.[field]) ?? '';
  const [enabled, setEnabled] = useState(pref?.enabled ?? false);
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const apiError = (e: unknown, fallback: string) =>
    (e as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
      ?.message ?? fallback;

  const toggle = async () => {
    const next = !enabled;
    setEnabled(next);
    try {
      const r = await notificationsApi.update({ channel, enabled: next });
      if (r.success) toast.success(`${label} ${next ? 'enabled' : 'disabled'}`);
      else {
        setEnabled(!next);
        toast.error('Could not update preference');
      }
    } catch {
      setEnabled(!next);
      toast.error('Could not update preference');
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const r = await notificationsApi.update({
        channel,
        enabled,
        config: value ? { [field]: value } : {},
      });
      if (r.success) toast.success(`${label} settings saved`);
      else toast.error('Could not save settings');
    } catch (e) {
      toast.error(apiError(e, 'Could not save settings'));
    } finally {
      setSaving(false);
    }
  };

  const test = async () => {
    setTesting(true);
    try {
      const r = await notificationsApi.test(channel);
      if (r.success) toast.success(`Test ${label} notification sent`);
      else toast.error('Could not send test');
    } catch (e) {
      toast.error(apiError(e, 'Could not send test'));
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium">{label}</p>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <Switch checked={enabled} onClick={toggle} label={`Toggle ${label} notifications`} />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          type={field === 'email' ? 'email' : 'text'}
          aria-label={`${label} ${field}`}
          className={field === 'email' ? '' : 'font-mono text-xs'}
        />
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={save} loading={saving}>
            Save
          </Button>
          <Button variant="outline" size="sm" onClick={test} loading={testing}>
            Send test
          </Button>
        </div>
      </div>
    </div>
  );
}

function StatusPageLink({ userId }: { userId: string }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    setUrl(`${window.location.origin}/status/${userId}`);
  }, [userId]);

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Input
        readOnly
        value={url}
        aria-label="Public status page URL"
        className="font-mono text-xs"
      />
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            navigator.clipboard?.writeText(url);
            toast.success('Link copied');
          }}
        >
          Copy
        </Button>
        <a
          href={url || '#'}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          Open
        </a>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { user, logout, hydrate } = useAuthStore();
  const [prefs, setPrefs] = useState<NotificationPreference[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const res = await notificationsApi.getAll();
      if (res.success && res.data) setPrefs(res.data);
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

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your account, appearance, and notifications
        </p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your account details</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium text-muted-foreground">Name</p>
            <p className="mt-1 text-sm">{user?.name || '—'}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-muted-foreground">Email</p>
            <p className="mt-1 break-all text-sm">{user?.email || '—'}</p>
          </div>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose how PingGuard looks to you</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeSetting />
        </CardContent>
      </Card>

      {/* Public status page */}
      <Card>
        <CardHeader>
          <CardTitle>Public status page</CardTitle>
          <CardDescription>
            Share a public page of your services’ status. Anyone with the link can view it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user ? (
            <StatusPageLink userId={user.id} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Sign in to get your status page link.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>
            Enable channels, add their webhook/email, and send a test
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Couldn’t load notification settings"
              onRetry={load}
              className="py-8"
            />
          ) : (
            <div className="divide-y divide-border">
              {CHANNELS.map((c) => (
                <ChannelRow
                  key={c.id}
                  channel={c.id}
                  label={c.label}
                  description={c.description}
                  field={c.field}
                  placeholder={c.placeholder}
                  pref={prefs.find((p) => p.channel === c.id)}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Danger zone */}
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Sign out of your PingGuard session</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={logout}>
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
