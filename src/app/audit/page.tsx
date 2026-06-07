import { prisma } from '@/lib/db';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

const actionColor: Record<string, string> = {
  create: 'bg-green-100 text-green-800',
  update: 'bg-blue-100 text-blue-800',
  delete: 'bg-red-100 text-red-800',
  approve: 'bg-purple-100 text-purple-800',
};

export default async function AuditLogPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">操作日志</h1>
      <p className="text-sm text-gray-500">系统关键操作的审计追踪记录</p>

      <Card><CardContent className="p-0">
        <Table><TableHeader><TableRow>
          <TableHead>时间</TableHead><TableHead>操作</TableHead><TableHead>类型</TableHead><TableHead>对象</TableHead><TableHead>操作人</TableHead><TableHead>详情</TableHead>
        </TableRow></TableHeader>
        <TableBody>{logs.length === 0 ? (
          <TableRow><TableCell colSpan={6} className="text-center text-gray-400 py-8">暂无操作日志</TableCell></TableRow>
        ) : logs.map(function(log) {
          return (
            <TableRow key={log.id}>
              <TableCell className="text-xs whitespace-nowrap">{log.createdAt.toISOString().replace('T', ' ').substring(0, 19)}</TableCell>
              <TableCell><Badge className={actionColor[log.action] || 'bg-gray-100'}>{log.action}</Badge></TableCell>
              <TableCell>{log.entityType}</TableCell>
              <TableCell className="font-mono text-xs">{log.entityName || log.entityId}</TableCell>
              <TableCell>{log.operator}</TableCell>
              <TableCell className="text-xs text-gray-500 max-w-xs truncate">{log.detail || '-'}</TableCell>
            </TableRow>
          );
        })}</TableBody></Table>
      </CardContent></Card>
    </div>
  );
}