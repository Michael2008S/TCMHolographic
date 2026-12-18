# 观络本机版使用与构建

## 第一次打开

1. 从可信来源获取对应架构的包，先对照同一版的 `SHA256SUMS.txt`。预览包仅用于本机评估，尚未做 Windows 发布者签名或 Apple 开发者签名、公证。若系统阻止运行，请改用离线网页或自行从可信源码构建，保留系统防护。
2. Windows 在「设置 → 系统 → 系统信息」查看系统类型。x64 用 `*-win-x64-setup.exe`，ARM64 用 `*-win-arm64-setup.exe`，安装后从开始菜单打开观络。Mac 在“关于本机”查看芯片，Apple 芯片用 `*-mac-arm64.pkg`，Intel 用 `*-mac-x64.pkg`。按系统安装器提示安装到“应用程序”。系统可能要求认证。
   在 Debian 或 Ubuntu 上运行 `dpkg --print-architecture` 查看架构。`amd64` 选择 `*-linux-x64.deb`，`arm64` 选择 `*-linux-arm64.deb`。用系统软件安装器打开，安装完成后在应用列表搜索「观络」，卸载时在同一软件安装器移除 `guanluo`。
3. 不想安装时，解压便携包，双击 `打开观络.html`。建议使用支持 WebGL 2 的 Chrome。核心图谱、播放与提问无需账号或网络，打开外部原文时会联网。
4. 在“身体探索”点头面、胸腔、手部或足部。点“好奇一问”进入场景，查看简短说明、查阅出处或收藏。拖动旋转，滚轮缩放。点顶部“全部专题”进入十个专题，点“问一问”旁的“AI 教师”使用讲解、字幕、进度和测验。
5. 当前资料与三维位置仍待审核。请勿据此自行定位、针刺、用药或判断病情。请勿输入个人身份与健康资料。

## 本机 AI

默认使用离线图谱。点击“本机 AI”查看语音能力、模型状态和存储位置。便携版只提供说明，桌面版内置推理组件。首次启用可选择以下任一方式。

- “联网下载”连接 Hugging Face 的 Qwen 仓库，传输 639,446,688 字节。可取消、失败后重试，重试从头传输。预留至少 641 MB 可用空间和额外运行内存。
- “从文件导入”选择 [Qwen3-0.6B-Q8_0.gguf 的固定版本](https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/tree/23749fefcc72300e3a2ad315e1317431b06b590a)。只接受匹配的文件，不能导入任意 GGUF。SHA-256 为 `9465e63a22add5354d9bb4b99e90117043c7124007664907259bd16d043bb031`。

校验通过后点“启用模型”。启停会重载页面并结束对话，建议先保存学习进度。启动后进入“AI 教师”提问，页面标明生成或资料回退。无模型或加载失败可继续用离线图谱。点“停用并释放内存”保留模型，点“删除模型”确认后删除本应用管理的权重。讲稿、图谱与模型输出均有可能出错。原有 Ollama 命令行配置仅作可选分类用途。

## 本机数据与卸载

- 桌面版只绑定 `127.0.0.1:4177`，使用独立会话。退出窗口结束子进程。端口冲突时关闭冲突程序再重开，或使用便携版。源码预览使用 `127.0.0.1:4176`。
- 模型放在 Electron 用户数据目录的 `models` 下，具体位置见本机 AI 面板。浏览记录和学习数据使用当前应用或浏览器的本地存储。文件换位置、切换浏览器或更换模式前，先在“我的收藏”导出备份。导入会显示待覆盖数量，保留一份可恢复的旧副本。备份未加密，不含对话、音频或复核笔记。
- 如要清理个人记录，先清空收藏、重置学习记录，按需删除模型。卸载应用前退出所有窗口。Windows 使用系统“已安装的应用”，macOS 将“应用程序”中的观络移到废纸篓。卸载可能保留本机数据，包含历史恢复副本。完全移除前先确认并备份用户数据目录。
- 麦克风由用户主动开启。Mac 原生听写依赖 macOS 26 及已安装的简体中文听写资源，且构建时须包含原生组件。当前交叉构建的 Intel 与 Windows 包没有 Mac 原生语音组件。没有音色时使用字幕。

## 从源码构建预览包

建议 Node.js 24。首次构建需联网。先在仓库根目录执行以下命令。

```sh
npm ci
npm test
npm run build
npm run desktop:setup
```

在支持的 Mac 上，如需原生语音与语义索引，先用 Xcode 命令行工具执行 `npm run prepare:dictation` 和 `npm run prepare:semantic`，检查生成的 `.work/dictate`、`.work/match`、`.work/graph-vectors.json`。仅在构建主机与目标架构相同时附带。

| 构建命令 | 本机产物 |
| --- | --- |
| `npm run desktop -- win32 x64` | `release/win32-x64/*-setup.exe` |
| `npm run desktop -- win32 arm64` | `release/win32-arm64/*-setup.exe` |
| `npm run desktop -- darwin arm64` | `release/darwin-arm64/*.pkg` |
| `npm run desktop -- darwin x64` | `release/darwin-x64/*.pkg` |
| `npm run desktop -- linux x64` | `release/linux-x64/*.deb` |
| `npm run desktop -- linux arm64` | `release/linux-arm64/*.deb` |

Mac 打包需要 macOS、codesign 与 pkgbuild。Electron 和 electron-builder 版本由 `desktop/package-lock.json` 锁定，推理组件按架构从 `runtime/package-lock.json` 安装，不内置模型。可选本地 Electron 压缩包放到 `.work/archives`，文件名沿用官方版本和架构，构建时核对锁定版本的校验值。打包不上传成品。

桌面入口关闭 Node 集成，开启上下文隔离与渲染沙箱。本机服务在单独进程中运行。`--smoke-test` 使用临时用户目录检查页面、三维模型、手部切换和模型面板。指定 `GUANLUO_SMOKE_GGUF` 后还可测试真实权重，使用前确认有足够磁盘空间，测试目录需另行清理。仅在空白测试环境运行 [安装回归工作流](../.github/workflows/desktop.yml)。工作流会实际安装应用。

当前命令构建的是待审预览。`npm run review` 输出待核对清单，`npm run build:public` 在资料不齐时拒绝生成正式页。未完成授权与医学复核、平台签名和干净机器验收前，请勿把预览包作为正式包发布。

## 验证与下载

向 GitHub 的 `ci/preview-*` 测试分支推送或手动运行桌面工作流，在临时运行器分别测试六种系统与处理器组合。每台机器核对架构，安装并启动应用，在隔离档案保存收藏、课堂位置与偏好，重装后验证恢复。Windows 和 Linux 同时检查卸载。安装脚本只用于空白测试环境。

成功的作业保留安装包和同名架构的 JSON 记录七天。发布前逐项核对提交、应用版本、图谱构建编号、文件大小与 SHA-256。CI 不上传测试数据或模型，也不会自动创建发行版。Apple 芯片 Mac 的拖放式 DMG 另在配有本机组件的 Mac 上构建和验证。
