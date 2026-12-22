# 观络测试工程记录

## P0 诊断

- 基准取自 4.14.0-preview.1 构建 1a9b2b64de 的完整验收。串行任务合计 5,484,936 ms。保留原始归档，不能把日志字节数当成模型计费 Token。
- 子进程曾将全量 TAP、构建和浏览器日志写入对话。现按任务直接写入独立目录 logs，progress.json 记录已结束任务，results.json 保留逐项状态，summary.json 用于简短回报。进程被信号终止同样算失败。
- 新增 test:quick（全部单测）、test:changed（工作区对 HEAD，可传 -- --base <commit>）、test:core（core 和 roadmap）、test:version（4.12.1 至 4.14）。后三者均含单测。增量映射见 tests/test-plan.mjs，未知文件回退完整回归。仅定向开发模式额外复制源码目录内未忽略的新文件，完整验收沿用 Git 跟踪快照。
- 同名 day、immersive 和 sceneMedia 分组参数不同，必须以组和用例联合识别。定向产物放在 .work/focus-*，不占用完整回归的两个保留名额。
- test:retry 读取最近一次已结束记录，也可用 npm run test:retry -- validation-XXXXXX 指定目录名。成功记录拒绝复测。预览仅重建依赖并复测失败用例，接收失败重跑整个接收矩阵，单测始终重跑，上游或索引不明回退完整回归。新结果独立保存，不冲销原失败。修复完成仍以全量运行验收。

## P1 浏览器与调度

- 普通预览分组复用只监听本机的 Chrome 进程，每次 preview 重新连接并创建上下文，结束即断开。每次预览套件先验证同源 Cookie 和本地存储不会跨连接泄漏。站点、工作台和连续动画保留独立进程。普通预览以字体就绪和连续绘制帧代替固定 700 ms 等待，脚本内的功能断言和截图仍执行。
- 六个可用逻辑核心且内存至少 15 GiB 时，启动两个预览队列，并行执行跨版接收；TEST_SERIAL=1 可复现串行。站点、工作台、连续巡览在两队列完成后依次执行。统计脚本等接收和预览都退出才可改写站点。
- 遇到部分脚本用 import.meta.url 定位，还有脚本用工作目录定位。第二队列复制源码和构建，单独写证据，结束统一归档，重名证据另存 duplicate-evidence。每例日志在 .work/logs。定向检查 v40 也需站点进度页，已补齐准备步骤。
- 首轮版本回归发现 verseShare、versePlaces、groupReview 使用 Download.path()，连接浏览器时 Playwright 禁止直接读取远端路径。调度器现在对涉及该 API 的脚本保留本机启动，继续校验真实下载文件。测试脚本的 npm 命令会被 src/library.js 和 releaseFamilies.js 引入页面，故构建标识随 package.json 改变，比较时单独列出两次标识。
- 历史版本仍从固定的 Git 提交提取源码并执行全部解析断言。仅缓存 dist/index.html，键包含提交、Node、平台架构及依赖锁文件，命中还需校验 SHA-256 和页面版本。损坏重建，CI 或 TEST_NO_CACHE=1 禁用。test:compat:sample 仅供开发检查最早版、发布版、最近版及关键能力边界，写独立的 compatibility-sample.json。完整回归依然运行所有版本的真实浏览器场景。

## P2 快速反馈

- npm run test:frames 调用页面原有的时间轴输入，使巡览暂停在每条经脉的 0、350、650、965 刻度。先检查竖屏 12 条经脉的进度、光点边界和换段提示。首轮发现重复切换起始肺经会重置镜头，改成沿用真实起点，48 帧均通过。此命令仅供开发，完整回归继续运行原始三视口逐帧连续播放检查。
- 每次结束生成 report.md，包含分项用时、失败日志链接及最慢八个用例。预览缺组、漏项、重复、混合构建或非零退出均不能通过。npm run test:compare -- <旧版 evidence 目录> <本次 validation 目录> 核对 V4.14 存档的 Node spec 单测名称、任务名称、每个预览组和接收矩阵。旧版串行用时按任务相加，新版用从启动准备到验收完成的实际经过时间。报告对比不修改旧归档。

## 开发约定

1. 小改动先跑 npm run test:changed，连续开发可用 -- --base 指定进入本轮前的提交。新模块在 tests/test-plan.mjs 维护关联，跨模块不确定时执行完整回归。
2. 诊断先读 summary.json 和 report.md，仅失败时查看对应日志和截图。运行中只看 progress.json 及 logs/preview.log 末尾，无需将完整输出送入对话。复测保留独立结果。
3. 发布或成批功能交付前执行 npm run test:full。全量验证只含 Git 已跟踪文件，应先纳入新文件。完整记录由现有清理工具轮换，定向记录独立保留。敏感凭据、真实服务、系统 WebKit 和真机人工测试仍按各自既有流程处理，不能由浏览器模拟通过推断。
