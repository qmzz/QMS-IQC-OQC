import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session) {
    redirect('/');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow">
        <div>
          <h2 className="text-2xl font-bold text-center">质量管理系统</h2>
          <p className="mt-2 text-center text-gray-600">登录后继续</p>
        </div>
        <form action="/api/auth/callback/credentials" method="POST" className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium">邮箱</label>
            <input id="email" name="email" type="email" required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              placeholder="请输入邮箱" />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium">密码</label>
            <input id="password" name="password" type="password" required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
              placeholder="请输入密码" />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700">登录</button>
        </form>
      </div>
    </div>
  );
}
