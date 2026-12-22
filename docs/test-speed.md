# 观络测试工程记录

## P0 诊断

- 基准取自 4.14.0-preview.1 构建 1a9b2b64de 的完整验收。串行任务合计 5,484,936 ms。保留原始归档，不能把日志字节数当成模型计费 Token。
- 子进程曾将全量 TAP、构建和浏览器日志写入对话。现按任务直接写入独立目录 logs，progress.json 记录已结束任务，results.json 保留逐项状态，summary.json 用于简短回报。进程被信号终止同样算失败。
- 新增 test:quick（全部单测）、test:changed（工作区对 HEAD，可传 -- --base <commit>）、test:core（core 和 roadmap）、test:version（4.12.1 至 4.14）。后三者均含单测。增量映射见 tests/test-plan.mjs，未知文件回退完整回归。仅定向开发模式额外复制源码目录内未忽略的新文件，完整验收沿用 Git 跟踪快照。
- 同名 day、immersive 和 sceneMedia 分组参数不同，必须以组和用例联合识别。定向产物放在 .work/focus-*，不占用完整回归的两个保留名额。
