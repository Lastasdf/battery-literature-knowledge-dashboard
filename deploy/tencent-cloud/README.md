# 腾讯云部署包说明

本项目是纯前端 Vite 单页应用。腾讯云部署时只需要上传 `dist` 构建产物，当前打包脚本会生成：

- `release/tencent-cloud/site/`：可直接上传到 COS 或 CloudBase 静态网站托管的文件夹。
- `release/tencent-cloud/battery-literature-knowledge-dashboard.tencent.zip`：同一份站点文件的 ZIP 包。
- `release/tencent-cloud/manifest.txt`：本次打包文件清单。

## 重新打包

```bash
npm run package:tencent
```

## 方案 A：CloudBase 静态网站托管

适合希望在腾讯云控制台中直接托管前端页面的场景。

1. 在 CloudBase 控制台创建或选择环境。
2. 进入静态网站托管。
3. 上传 `release/tencent-cloud/site/` 中的全部文件，或上传 ZIP 后按控制台提示发布。
4. 默认首页设置为 `index.html`。
5. 单页应用回退页面建议设置为 `index.html`，方便后续增加前端路由。
6. 绑定自定义域名时，如果使用中国大陆加速或大陆服务资源，需要按腾讯云和工信部要求完成 ICP 备案。

如使用 CloudBase CLI，可复制 `deploy/tencent-cloud/cloudbaserc.template.json` 为项目根目录下的 `cloudbaserc.json`，填入真实 `envId` 后部署：

```bash
npm run build
tcb framework deploy
```

`cloudbaserc.json` 不要提交到仓库，里面可能包含你的真实环境信息。

## 方案 B：COS 静态网站托管

适合用 COS Bucket 承载静态文件，并通过 CDN 或自定义域名访问。

1. 创建 COS 存储桶，地域选择中国大陆地域。
2. 开启静态网站功能。
3. 索引文档设置为 `index.html`。
4. 错误文档设置为 `index.html`，错误响应码设置为 `200`。
5. 上传 `release/tencent-cloud/site/` 下的全部文件到存储桶根目录。
6. 如果绑定自定义域名或 CDN，请配置 HTTPS 证书和缓存刷新策略。

## 当前项目注意事项

- 当前页面使用查询参数切换视图，例如 `?view=library`，不依赖后端路由。
- 后续如果增加 `/library`、`/entries` 等前端路径，必须保留 `index.html` 回退配置。
- `dist/` 和 `release/` 是构建产物，不建议提交到 Git。
