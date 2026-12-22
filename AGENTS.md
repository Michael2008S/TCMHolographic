# 观络开发与测试

- 每完成一个功能，在提交前运行一次 `npm run test:changed`。如果该功能已经提交，使用 `npm run test:changed -- --base <功能开始前的提交>`，覆盖这个功能的全部改动。测试失败时先修复并复测。
- 本轮全部功能开发完成后，确认新文件已纳入 Git，再运行一次 `npm run test:full`。等待完整结果，报告通过、失败和未验证项。增量测试和局部复测不能代替最终完整回归。
- 优先查看 `summary.json` 和 `report.md`，按需读取失败日志。命令和覆盖范围见 [测试工程说明](docs/test-speed.md)。
