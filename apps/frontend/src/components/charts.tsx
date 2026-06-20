'use client';

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface Target {
  id: string;
  name: string;
  status: 'UP' | 'DOWN' | 'PENDING';
  method: string;
  maxLatency: number;
  url: string;
}

// Status Overview Pie Chart
export function StatusChart({ targets }: { targets: Target[] }) {
  const data = [
    { name: 'Healthy', value: targets.filter(t => t.status === 'UP').length, color: 'hsl(var(--status-up))' },
    { name: 'Down', value: targets.filter(t => t.status === 'DOWN').length, color: 'hsl(var(--status-down))' },
    { name: 'Pending', value: targets.filter(t => t.status === 'PENDING').length, color: 'hsl(var(--status-pending))' },
  ].filter(d => d.value > 0);

  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground">
        No data available
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={5}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '0.5rem',
            color: 'hsl(var(--foreground))',
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

// Average latency per monitored service (real data from the stats overview)
export function LatencyByTargetChart({
  data,
}: {
  data: { name: string; latency: number }[];
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        No latency data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="hsl(var(--border))"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          interval={0}
          tickFormatter={(value: string) =>
            value.length > 10 ? `${value.slice(0, 10)}…` : value
          }
        />
        <YAxis
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${value}ms`}
        />
        <Tooltip
          cursor={{ fill: 'hsl(var(--accent))' }}
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '0.5rem',
            color: 'hsl(var(--foreground))',
          }}
          labelStyle={{ color: 'hsl(var(--foreground))' }}
          formatter={(value: number) => [`${value}ms`, 'Avg latency']}
        />
        <Bar dataKey="latency" fill="hsl(var(--status-up))" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// Uptime Trend Chart
export function UptimeTrendChart({ data }: { data: { date: string; uptime: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="uptimeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--status-up))" stopOpacity={0.4} />
            <stop offset="95%" stopColor="hsl(var(--status-up))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid 
          strokeDasharray="3 3" 
          stroke="hsl(var(--border))" 
          vertical={false} 
        />
        <XAxis 
          dataKey="date" 
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis 
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          domain={[0, 100]}
          tickFormatter={(value) => `${value}%`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '0.5rem',
            color: 'hsl(var(--foreground))',
          }}
          formatter={(value: number) => [`${value.toFixed(1)}%`, 'Uptime']}
        />
        <Area
          type="monotone"
          dataKey="uptime"
          stroke="hsl(var(--status-up))"
          strokeWidth={2}
          fill="url(#uptimeGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// Check History Sparkline
export function CheckHistorySparkline({ checks }: { checks: { healthy: boolean }[] }) {
  const data = checks.slice(-20).map((check, i) => ({
    index: i,
    status: check.healthy ? 1 : 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={40}>
      <AreaChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
        <Area
          type="step"
          dataKey="status"
          stroke={data.every(d => d.status === 1) ? 'hsl(var(--status-up))' : 'hsl(var(--status-down))'}
          strokeWidth={1.5}
          fill={data.every(d => d.status === 1) ? 'hsl(var(--status-up))' : 'hsl(var(--status-down))'}
          fillOpacity={0.2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
