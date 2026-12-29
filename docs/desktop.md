# 观络本机版使用与构建

## 源码预览的启动与恢复

普通桌面版始终使用本机 4177 端口。启动时核对服务和图谱的版本、构建号。错误提示仅显示固定分类和处理步骤。释放端口或解决权限、空间问题后选「重试」，无需切换浏览器地址、删除个人资料或强行结束其他程序。页面已经打开时，重试会重新载入，未保存的文字可能丢失。程序文件缺失或版本混用时，退出后重新取得完整程序。保留用户目录。不要把原用户目录用于测试安装包。

开发者运行 `npm run build && node tests/desktopRecovery.mjs`，可在临时目录验证端口占用、原址重试、访问隔离、意外退出和不完整安装。这项测试使用独立的临时目录。

### 预览并导出诊断

从桌面菜单「帮助 → 预览并导出诊断」或启动失败提示中的「导出诊断」进入。先查看完整 JSON，再选择新文件名。文件仅含应用和 Electron 版本、图谱构建号、系统与处理器类别、本机服务状态、最近一次错误类别及可用空间区间。不会写入原始异常、路径、用户名、密钥、问答、录音或记录。只在本机保存，不自动发送、不覆盖已有文件。

### 更新提醒

桌面「帮助 → 检查桌面更新」需要确认后才联网。可单独勾选「启动时检查更新」，默认关闭。开启后每次启动最多自动检查一次，两次自动检查至少相隔 24 小时。关闭开关会取消进行中的自动检查。无网时可继续使用原版。

程序通过 [GitHub 公开发行列表](https://docs.github.com/en/rest/releases/releases#list-releases) 查询最近 50 条发行记录。请求使用固定的项目地址和客户端名称，不附当前版本、架构、用户凭据或个人记录，服务方能看到连接地址。程序在本机匹配当前系统和架构，忽略草稿及无匹配安装包的版本。稳定版只提示更高的稳定版，预览版也提示新预览。仅在确认后用系统浏览器打开项目发行页。程序不下载、不安装、不自行验证安装包签名。升级前请核对发布者、签名、摘要并备份本机资料。

## 第一次打开

<!-- published-preview -->
**已发布的待审预览 v5.132.0-preview.1**　构建 `d13d9411e7`　[在线图谱](https://michael2008s.github.io/TCMHolographic/atlas.html) · [GitHub 发布说明与 SHA-256](https://github.com/Michael2008S/TCMHolographic/releases/tag/v5.132.0-preview.1)

> [!WARNING]
> **Apple 芯片 Mac 用户请暂缓使用本版 PKG。** 安装程序显示成功后，系统未能通过应用校验。请保留系统安全设置，改用在线图谱或离线便携版。修复将在下个版本提供。

[Windows x64 EXE](https://github.com/Michael2008S/TCMHolographic/releases/download/v5.132.0-preview.1/GuanLuo-5.132.0-preview.1-win-x64-setup.exe) · [Apple 芯片 Mac PKG（暂缓使用）](https://github.com/Michael2008S/TCMHolographic/releases/download/v5.132.0-preview.1/GuanLuo-5.132.0-preview.1-mac-arm64.pkg) · [便携版 ZIP](https://github.com/Michael2008S/TCMHolographic/releases/download/v5.132.0-preview.1/GuanLuo-5.132.0-preview.1-portable.zip) · [源码 ZIP](https://github.com/Michael2008S/TCMHolographic/releases/download/v5.132.0-preview.1/GuanLuo-5.132.0-preview.1-source.zip)

下载前请核对发布版本。当前源码可能含尚未发布的改动。安装前请比对发布说明中的文件名和 SHA-256。在线图谱的版本可在「使用指南」查看。
<!-- /published-preview -->

1. 在 Windows「设置 → 系统 → 系统信息」确认系统类型为 x64，按 EXE 安装向导操作后，从开始菜单打开「观络」。
2. 在 Mac 的「关于本机」确认使用 Apple 芯片，退出旧版，打开 ARM64 PKG 并按向导安装，再从「应用程序」启动。也可解压便携包，双击「打开观络.html」。
3. 预览包未做 Windows 发布者签名，Mac 仅做临时签名，未经 Developer ID 签名和公证。如遇拦截请保留系统安全设置。可在浏览器[打开同版在线图谱](https://michael2008s.github.io/TCMHolographic/atlas.html)，等到显示「离线就绪」后再断网。
4. 在“身体探索”点头面、胸腔、手部或足部。点“好奇一问”进入场景，查看简短说明、查阅出处或收藏。拖动旋转，滚轮缩放。点顶部“全部专题”进入十个专题，点“问一问”旁的“AI 教师”使用讲解、字幕、进度和测验。
5. 当前资料与三维位置仍待审核。请勿据此自行定位、针刺、用药或判断病情。请勿输入个人身份与健康资料。

## 本机 AI

**可选的 DeepSeek**　在「本机 AI → DeepSeek · 云端 API」输入个人密钥并选择 Flash 或 Pro。保存无需联网。Mac 使用钥匙串，Windows 用当前用户的 DPAPI 保护密钥。「测试连接」会发出一次可能计费的固定请求。保存后重新提问，再选择云端编排或导读。共享电脑上不要保存密钥。卸载前可在原处删除本机配置。[使用与数据说明](projection.md#deepseek)

默认使用离线图谱。点击“本机 AI”查看语音能力、模型状态和存储位置。便携版只提供说明，桌面版内置推理组件。首次启用可选择以下任一方式。

- “联网下载”连接 Hugging Face 的 Qwen 仓库，传输 639,446,688 字节。可取消、失败后重试，重试从头传输。预留至少 641 MB 可用空间和额外运行内存。
- “从文件导入”选择 [Qwen3-0.6B-Q8_0.gguf 的固定版本](https://huggingface.co/Qwen/Qwen3-0.6B-GGUF/tree/23749fefcc72300e3a2ad315e1317431b06b590a)。只接受匹配的文件，不能导入任意 GGUF。SHA-256 为 `9465e63a22add5354d9bb4b99e90117043c7124007664907259bd16d043bb031`。

校验通过后点“启用模型”。启停会重载页面并结束对话，建议先保存学习进度。启动后进入“AI 教师”提问，页面标明生成或资料回退。无模型或加载失败可继续用离线图谱。点“停用并释放内存”保留模型，点“删除模型”确认后删除本应用管理的权重。讲稿、图谱与模型输出均有可能出错。原有 Ollama 命令行配置仅作可选分类用途。

## 本机数据与卸载

- 桌面版只绑定 `127.0.0.1:4177`，使用独立会话。退出窗口结束子进程。端口冲突时关闭冲突程序再重开，或使用便携版。源码预览使用 `127.0.0.1:4176`。
- 模型放在 Electron 用户数据目录的 `models` 下，具体位置见本机 AI 面板。浏览记录和学习数据使用当前应用或浏览器的本地存储。文件换位置、切换浏览器或更换模式前，先在“我的收藏”导出备份。导入会显示待覆盖数量，保留一份可恢复的旧副本。备份未加密，不含对话、音频或复核笔记。
- 身体年轮、关注与七天打卡另用「七天回顾 → 数据与隐私」备份。这三类数据不会进入收藏备份。备份文件是明文，默认不含备注。恢复时会替换这三类数据，缺失的备注也会被移除。临时记录不会随应用重启保留。
- 如要清理个人记录，先清空收藏、重置学习记录，并在「数据与隐私」核对后清空观察数据，按需删除模型。卸载应用前退出所有窗口。Windows 使用系统“已安装的应用”，macOS 将“应用程序”中的观络移到废纸篓。卸载可能保留本机数据，包含历史恢复副本。完全移除前先确认并备份用户数据目录。
- 麦克风由用户主动开启。Mac 原生听写依赖 macOS 26 及已安装的简体中文听写资源，且构建时须包含原生组件。Windows 包使用系统朗读。没有音色时使用字幕。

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
| `npm run mac:dmg:only` | `release/dmg-arm64/*-mac-arm64.dmg`，仅生成磁盘映像与校验值，不生成 PKG 或启动应用 |
| `npm run desktop -- win32 x64` | `release/win32-x64/*-setup.exe` |
| `npm run desktop -- win32 arm64` | `release/win32-arm64/*-setup.exe` |
| `npm run desktop -- darwin arm64` | `release/darwin-arm64/*.pkg` |
| `npm run desktop -- linux x64` | `release/linux-x64/*.deb` |
| `npm run desktop -- linux arm64` | `release/linux-arm64/*.deb` |

构建 M 系列 DMG 需要 Apple 芯片 Mac、codesign 和 hdiutil。构建 PKG 还需要 pkgbuild。其余目标保留供自行构建。Electron 和 electron-builder 版本由 `desktop/package-lock.json` 锁定，推理组件按架构从 `runtime/package-lock.json` 安装，不内置模型。可选本地 Electron 压缩包放到 `.work/archives`，文件名沿用官方版本和架构，构建时核对锁定版本的校验值。打包不上传成品。

桌面入口关闭 Node 集成，开启上下文隔离与渲染沙箱。本机服务在单独进程中运行。`--smoke-test` 使用临时用户目录检查页面、三维模型、手部切换和模型面板。指定 `GUANLUO_SMOKE_GGUF` 后还可测试真实权重，使用前确认有足够磁盘空间，测试目录需另行清理。仅在空白测试环境运行 [安装回归工作流](../.github/workflows/desktop.yml)。工作流会实际安装应用。

在安装回归工作流里，手动选 `preview-build` 可以在 Windows x64 和 Apple 芯片 Mac 上分别从源码构建并测试。发布后选 `preview-check`，指定发布标签，并从本地打包回执填写两个安装包各自的 SHA-256。测试机先从公开下载地址取回对应安装包，核对摘要后再安装、启动、重装和检查资料恢复。Windows 还会检查卸载。两种预览检查都不再上传一份安装包。

当前命令构建的是待审预览。`npm run review` 输出待核对清单，`npm run build:public` 在资料不齐时拒绝生成正式页。未完成授权与医学复核、平台签名和干净机器验收前，请勿把预览包作为正式包发布。

## 验证与下载

维护者在实际发布后用发布回执更新 `docs/published-preview.json`，将四份附件放在同一目录，执行 `node tools/downloads.mjs 附件目录 --sync`。文件大小和摘要均通过校验后，README 与本页会同步更新。只运行 `node tools/downloads.mjs` 可离线检查两个入口。仅在核实同一标签已在 Gitee 发布后，才在回执中填写 `giteeRelease` 的完整发布链接。

本机有两份桌面测试程序时，可在同一工作目录顺序运行 `node desktop/test-profile.mjs 旧版可执行文件 before` 和 `node desktop/test-profile.mjs 新版可执行文件 after`。命令在 `.work/` 建临时档案，通过 4188 测试端口核对课程、偏好、收藏、三维书签和版本升级。若旧版提供七天观察，还会填入一条虚构的年轮备注、一个关注和一次打卡，在新版读取并核对备份隐私默认值。新版维护菜单用模拟对话框核对诊断与更新开关。请勿用日常用户目录或并发占用同一测试端口。单个版本运行 `roundtrip` 可验证同版重启。

向 GitHub 的 `ci/preview-*` 测试分支推送或手动运行桌面工作流，在临时运行器分别测试五种系统与处理器组合。每个架构核对安装与启动，在隔离档案保存收藏、课堂位置与偏好，重装后验证恢复。Mac 客户端仅支持 Apple 芯片，安装和三维回归均在原生 arm64 环境执行。Windows 和 Linux 同时检查卸载。安装脚本只用于空白测试环境。

成功的作业保留安装包和同名架构的 JSON 记录七天。发布前逐项核对提交、应用版本、图谱构建编号、文件大小与 SHA-256。CI 不上传测试数据或模型，也不会自动创建发行版。Apple 芯片 Mac 的拖放式 DMG 另在配有本机组件的 Mac 上构建和验证。

## 从 Gitee 合并分卷（仅适用于提供分卷的历史版本）

GitHub 提供单文件安装包。选择 Gitee 分卷时，请下载同一版本、平台和架构的 `.part1.zip` 与 `.part2.zip`。解压其中一个，在新版 Chrome 中双击打开「合并安装包.html」，同时选择原来的两个 ZIP，校验通过后点「保存安装包」。也可以同时选择两卷解压出的 `.001` 和 `.002`。所有读取、校验与合并都在本机完成，不需要联网。

请再对照发布页的 `SHA256SUMS.txt` 核对完整文件。合并页自带的摘要只用来检查分卷和合并结果，无法代替独立的来源核对。

构建者使用 Python 3 运行 `python3 tools/release-parts.py 新输出目录 安装包路径…`，一次可传多个文件。每卷包含安装包的一半和同一份合并页。脚本只接受指定命名且不超过 188,000,000 字节的文件。使用 `node tests/release-parts.mjs` 测试临时样本，命令后追加真实包路径可验证下载文件与原包一致。
