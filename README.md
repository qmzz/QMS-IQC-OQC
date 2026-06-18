# QMS-IQC-OQC

动力电池企业来料检验（IQC）和出货检验（OQC）质量管理系统。  
这是一个用于练习 vibe coding、理解质量检验核心业务逻辑的开源示例项目。

## 功能

- 物料主数据管理
- 供应商管理与评分
- 检验模板与检验项配置
- AQL 抽样方案自动计算（GB/T 2828.1）
- IQC 来料检验流程
- OQC 出货检验流程
- 不合格品处置与 CAPA
- 数据字典维护
- 审计日志
- 质量报表与趋势图
- 登录认证与基础角色
- 单元测试与 E2E 测试配置

## 技术栈

- Next.js 16 App Router
- TypeScript
- SQLite + Prisma ORM
- Tailwind CSS v4
- shadcn/ui 风格组件
- NextAuth.js
- Jest
- Playwright

## 快速开始

```bash
npm install
cp .env.example .env
npx prisma db push
npx prisma db seed
npm run dev
```

默认访问地址：

```text
http://localhost:3000
```

Windows PowerShell 如果拦截 `npm.ps1`，可以使用：

```powershell
npm.cmd run dev
```

## 默认账号

Seed 脚本会创建以下演示账号：

| 邮箱 | 密码 | 角色 |
| --- | --- | --- |
| admin@qms.com | admin123 | admin |
| iqc@qms.com | iqc123 | iqc_inspector |
| oqc@qms.com | oqc123 | oqc_inspector |
| viewer@qms.com | viewer123 | viewer |

这些账号仅用于本地演示。公开部署前请修改密码并替换 `NEXTAUTH_SECRET`。

## 常用命令

```bash
npm run dev       # 启动开发服务器
npm run build     # 生产构建
npm run lint      # ESLint
npx jest          # 单元测试
npx playwright test # E2E 测试
npx prisma db seed # 写入演示数据
```

## 环境变量

参考 `.env.example`：

```env
DATABASE_URL=file:./dev.db
NEXTAUTH_SECRET=dev-secret-change-in-production
NEXTAUTH_URL=http://localhost:3000
NODE_ENV=development
```

## 项目结构

```text
src/app          Next.js 页面与 Server Actions
src/components   UI 与业务组件
src/lib          业务工具、AQL、认证、校验、日志
prisma           数据模型与 seed
e2e              Playwright 测试
```

## 说明

本项目不是生产级 MES/QMS 系统，而是一个质量管理业务练习项目。  
AQL 表、检验流程、处置流程和报表逻辑用于学习与演示，实际生产使用前需要结合企业标准、权限体系、审计要求和数据库部署方案进一步加固。

## License

MIT
