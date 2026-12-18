# 观络官网访问统计

## 配置

只有正式官网 https://michael2008s.github.io/TCMHolographic/ 的首页和 atlas.html 接受统计。下载版、本机服务、其他域名和个人部署默认关闭。构建时使用环境变量，未提供或为空时不嵌入任何统计模块。请使用网站数据流的 G- 衡量 ID，不要输入账号密码、API 密钥或 GTM 容器编号。

1. 在 [Google Analytics 管理](https://analytics.google.com/) 中为官网创建 GA4 网站数据流，关闭[增强型衡量](https://support.google.com/analytics/answer/9216061?hl=zh-Hans)，尤其是站内搜索、表单、出站点击。保持 Google 信号、广告个性化、用户提供的数据收集和跨域跟踪关闭，不要关联广告目的地。
2. 在仓库根目录安装依赖后，用自己的 ID 替换下方占位符。统计仅注入 release/site 目录下两个页面，服务工作线程的缓存版本会随配置变化。静态站点须重新构建和部署才能变更配置。

```sh
GUANLUO_GA4_ID=G-XXXXXXXXXX npm run build:site
```

3. 正式接入后，先在浏览器网络面板确认拒绝时没有 Google 请求，再同意统计，用 GA4 实时报告核对事件。调试设备可按 [Google 事件指南](https://developers.google.com/analytics/devguides/collection/ga4/events?hl=zh-cn) 使用 DebugView。站点没有全局启用调试。
4. 如需关闭，去掉变量重新运行 `npm run build:site` 后重新部署。已打开的旧 PWA 窗口需关闭并联网重开以更新缓存。

## 建立漏斗

在 GA4「探索」中新建[漏斗探索](https://support.google.com/analytics/answer/9327974?hl=zh-Hans)，用事件名称完全匹配下面的条件，步骤间允许其他事件。建议按用户数统计，按设备类别拆分。配置仅在所选 GA4 媒体资源生效，网站构建不访问 Google 管理账号。

| 目标 | 依次配置的事件 | 分析口径 |
| --- | --- | --- |
| 首屏演示 | `home_view` → `demo_start` → `demo_complete` → `atlas_enter` | 封闭漏斗，完整播放允许暂停续播，拖动跳转不计完成 |
| 主动探索 | `atlas_enter` → `explore_active` → `ai_interaction` → `storyboard_play` | 开放漏斗，保留直达图谱的访问 |
| 安装 | `home_view` → `atlas_enter` → `explore_active` → `pwa_install` | 单独观察首页直接安装和不支持安装事件的浏览器 |
| 回访 | `home_view` 或 `atlas_enter` → `return_week` | 按首次同意且联网访问后满 168 小时至未满 192 小时计算，单一浏览器存储中仅发一次 |

建议将 `explore_active` 和 `pwa_install` 标为关键事件。安装成功只认浏览器 appinstalled 通知。独立窗口打开记录 `pwa_launch`，与安装事件分开，不将 iOS 手动添加主屏幕推算成安装成功。离线使用不会补报。浏览器限制、分隔存储、清除站点数据、拒绝或撤销授权都会影响回访数据。

## 事件口径

- `page_view` 每次页面加载至多一个。以事件级自定义维度登记 `traffic_group`，只保留 direct、github、search、social、internal、other，来源缺失时归 direct。页面地址为固定官网路径，原始来源地址、搜索词和 URL 参数不用于归因。
- `body_interact` 每次绑定后首次拖动、缩放或旋转。切换图层记 `layer_change`，开始循行记 `meridian_play`，进入手动解剖视图记 `organ_explore`。
- 古籍、沙盘、内经图、时辰分别记 `classic_read`、`simulation_start`、`neijing_open`、`clock_explore`。上述人体与专题交互、播放分镜或恢复位置首次出现时记 `explore_active`。
- `ai_interaction` 表示图谱或教师提问、示例提问或分镜文字插问，含本机规则回答。语音输入启动记 `voice_interaction`，不代表识别成功。打开分镜播放器记 `storyboard_play`，包含暂停恢复。
- 手动写入新位置成功记 `exploration_save`，恢复已保存画面成功记 `exploration_resume`。收藏、自动足迹和问题内容不进入事件参数。
