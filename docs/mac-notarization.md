# 观络 · Apple 芯片 Mac 签名与公证

## 当前能用什么

还没有 Developer ID 的开发者可以离线演练。普通用户可直接打开纯本地版目录里的 `打开观络.html` 体验网页功能，原生语音与模型功能需要桌面版。旧的两个预览安装包都没有正式签名，请保留 Gatekeeper。

## 开发者首次配置

1. 使用已加入 [Apple Developer Program](https://developer.apple.com/programs/) 的团队。由账户持有人按 [Apple 的证书流程](https://developer.apple.com/help/account/certificates/create-developer-id-certificates/) 配置同一团队的 Developer ID Application 和 Developer ID Installer。前者签应用，后者签安装包。钥匙串的“我的证书”中每项都应带私钥。Apple Development 不能替代它们。
2. 在 Apple 芯片 Mac 上安装 Xcode 命令行工具和原生 Node.js 22.12 以上版本。在自己的终端中执行下方命令，按提示选择凭据方式。采用 Apple 账户方式时请使用 App 专用密码。不要将密码、私钥或证书发给他人、写进仓库或放在命令参数中。
3. 打开签名工具选 1 检查。多个团队可先在终端设置 `GUANLUO_TEAM_ID`，已有其他钥匙串配置可设置 `GUANLUO_NOTARY_PROFILE`。公证凭据应与签名团队一致。正式签名、校验公证凭据、提交和在线验证需要联网。

```sh
xcrun notarytool store-credentials GuanLuo-notary
```

## 给现有预览包签名

把工具目录与两个原始预览目录放在同一层。保留预览包的原名和文件内容。工具只接受经核对的 2.0.0-preview.1 纯本地版及 2.0.0-preview.2 DeepSeek 版的 SHA-256，先复制再处理。只需保留要处理的那个版本。

- 双击工具目录中的“签名与公证.command”。选 2 或 3 在本机临时签名、重新打包、解包并启动测试。演练不上传，也不能代替 Apple 验证。
- 选 4 或 5 分别给纯本地版或 DeepSeek 版签名，并向 Apple 上传签过名的安装包。公证只提交最外层 PKG。保留工具目录及隐藏的 `.work`，等待期间中断可重新打开工具。工具不会上传聊天记录、用户模型或 Git 仓库，不推送 GitHub。
- 只有通过公证、装订票据、校验、Gatekeeper 评估和启动检查，才在 `release/darwin-arm64-notarized/<提交编号>/` 生成带 `-notarized.pkg` 后缀的文件。校验和对应装订后的文件。不要分发 `.work`、回执、日志、原始预览包或开发者工具。

## 从源代码操作

在仓库根目录执行。独立工具目录不需要安装 npm 依赖。仓库里的 `desktop/mac-notarize.command` 可用 `GUANLUO_PREVIEW_DIR` 指定预览目录所在的父目录。

| 操作 | 命令 |
| --- | --- |
| 检查本机身份与公证凭据 | `npm run mac:check` |
| 离线演练已知预览包 | `npm run mac:rehearse -- "/路径/原包.pkg"` |
| 给已知包签名并提交 | `npm run mac:preview -- "/路径/原包.pkg"` |
| 从当前源码构建并提交 | 完成项目依赖、语音和语义组件准备后执行 `npm run desktop:setup` 和 `npm run mac:release` |
| 继续查询并验证 | `npm run mac:resume` |
| 再次验证已公证的文件 | `npm run mac:verify -- "/路径/已公证包.pkg"` |

已有的 `npm run desktop -- darwin arm64` 只生成开发预览，输出在 `release/darwin-arm64/`。不能用它判断正式分发是否成功。

## 失败处理与最终验收

- 若等待超时或网络中断，已有 `.work/mac-notary/receipt.json` 时重新打开工具即可。编号和包摘要必须匹配。若提交期间中断且未写入回执，先执行 `xcrun notarytool history --keychain-profile GuanLuo-notary` 查明是否已上传，避免重复提交。
- 如果状态为 Invalid 或 Rejected，查看本机 `.work/mac-notary/notary-log.json`。确认失败后将本次 `.work/mac-notary` 整个目录改名归档，再修复源码、重新构建。每次只处理一个包。
- [Apple 公证规范](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution)与[打包指南](https://developer.apple.com/documentation/xcode/packaging-mac-software-for-distribution)要求的正式路径包含 Developer ID、强化运行时和安全时间戳。脚本逐层签原生文件、框架、辅助应用、主程序。仅主程序与 Electron 辅助应用允许 JIT，仅主程序额外申请音频输入。保持动态库验证。临时签名没有团队身份，仅限开发预览。
- 正式分发前，在另一台默认安全设置、未装过观络的 Apple 芯片 Mac 上，用浏览器下载后校验摘要。双击 PKG，通过系统安装器的确认和授权，检查“应用程序”中的观络能首次启动。再检查离线开机启动应用、语音权限同意与拒绝、本地推理，以及覆盖升级后收藏和本地模型是否保留。安装器可能要求管理员授权。请勿关闭系统防护。
- 自动检查使用解包应用和隔离数据，启动测试使用 4187 端口。日常应用需要 4177 端口，测试前应正常退出仍在运行的旧版观络。公证不会完成内容审核或自动发布项目，仍需遵循仓库的公开发布检查。
