import { cn } from '@/lib/utils';

export type Status = 'up' | 'down' | 'pending';

const config: Record<Status, { label: string; badge: string; dot: string }> = {
  up: { label: 'Operational', badge: 'badge-up', dot: 'bg-status-up' },
  down: { label: 'Down', badge: 'badge-down', dot: 'bg-status-down' },
  pending: { label: 'Pending', badge: 'badge-pending', dot: 'bg-status-pending' },
};

export interface StatusBadgeProps {
  status: Status;
  /** Override the default label text. */
  label?: string;
  /** Animate the dot (use sparingly, e.g. live status). */
  pulse?: boolean;
  className?: string;
}

/**
 * Status indicator that conveys meaning with BOTH a colored dot and a text
 * label (never color alone) — see WCAG color-not-only.
 */
export function StatusBadge({ status, label, pulse = false, className }: StatusBadgeProps) {
  const cfg = config[status];
  return (
    <span className={cn('badge', cfg.badge, className)}>
      <span
        className={cn(
          'h-2 w-2 rounded-full',
          cfg.dot,
          pulse && `status-dot status-dot-${status}`,
        )}
        aria-hidden="true"
      />
      {label ?? cfg.label}
    </span>
  );
}
