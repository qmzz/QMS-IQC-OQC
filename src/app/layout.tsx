import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/sidebar';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
const geistSans=Geist({variable:'--font-geist-sans',subsets:['latin']});
const geistMono=Geist_Mono({variable:'--font-geist-mono',subsets:['latin']});
export const metadata:Metadata={title:'QMS 质量管理系统',description:'动力电池企业来料出货检验质量管理'};
export default function RootLayout({children}:{children:React.ReactNode}){
return(
<html lang='zh-CN' className={cn(geistSans.variable,geistMono.variable,'h-full')}>
<body className='h-full bg-gray-50'>
<TooltipProvider>
<div className='flex h-full'>
<Sidebar />
<main className='flex-1 overflow-auto'>
<div className='p-6'>{children}</div>
</main>
</div>
<Toaster />
</TooltipProvider>
</body>
</html>
);}
