# 观络 2.1 预览版验收

在源码根目录安装锁定依赖，使用 Node.js 22.12 或更新版本和本机 Chrome。下面的检查不需要模型或云端密钥。使用测试浏览器的临时档案，手势和移动设备是模拟的。语音交互检查使用合成的会话事件和模拟收音，跳过课堂的原生朗读检查。

```sh
npm ci
npm run build:site
npm run review
npm test
node tests/preview-suite.mjs
```

如果只需要检查某几组，可以用 `node tests/preview-suite.mjs story exhibits`。完整检查包含长时间播放，请等待各组结束。每组会把构建标识、用时和退出状态写入 `.work/next/check-组名.json`。一个用例出错后会继续收集其他结果，只要有失败用例，命令就以非零状态退出。首次构建和测试要预留本机存储空间。

| 组名 | 复验范围 |
| --- | --- |
| `core` | 既有桌面和移动端交互、课堂、测验、离线复核索引、便携服务、模拟模型与页面之间的调用 |
| `body` | 心跳与呼吸独立开关、拆解与内侧漫游、透视与意象、并列沙盘、山水、时辰和原典 |
| `story` | 初次体验和八个主题入口、三种提问入口、插问、字幕、临时图层、原机位续讲、肺经双线、专题、足迹和备份 |
| `exhibits` | 保存《内经图》、内部漫游和 30 秒短片，刷新后对比校准区域的像素与进度 |
| `site` | 独立 PWA、静态体验站、断网重启和触摸操作，绑定临时回环端口。不会发布站点 |
| `film` | 手机竖屏 390 × 664、横屏 844 × 390、桌面 1440 × 900。逐帧检查十二经脉、光点与标注。默认双倍速度，可设置 `SPEED=1` 以常速复验 |

### 怎样看巡览记录

每个尺寸都有一份 `.work/next/film-*.json`。`near` 为前侧，`far` 为被遮挡的投影，`gap` 为光点隐去的帧数，`transfers` 记录换段提示。按图谱编号换行时不会跨空白绘制直线。只有胃经 ST6 到 ST7、ST8 到 ST9，以及膀胱经 BL40 到 BL41、BL54 到 BL55 会进入换段。`errors` 记录越界和遮挡。帧数随主机负载变化。

### 可选检查

- `node tests/portable.mjs` 在系统临时目录创建服务并移除测试副本，不连接模型。`npm run build:service` 生成独立服务包，见[运行说明](portable.md)。
- [本机教师与可选模型](projection.md)介绍图谱约束、Ollama 和 DeepSeek 验证范围。`npm run check:provider` 只看配置。自动化检查不会使用真实 DeepSeek 凭据。
- 已备好本机模型和原生运行组件的源码目录可运行 `npm run test:models` 检查导入、切换和删除。测试使用临时目录中的模型副本。
- Apple 芯片 Mac 可以使用 `npm run desktop:setup` 后运行 `npm run mac:dmg` 制作本地预览。应用复制启动检查使用 4187 端口。完整的交互复验可执行下方命令，使用独立临时档案及 4188 端口。普通桌面应用仍使用 4177。不要同时运行两个相同的测试。

```sh
GUANLUO_STAGE_APP=release/darwin-arm64/mac-arm64/观络.app/Contents/MacOS/观络 node tests/stage.mjs
```

这些测试不构成医学、空间、素材授权或正式分发验证。复核工作参见[内容复核说明](review.md)。真实设备语音、环境回声与系统安装许可应在对应条件下单列记录。
