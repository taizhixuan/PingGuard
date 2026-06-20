import type { LucideIcon } from 'lucide-react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from './card';

export interface StatCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  /** Signed change in percentage points (e.g. -2.5). Omit/null for no trend. */
  change?: number | null;
  changeLabel?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  change,
  changeLabel,
  className,
}: StatCardProps) {
  const hasChange = typeof change === 'number' && Number.isFinite(change);
  const up = hasChange && change! > 0;
  const flat = !hasChange || change === 0;

  const TrendIcon = flat ? Minus : up ? TrendingUp : TrendingDown;
  const trendColor = flat
    ? 'text-muted-foreground'
    : up
      ? 'text-status-up'
      : 'text-status-down';

  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {Icon && <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">{value}</p>
      {hasChange && (
        <p className={cn('mt-1 flex items-center gap-1 text-xs font-medium', trendColor)}>
          <TrendIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">
            {up ? '+' : ''}
            {change}%
          </span>
          {changeLabel && <span className="text-muted-foreground">{changeLabel}</span>}
        </p>
      )}
    </Card>
  );
}
