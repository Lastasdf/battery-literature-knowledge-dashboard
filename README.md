# 电池文献知识整理与复核工作台

用于展示电池行业论文知识提取、专家复核、证据追溯与知识库沉淀流程的前端单页 Demo。

当前项目使用演示数据，不包含真实 PDF 解析、后端接口或大模型调用。

## 技术栈

- React
- TypeScript
- Vite
- Tailwind CSS

## 本地运行

```bash
npm install
npm run dev
```

## 生产构建

```bash
npm run build
```

构建产物输出到 `dist/`。

## Vercel 部署

项目已包含 `vercel.json`，可直接通过 GitHub 仓库导入 Vercel。

推荐设置：

- Framework Preset: `Vite`
- Install Command: `npm ci`
- Build Command: `npm run build`
- Output Directory: `dist`

## 发布流程

1. 将本项目推送到 GitHub 仓库。
2. 在 Vercel 选择 `Add New Project`。
3. 导入该 GitHub 仓库。
4. 确认构建配置后点击 `Deploy`。
