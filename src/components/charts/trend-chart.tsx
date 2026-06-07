'use client';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
interface TrendData { date: string; iqcRate: number; oqcRate: number; }
export function TrendChart({ data }: { data: TrendData[] }) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart data={data} margin={{ bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis domain={[0, 100]} tickFormatter={function(v) { return v + '%'; }} />
        <Tooltip formatter={function(value) { return Number(value).toFixed(1) + '%'; }} />
        <Legend />
        <Line type="monotone" dataKey="iqcRate" name="IQC合格率" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6' }} />
        <Line type="monotone" dataKey="oqcRate" name="OQC合格率" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4' }} />
      </LineChart>
    </ResponsiveContainer>
  );
}