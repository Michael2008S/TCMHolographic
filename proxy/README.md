# GuanLuo 无状态 BYOK CORS 中转（Cloudflare Worker / Vercel Function）

此目录提供一套**零存储、零日志、无内置密钥**的极简中转入口，用于让公网静态版观络（GuanLuo）的访客在浏览器中填写自己的 DeepSeek API Key（或其他 OpenAI 兼容 Key）时绕过浏览器 CORS 拦截。

- **独立于前端打包**：默认上游 `https://api.deepseek.com` 仅存在于 [core.mjs](./core.mjs)，不会进入 `dist/`、`release/pwa/` 或 `release/site/guide-v1.html`。
- **安全约束**：严格 `Origin` 白名单校验、禁止记录/回显 `Authorization`、请求体上限 `32 KiB`、`max_tokens` 封顶 `1024`、强制 `stream: false`、仅转发白名单字段（`model`/`messages`/`temperature`/`max_tokens`/`response_format`/`thinking`）。

## 方式一：Cloudflare Workers 部署

1. 修改 [cloudflare/wrangler.jsonc](./cloudflare/wrangler.jsonc) 中的 `ALLOWED_ORIGINS` 为你的公开站点域名（多个用逗号分隔）。
2. 在 `proxy/cloudflare/` 目录运行：
   ```bash
   npx wrangler deploy
   ```
3. 获得类似 `https://guanluo-byok-proxy.<your-subdomain>.workers.dev` 的地址。

## 方式二：Vercel Functions 部署

1. 在 Vercel 导入 `proxy/vercel/` 目录（使用默认 Node.js Fluid Compute 运行时，无需 Edge Runtime）。
2. 在项目环境变量中设置：
   - `ALLOWED_ORIGINS=https://your-site.example`
   - `UPSTREAM_BASE_URL=https://api.deepseek.com`（可选，默认值）
3. 部署后获得类似 `https://guanluo-byok-proxy.vercel.app` 的地址。

## 在观络公网页中使用

打开观络体验站 → 进入 **「Agent 模式」→「自定义 API」**（或经典模式顶栏 **「本机 AI」** 弹窗）：

- **Base URL**：填写 `https://<你的中转域名>/v1`
- **Model**：填写 `deepseek-flash`（或上游支持的模型名）
- **API Key**：填写你自己的 API Key（仅保存在当前标签页 `sessionStorage`，关闭标签页即清除）
- 先点击 **「测试连接」**，确认通过后点击 **「保存至当前会话」**；随后 **Agent-First 多步规划**、**经典模式「问问 AI」** 与 **「分镜编排」** 均会共用此会话配置。

> **合规提示**：公开静态版仅用于非诊疗中医文化科普；请勿输入个人病情、身份信息或生产密钥；如需生产运营，请自行配置限流与访问日志策略。
