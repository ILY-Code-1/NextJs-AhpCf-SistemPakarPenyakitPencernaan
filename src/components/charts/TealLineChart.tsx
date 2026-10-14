'use client';

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface TealLineDatum {
  readonly label: string;
  readonly value: number;
}

export interface TealLineChartProps {
  readonly data: readonly TealLineDatum[];
  readonly height?: number;
  readonly ariaLabel?: string;
}

export function TealLineChart({ data, height = 260, ariaLabel }: TealLineChartProps) {
  return (
    <div aria-label={ariaLabel} style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <LineChart data={[...data]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
          <Tooltip
            cursor={{ stroke: '#5EEAD4' }}
            contentStyle={{ borderRadius: 8, borderColor: '#CBD5E1', fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0F766E"
            strokeWidth={2}
            dot={{ r: 3, strokeWidth: 2, stroke: '#0F766E', fill: '#F0FDFA' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
