import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card,CardContent } from '@/components/ui/card';
import { Table,TableBody,TableCell,TableHead,TableHeader,TableRow } from '@/components/ui/table';
import { Plus,Pencil,Trash2 } from 'lucide-react';
import { deleteSupplier } from '@/app/actions';
export default async function SuppliersPage(){
  const items=await prisma.supplier.findMany({orderBy:{createdAt:'desc'}});
  return(<div className='space-y-4'><div className='flex justify-between items-center'><h1 className='text-2xl font-bold'>供应商管理</h1><Link href='/suppliers/new'><Button><Plus className='w-4 h-4 mr-2'/>新增供应商</Button></Link></div>
  <Card><CardContent className='p-0'><Table><TableHeader><TableRow><TableHead>编码</TableHead><TableHead>名称</TableHead><TableHead>联系人</TableHead><TableHead>电话</TableHead><TableHead>评分</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
  <TableBody>{items.map(function(s){return(<TableRow key={s.id}><TableCell className='font-mono'>{s.code}</TableCell><TableCell>{s.name}</TableCell><TableCell>{s.contact}</TableCell><TableCell>{s.phone}</TableCell><TableCell>{s.rating}</TableCell><TableCell><Link href={'/suppliers/'+s.id+'/edit'} className='mr-2'><Button variant='ghost' size='sm'><Pencil className='w-4 h-4'/></Button></Link><form action={deleteSupplier.bind(null,s.id)} className='inline'><Button variant='ghost' size='sm' type='submit'><Trash2 className='w-4 h-4 text-red-500'/></Button></form></TableCell></TableRow>);})}</TableBody></Table></CardContent></Card></div>);}
