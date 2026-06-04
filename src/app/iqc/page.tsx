import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card,CardContent } from '@/components/ui/card';
import { Table,TableBody,TableCell,TableHead,TableHeader,TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus,Eye } from 'lucide-react';
const stColor:Record<string,string>={pending:'bg-gray-100',inspecting:'bg-blue-100 text-blue-800',passed:'bg-green-100 text-green-800',failed:'bg-red-100 text-red-800'};
const stLabel:Record<string,string>={pending:'待检',inspecting:'检验中',passed:'合格',failed:'不合格'};
export default async function IQCPage(){
  const items=await prisma.iQCOrder.findMany({orderBy:{createdAt:'desc'},include:{material:true,supplier:true}});
  return(<div className='space-y-4'><div className='flex justify-between items-center'><h1 className='text-2xl font-bold'>IQC来料检验</h1><Link href='/iqc/new'><Button><Plus className='w-4 h-4 mr-2'/>新建检验单</Button></Link></div>
  <Card><CardContent className='p-0'><Table><TableHeader><TableRow><TableHead>单号</TableHead><TableHead>物料</TableHead><TableHead>供应商</TableHead><TableHead>数量</TableHead><TableHead>抽样</TableHead><TableHead>不合格</TableHead><TableHead>状态</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
  <TableBody>{items.map(function(o){return(<TableRow key={o.id}><TableCell className='font-mono'>{o.orderNo}</TableCell><TableCell>{o.material.name}</TableCell><TableCell>{o.supplier.name}</TableCell><TableCell>{o.quantity}</TableCell><TableCell>{o.sampleSize}</TableCell><TableCell>{o.defectCount}</TableCell><TableCell><Badge className={stColor[o.status]}>{stLabel[o.status]}</Badge></TableCell><TableCell><Link href={'/iqc/'+o.id}><Button variant='ghost' size='sm'><Eye className='w-4 h-4'/></Button></Link></TableCell></TableRow>);})}</TableBody></Table></CardContent></Card></div>);}
