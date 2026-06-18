# Contributing

感谢关注 QMS-IQC-OQC。这个项目主要用于学习质量管理业务建模和 Next.js 全栈开发。

## 本地开发

```bash
npm install
cp .env.example .env
npx prisma db push
npx prisma db seed
npm run dev
```

## 提交前检查

```bash
npm run lint
npx jest
npm run build
```

涉及页面流程的修改，建议补充或更新 `e2e/` 下的 Playwright 用例。

## 贡献方向

- 质量管理业务流程补全
- AQL/抽样规则校验
- 报表与统计分析
- 权限、审计和安全加固
- UI 可用性和移动端体验
- 测试覆盖率提升

## 提交建议

推荐使用 Conventional Commits 风格：

```text
feat: add supplier score trend
fix: prevent duplicate IQC order creation
docs: update setup guide
test: cover AQL normalization
```

请避免提交 `.env`、数据库文件、日志、构建产物和本地工具脚本。
