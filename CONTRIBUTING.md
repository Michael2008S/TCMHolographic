# 参与观络

欢迎提交易用性反馈、修正、翻译、模型配准建议与测试。准备 Node.js 22.12+ 和 npm，在根目录运行以下命令。

```sh
npm ci
npm test
npm run build
npm run test:ui
npm run test:classroom
```

浏览器测试使用本机 Chrome。完整语音回归还需要 Mac 中文资源，详见 README。不要提交 .work、模型权重、密钥、个人问答、音频、个人病史或带身份信息的截图。

- **软件**　从最新代码建立分支。一个改动对应一个目的，附复现步骤、测试、适用系统。原创代码按仓库 Apache-2.0 提交。
- **科普**　给出具体条目 ID、通俗表述、原始出处及段落定位、授权依据、适用边界。独立标注传统解释和现代解剖。新内容默认 pending。提交人不能代替专业复核者签字。
- **空间**　提供模型版本、点位编号、左右侧和观察角度。优先交复核笔记，保留原始坐标及修正依据。
- **发布**　[审核流程](docs/review.md)。不要在合并请求或公开讨论中发布他人资料。安全问题请按 [SECURITY.md](SECURITY.md) 私下报告。

声明式扩展包可以通过 [扩展说明](docs/extensions.md) 中的检查和本机核对单提交。模型适配器和语音引擎涉及可执行代码，应单独提交源码、许可与测试。运行 `npm run review:engines` 可分别校验运行依赖、执行模拟测试，生成 `release/review/adapter.md` 与 `release/review/speech.md`。也可追加 `-- adapter` 或 `-- speech` 只检查一类。新增引擎应把入口文件、锁文件、测试和人工检查项列入 [检查脚本](tools/review-engines.mjs)。列表摘要仅适用于所列文件。审核前请另存核对单并记录实际测试证据。

想从一个小功能开始，可以按[新增一个分镜专题](docs/contribute-theme.md)用现有标记生成草稿，先验证独立 HTML，再决定是否登记。运行 `npm run theme -- check` 可以检查当前目录。
