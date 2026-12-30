# 观络官网访问统计

## 配置

默认不统计。仅构建时明确启用的 HTTPS 站点首页和 atlas.html 接受统计。第三方站点须同时设置自己的 ID 和以逗号分隔的完整站点根地址。域名、端口和子路径均精确匹配，复制到其他站点不会启用。官方 ID 只允许 tools/analytics-config.mjs 中列出的站点。构建时使用环境变量，未提供或为空时不嵌入任何统计模块。请使用网站数据流的 G- 衡量 ID，不要输入账号密码、API 密钥或 GTM 容器编号。

1. 在 [Google Analytics 管理](https://analytics.google.com/) 中为官网创建 GA4 网站数据流，关闭[增强型衡量](https://support.google.com/analytics/answer/9216061?hl=zh-Hans)，尤其是站内搜索、表单、出站点击。保持 Google 信号、广告个性化、用户提供的数据收集和跨域跟踪关闭，不要关联广告目的地。
2. 在仓库根目录安装依赖后，用自己的 ID 替换下方占位符。统计入口仅注入 release/site 目录下两个业务页面，另生成同源隔离页 ga.html，服务工作线程的缓存版本会随配置变化。静态站点须重新构建和部署才能变更配置。

```sh
GUANLUO_GA4_ID=G-XXXXXXXXXX GUANLUO_GA4_SITES=https://atlas.example.org/,https://mirror.example.org/atlas/ npm run build:site
```

观络官方站点为 https://michael2008s.github.io/TCMHolographic/ 、https://guanluo-340ytzin.edgeone.dev/ 、https://guanluo.vercel.app/ 、https://guanluo.dpdns.org/ 和 https://www.guanluo.dpdns.org/ 。仅首页、index.html 和 atlas.html 启用。域名列表不包括其他预览子域名。新域名和 www 共用 EdgeOne 产物。裸域名 301 跳转时以最终页面的 www 主机名计数，周报不把跳转当成另一次访问。授权列表不改变 DNS，也不共享身份标识。

观络官方站点的公开衡量 ID 为 `G-ZGDM9XL78C`。重新发布该站点使用 `GUANLUO_GA4_ID=G-ZGDM9XL78C npm run build:site`，同时部署 ga.html 和 sw.js。验证时应检查真实的 /g/collect 请求及实时报告，确认每个页面只产生一次 page_view，且页面地址不含 ga.html。

3. 正式接入后，先检查首次访问无需弹窗即可统计，关闭统计并刷新后应无 Google 请求。再次打开统计后，用 GA4 实时报告核对事件。调试设备可按 [Google 事件指南](https://developers.google.com/analytics/devguides/collection/ga4/events?hl=zh-cn) 使用 DebugView。站点没有全局启用调试。
4. 如需关闭，去掉变量重新运行 `npm run build:site` 后重新部署。已打开的旧 PWA 窗口需关闭并联网重开以更新缓存。

## 默认开启与关闭方式

- 配置 ID 后，官网默认在联网时加载 GA4，无首次访问弹窗。默认状态不写入用户已同意的记录。广告存储、广告个性化和广告用户数据保持关闭。部署前请确认此模式符合目标地区的隐私要求。如需事先征得同意，请在接入相应同意机制前留空衡量 ID。
- 在顶部「安装」或「离线」面板直接切换「隐私设置 · 访问统计」。站点保存关闭选择，并在同一存储区内跨页同步。沿用当前 ID 的旧版拒绝记录。浏览器全局隐私控制开启或无法读取存储时保持关闭。
- 统计标签在单独的空白文档中运行，与提问表单分开。仅传递固定事件名、规范化的页面地址和下方九项维度。Google 仍可处理连接 IP、浏览器、设备、会话标记等信息。统计 Cookie 设置为 90 天，本机首次访问时间用于计算回访，统计开关独立于探索足迹。
- 正常离页（`pagehide`）不会同步置位 `ga-disable` 或卸载统计框架，以便 `gtag.js` 在离页前正常冲刷队列；只有用户主动关闭开关或离线时才停止统计、移除标签并拦截请求。
- 关闭后停止统计，移除标签，清除当前衡量 ID 对应的回访记录和本站带前缀的统计 Cookie。保留拒绝选择，不影响已保存的收藏和足迹。已经发出的请求无法撤回。离线时移除标签，联网后重新检查开关，不补报离线操作。

## GA4 后台必做设置清单

1. **数据保留（管理 → 数据收集和修改 → 数据保留）**：将事件数据保留期限从默认的 2 个月调整为 **14 个月**，并开启「在有新活动时重置用户数据」。
2. **报告身份识别（管理 → 数据显示 → 报告身份识别）**：选择 **按设备（Device-based）**，减少小流量下因数据阈值导致的报表行隐藏。
3. **关键事件（管理 → 数据显示 → 关键事件）**：确认 `explore_active`、`pwa_install`（建议增补 `demo_complete`、`ai_interaction`）计数方式为 **每个会话一次（Once per session）**。
4. **增强型衡量（管理 → 数据流 → 增强型衡量）**：保持关闭，并确认 **「根据浏览器历史记录事件检测网页更改」已关闭**，避免哈希路由与手动 `page_view` 冲突。
5. **数据过滤条件（管理 → 数据收集和修改 → 数据过滤条件）**：将内部流量与开发者流量（`debug_mode`）设为 **有效（Active）**，防止本地验收和调试流量污染周报。
6. **自定义维度（管理 → 数据显示 → 自定义设置）**：核对下方全部 **9 项**事件级自定义维度，尤其是新增的 `ui_language` 与 `entry_mode`。

## 验证

在独立的测试目录完成依赖安装后运行以下命令。浏览器测试需要本机 Chrome，模拟官网和 Google 端点，禁止其他网络请求。会实际播放 30 秒演示，模拟安装和语音状态变化，无需麦克风。以下使用测试标识，生成的 release/site 请勿发布。

```sh
node --test tests/analytics*.test.mjs
GUANLUO_GA4_ID=G-TEST123456 GUANLUO_GA4_SITES=https://atlas.example.org/TCMHolographic/ npm run build:site
node tests/analytics-browser.mjs
GUANLUO_GA4_ID=G-ZGDM9XL78C node tools/site.mjs
node tests/analytics-domains.mjs
```

多域名测试仅使用拦截的浏览器请求，覆盖五个官方地址和一个未授权镜像。可设置 GUANLUO_TEST_TAG 指向可信的 Google 标签脚本本地缓存，验证批量采集请求中的每个事件字段，不向线上媒体资源发送测试数据。

## 建立漏斗

在 GA4「探索」中新建[漏斗探索](https://support.google.com/analytics/answer/9327974?hl=zh-Hans)，用事件名称完全匹配下面的条件，步骤间允许其他事件。建议按用户数统计，按设备类别拆分。配置仅在所选 GA4 媒体资源生效，网站构建不访问 Google 管理账号。

| 目标 | 依次配置的事件 | 分析口径 |
| --- | --- | --- |
| 首屏演示 | `home_view` → `demo_start` → `demo_complete` → `atlas_enter` | 封闭漏斗，完整播放允许暂停续播，拖动跳转不计完成 |
| 主动探索 | `atlas_enter` → `explore_active` → `ai_interaction` → `storyboard_play` | 开放漏斗，保留直达图谱的访问 |
| 安装 | `home_view` → `atlas_enter` → `explore_active` → `pwa_install` | 单独观察首页直接安装和不支持安装事件的浏览器 |
| 回访 | `home_view` 或 `atlas_enter` → `return_visit` / `return_week` | `return_visit` 在首次开启统计且联网访问满 24 小时后触发一次；`return_week` 在满 7 天至未满 14 天（`[168h, 336h)`）内触发一次；单一浏览器存储中各仅发一次 |

建议将 `explore_active` 和 `pwa_install` 标为关键事件。安装成功只认浏览器 appinstalled 通知。独立窗口打开记录 `pwa_launch`，与安装事件分开，不将 iOS 手动添加主屏幕推算成安装成功。离线使用不会补报。浏览器限制、分隔存储、清除站点数据、关闭统计都会影响回访数据。

## 事件口径

- `page_view` 每次页面加载至多一个。以事件级自定义维度登记 `traffic_group`，只保留 `direct`、`github`、`search`、`ai_referral`、`social`、`internal`、`other`，来源缺失时归 `direct`。官方 5 个域名间互跳归 `internal`，不读取任意 URL 参数、原始来源地址或搜索词。
- `body_interact` 每次绑定后首次拖动、缩放或旋转。切换图层记 `layer_change`，开始循行/归经/气机播放记 `meridian_play`（基于语义状态 `data-playing`，不依赖界面语言），进入手动解剖视图记 `organ_explore`。
- 古籍、沙盘、内经图、时辰分别记 `classic_read`、`simulation_start`、`neijing_open`、`clock_explore`。V5.x 入口分别记 `agent_mode_enter`（进入 Agent 模式）、`time_atlas_open`（天人时序）、`study_atlas_open`（医理研习）、`verse_open`（读原文/对读）、`creator_open`（创作与扩展）、`guide_share`（打开制作导览或生成分享卡片）。上述交互、`ai_interaction`、`voice_interaction`、播放分镜或恢复位置首次出现时记 `explore_active`。
- `ai_interaction` 表示图谱提问、教师提问、Agent 对话提交、示例提问或分镜文字插问，含本机规则回答。语音输入启动记 `voice_interaction`，不代表识别成功。打开分镜播放器记 `storyboard_play`，包含暂停恢复。
- 手动写入新位置成功记 `exploration_save`，恢复已保存画面成功记 `exploration_resume`。收藏、自动足迹和问题内容不进入事件参数。

## Mac、Windows 与 Linux 桌面端

普通桌面构建和离线单文件没有统计。桌面打包必须单独设置 GUANLUO_DESKTOP_GA4_ID，网页变量不会自动带入桌面应用。官方桌面包示例如下，第三方使用自己的 ID。

```sh
GUANLUO_DESKTOP_GA4_ID=G-ZGDM9XL78C npm run desktop -- darwin arm64
GUANLUO_DESKTOP_GA4_ID=G-ZGDM9XL78C npm run desktop -- win32 x64
GUANLUO_DESKTOP_GA4_ID=G-ZGDM9XL78C npm run desktop -- linux x64
```

启用后从「使用指南与项目说明 → 访问统计」关闭（支持简/繁/英三语切换）。桌面版用独立沙箱加载统计标签，仅通过允许列表传固定事件名及 `ui_language`、`entry_mode`，不给统计窗口主界面、本机接口或模型会话的访问权限。采集白名单同时放行 `www.google-analytics.com`、`region1.google-analytics.com`、`analytics.google.com` 与 `region1.analytics.google.com`。统计页地址为应用内部生成的 https://desktop.guanluo.invalid/ ，不需要解析这个域名。正式包和第三方包的部署方式分别为 official_desktop 和 self_hosted_desktop，平台为 macos、windows 或 linux。安装渠道无可靠证据时记为 unknown。桌面启动不等于安装成功。断网不缓存待上传事件。烟雾测试与验收模式不启用统计。

以本地 Electron 执行 tests/analytics-electron.cjs 可验证应用隔离、关闭后的重启、再次打开及事件顺序。可选变量 GUANLUO_TEST_TAG 仅用于指定可信的官方 Google 标签脚本缓存路径，测试会拦截采集请求。

## 统一事件维度

在目标媒体资源的「管理 → 数据显示 → 自定义设置」中注册下表所有字段，范围统一选「事件」。第三方管理员在自己的媒体资源操作。各站只共享事件口径，不跨站串联设备或用户。

| GA4 名称 | 参数 | 含义 |
| --- | --- | --- |
| 观络站点域名 | site_domain | 已授权主机名，桌面端为 desktop |
| 观络客户端 | app_platform | web、pwa、macos、windows、linux |
| 观络版本 | app_version | 构建时的 package.json 版本号 |
| 观络安装来源 | install_source | browser 指在同一存储区观测到安装通知，独立窗口和桌面渠道不明时为 unknown，普通浏览器未安装时为 not_applicable |
| 观络部署方式 | deployment_type | official、self_hosted、official_desktop、self_hosted_desktop |
| 观络流量来源 | traffic_group | 当前页来源分类（direct、github、search、ai_referral、social、internal、other），桌面端为 direct |
| 观络显示模式 | display_mode | browser、standalone、desktop |
| 观络界面语言 | ui_language | 当前界面语言（zh-CN、zh-Hant、en、other），不同于浏览器系统语言 |
| 观络入口模式 | entry_mode | home、classic、agent、easy（仅区分首页或图谱模式，不含其他参数值） |

客户端属于 Web 数据流，手机和平板上的网页及 PWA 结合系统自带的操作系统、设备类别维度分析。未接入原生移动 SDK。安装来源不能推断应用商店、下载渠道或独立应用总安装量。

## 官方 GA4 信息中心

以下链接限有权访问观络媒体资源的用户。复制部署可在自己的「报告 → 库 → 新建报告 → 创建信息中心」按以下口径创建。

### [多域名访问排行](https://analytics.google.com/analytics/web/#/a421506019p570942631/reports/builder/16580930099)

以观络站点域名为行，展示活跃用户、浏览次数、新用户数和关键事件数。另设按域名拆分的每日浏览次数折线图，以及域名和观络流量来源的浏览次数交叉表。比较域名时单列 desktop，不能将不同站点人数相加当作去重用户。

### [各客户端用户分布](https://analytics.google.com/analytics/web/#/a421506019p570942631/reports/builder/16580819500)

以观络客户端为行，展示活跃用户、新用户数、浏览次数和关键事件数。水平条形图比较各端活跃用户。明细表按观络显示模式、操作系统、设备类别拆分活跃用户和浏览次数。用同一日期范围对照，不把同一操作系统直接当作一种客户端。

### [各平台安装与留存](https://analytics.google.com/analytics/web/#/a421506019p570942631/reports/builder/16580969413)

首表以观络客户端拆分活跃用户、新用户数、回访用户数与回访用户比率。第二表以客户端、事件名称、观络安装来源拆分用户总数与事件数，图表筛选事件名称包含 pwa_。第三表按客户端和事件名称看用户总数，图表筛选事件名称包含 return_week。第七日事件人数不是留存率，分母与观察期请用同类群组探索核实。

### [各版本活跃与功能对比](https://analytics.google.com/analytics/web/#/a421506019p570942631/reports/builder/16580969473)

首表按观络版本和观络部署方式比较活跃用户、新用户数和关键事件数。折线图按版本显示每日活跃用户。功能表按版本和事件名称列出用户总数、事件数，每页 100 行，按事件口径筛选功能。比较参与率时分别使用同一版本、同一时间窗的用户总数作为分母。

## 自动周报核验

- 周一 GA4 原生 PDF 继续发送综合看板。周二北京时间 10 点的本机分析任务在同一封分析邮件中汇总上述四份专属报告，附看板和漏斗链接，不另发四封 PDF。运行需要本机在线并保持登录。调度配置与邮箱信息不打包入开源项目。
- 比较上一个完整自然周和再上一周，均为周一至周日。明确每个站点、客户端和版本的覆盖起始日。尚未部署、样本不足、无法读取和未设置字段分别说明，不推算为零或流失。
- 新增维度需等对应版本部署并实际采集后才能核验。正式上线前用隔离测试，避免向正式媒体资源填充模拟访问。上线后确认各端事件使用同一指标口径，检查未授权站点没有请求，并在下一次分析邮件中逐项核对四个报告。
