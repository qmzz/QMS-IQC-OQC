'use client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
interface TrendData { date: string; iqcRate: number; oqcRate: number; }
export function DashboardTrendChart({ data }: { data: TrendData[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="date" tick={{ fontSize: 12 }} />
        <YAxis domain={[0, 100]} tickFormatter={function(v) { return v + '%'; }} tick={{ fontSize: 12 }} />
        <Tooltip formatter={function(value) { return Number(value).toFixed(1) + '%'; }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="iqcRate" name="IQC 合格率" stroke="#3b82f6" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="oqcRate" name="OQC 合格率" stroke="#14b8a6" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}