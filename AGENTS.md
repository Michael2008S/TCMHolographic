# 观络开发与测试

- 每完成一个功能，在提交前运行一次 `npm run test:changed`。如果该功能已经提交，使用 `npm run test:changed -- --base <功能开始前的提交>`，覆盖这个功能的全部改动。测试失败时先修复并复测。
- 日常优先完成功能开发和增量测试。遇到未映射改动时补对应检查或说明覆盖范围，不自动转为全量。全部功能完成后按需运行 `npm run test:quick`。只有用户明确要求全量回归时才启动 `npm run test:full`，届时先确认新文件已纳入 Git，等待完整结果并报告通过、失败和未验证项。
- 优先查看 `summary.json` 和 `report.md`，按需读取失败日志。命令和覆盖范围见 [测试工程说明](docs/test-speed.md)。
- Chrome 测试统一在 Codex 沙箱外执行，使用临时浏览器档案和本机回环服务。审批超时或预检查失败时停止浏览器批次，禁止回退到沙箱内试启动或移除环境标记。纯单测可在沙箱内运行。新浏览器脚本从 tests/chrome.mjs 导入 chromium。
- 日常开发、页面调试和快速浏览器验证优先使用 Ego Lite。先执行 `ego-browser skill`，在一个独立任务空间中操作，结束后关闭测试标签。命令不在 PATH 时可用 `~/.local/bin/ego-browser`。纯单测仍用 `npm run test:quick`。提交前继续执行变更检查，完整回归使用沙箱外 Chrome 与 Playwright。
- Ego Lite 三维与离线检查使用当前构建的 release/pwa，调用 tools/pwa-server.mjs 的 serve 在随机回环端口提供服务。确认 WebGL 2 可用，打开“安装”，等“离线就绪”和 Service Worker 接管后再关闭服务。仅模拟测试标签断网，重载后核对构建号、离线状态、Service Worker 响应和三维人体截图，切换“观察手部”核对局部模型，最后恢复该标签网络。禁止清理用户浏览器的全局缓存和个人数据。
