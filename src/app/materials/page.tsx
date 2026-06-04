import { prisma } from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card,CardContent } from '@/components/ui/card';
import { Table,TableBody,TableCell,TableHead,TableHeader,TableRow } from '@/components/ui/table';
import { Plus,Pencil,Trash2 } from 'lucide-react';
import { deleteMaterial } from '@/app/actions';
export default async function MaterialsPage(){
  const items=await prisma.material.findMany({orderBy:{createdAt:'desc'}});
  return(<div className='space-y-4'><div className='flex justify-between items-center'><h1 className='text-2xl font-bold'>物料管理</h1><Link href='/materials/new'><Button><Plus className='w-4 h-4 mr-2'/>新增物料</Button></Link></div>
  <Card><CardContent className='p-0'><Table><TableHeader><TableRow><TableHead>编码</TableHead><TableHead>名称</TableHead><TableHead>规格</TableHead><TableHead>单位</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
  <TableBody>{items.map(function(m){return(<TableRow key={m.id}><TableCell className='font-mono'>{m.code}</TableCell><TableCell>{m.name}</TableCell><TableCell>{m.spec}</TableCell><TableCell>{m.unit}</TableCell><TableCell><Link href={'/materials/'+m.id+'/edit'} className='mr-2'><Button variant='ghost' size='sm'><Pencil className='w-4 h-4'/></Button></Link><form action={deleteMaterial.bind(null,m.id)} className='inline'><Button variant='ghost' size='sm' type='submit'><Trash2 className='w-4 h-4 text-red-500'/></Button></form></TableCell></TableRow>);})}</TableBody></Table></CardContent></Card></div>);}
