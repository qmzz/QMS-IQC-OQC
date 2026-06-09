'use client';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
interface InspectorData { name: string; iqc: number; oqc: number; total: number; }
export function InspectorChart({ data }: { data: InspectorData[] }) {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data} margin={{ bottom: 40 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="iqc" name="IQC 检验" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="oqc" name="OQC 检验" fill="#06b6d4" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}