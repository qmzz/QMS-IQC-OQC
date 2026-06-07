'use client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
interface SupplierData { name: string; passed: number; failed: number; total: number; rate: number; }
const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#f97316'];
export function SupplierChart({ data }: { data: SupplierData[] }) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data} layout="vertical" margin={{ left: 80, right: 30 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" domain={[0, 100]} tickFormatter={function(v) { return v + '%'; }} />
        <YAxis type="category" dataKey="name" width={80} />
        <Tooltip formatter={function(value) { return Number(value).toFixed(1) + '%'; }} />
        <Bar dataKey="rate" name="合格率" radius={[0, 4, 4, 0]}>
          {data.map(function(_entry, idx) { return <Cell key={idx} fill={COLORS[idx % COLORS.length]} />; })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}