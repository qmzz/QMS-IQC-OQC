'use client';

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface ParetoData {
  name: string;
  count: number;
  cumulative: number;
}

export function ParetoChart({ data }: { data: ParetoData[] }) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <ComposedChart data={data} margin={{ bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" angle={-30} textAnchor="end" interval={0} />
        <YAxis yAxisId="left" />
        <YAxis
          yAxisId="right"
          orientation="right"
          domain={[0, 100]}
          tickFormatter={(value) => value + '%'}
        />
        <Tooltip />
        <Bar yAxisId="left" dataKey="count" name="不良数量" fill="#ef4444" radius={[4, 4, 0, 0]} />
        <Line
          yAxisId="right"
          dataKey="cumulative"
          name="累计占比"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: '#3b82f6' }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
