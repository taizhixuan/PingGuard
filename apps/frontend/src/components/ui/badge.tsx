import { cn } from '@/lib/utils';

type BadgeVariant =
  | 'default'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'outline';

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-primary/15 text-primary-text border border-primary/25',
  secondary: 'bg-secondary text-secondary-foreground border border-border',
  success:
    'bg-status-up/[0.12] text-[hsl(var(--status-up-fg))] border border-status-up/25',
  warning:
    'bg-status-pending/[0.12] text-[hsl(var(--status-pending-fg))] border border-status-pending/25',
  danger:
    'bg-status-down/[0.12] text-[hsl(var(--status-down-fg))] border border-status-down/25',
  outline: 'border border-border text-foreground',
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
