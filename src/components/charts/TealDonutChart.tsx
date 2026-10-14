'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

export interface TealDonutDatum {
  readonly key: string;
  readonly label: string;
  readonly value: number;
}

export interface TealDonutChartProps {
  readonly data: readonly TealDonutDatum[];
  readonly centerLabel?: string;
  readonly centerValue?: string;
  readonly height?: number;
}

const PALETTE = ['#0F766E', '#5EEAD4', '#CBD5E1', '#134E4A'];

export function TealDonutChart({ data, centerLabel, centerValue, height = 240 }: TealDonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <div style={{ width: '100%', height, position: 'relative' }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={[...data]}
            dataKey="value"
            nameKey="label"
            innerRadius="60%"
            outerRadius="90%"
            paddingAngle={2}
            stroke="#FFFFFF"
          >
            {data.map((_, idx) => (
              <Cell key={idx} fill={PALETTE[idx % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [Number(value ?? 0), 'konsultasi']}
            contentStyle={{ borderRadius: 8, borderColor: '#CBD5E1', fontSize: 12 }}
          />
        </PieChart>
      </ResponsiveContainer>
      {centerLabel || centerValue ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <span className="text-subtitle text-primary-900">{centerValue ?? total}</span>
          {centerLabel ? <span className="text-caption text-text-muted">{centerLabel}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
