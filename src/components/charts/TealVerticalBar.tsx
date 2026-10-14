'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface TealVerticalBarDatum {
  readonly label: string;
  readonly value: number;
}

export interface TealVerticalBarProps {
  readonly data: readonly TealVerticalBarDatum[];
  readonly height?: number;
  readonly ariaLabel?: string;
}

export function TealVerticalBar({ data, height = 240, ariaLabel }: TealVerticalBarProps) {
  return (
    <div aria-label={ariaLabel} style={{ width: '100%', height }}>
      <ResponsiveContainer>
        <BarChart data={[...data]} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#E2E8F0" />
          <XAxis dataKey="label" tick={{ fill: '#475569', fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: '#475569', fontSize: 12 }} />
          <Tooltip
            cursor={{ fill: 'rgba(94,234,212,0.15)' }}
            contentStyle={{ borderRadius: 8, borderColor: '#CBD5E1', fontSize: 12 }}
          />
          <Bar dataKey="value" fill="#0F766E" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
