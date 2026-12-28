# 观络 · 天人时序 V5.66

天人时序是观络的教学模块，V5.0 到 V5.6 提供时序藏象、气机推演、经典、环境、档案与导览。V5.7 到 V5.12 增加[医易同观六课](yi-atlas.md)，复用同一套三维人体、时辰与经线。V5.13 到 V5.24 增加[医理研习十二课](medical-study.md)，也可从观络首页直接进入。V5.25 到 V5.42 在同一入口增加[两册联读十八课](linked-books.md)，分为联读、变化与辨析。V5.43 到 V5.66 续增候与用、辨异、时与证、药与方，每组六课。课程和练习不读取个人档案。

打开[在线图谱](https://michael2008s.github.io/TCMHolographic/atlas.html)，从首页点「医理研习」进入基础十二课和联读四十二课。也可在「天人时序」中选择「医易同观」，或从「气机推演」打开「心肾怎样相交？」。当前公开预览版为 [v5.66.0-preview.1](https://github.com/Michael2008S/TCMHolographic/releases/tag/v5.66.0-preview.1)，构建号为 `289a2f63b3`。桌面安装包和便携版见[预览版下载说明](desktop.md)。

如需回看参赛版，可下载 [v5.6.0-preview.2](https://github.com/Michael2008S/TCMHolographic/releases/tag/v5.6.0-preview.2)（构建 `3e96e1e769`）。医易同观六课从 [v5.12.0-preview.1](https://github.com/Michael2008S/TCMHolographic/releases/tag/v5.12.0-preview.1)（构建 `48907014e8`）开始提供。医理研习基础十二课见 [v5.24.0-preview.1](https://github.com/Michael2008S/TCMHolographic/releases/tag/v5.24.0-preview.1)（构建 `57f1ba30b7`）。两册联读首十八课见 [v5.42.0-preview.1](https://github.com/Michael2008S/TCMHolographic/releases/tag/v5.42.0-preview.1)（构建 `38f5299d99`）。

## 从一次对照开始

运行 `npm run build`，用支持 WebGL 2 的浏览器打开 `dist/index.html`。首页「天人时序」和「主题漫游 → 天人时序」进入同一面板。不支持三维时仍可读时序表。点「读图依据」查看算法口径和资料链接。

1. 点「秋分示例」回到 2026-09-25 04:00。按四季看肺，按寅时看手太阴肺经。点「在体 · 皮毛」看前臂参照，再点「表里 · 大肠」看两条经线和两个脏腑。点「随岁运」借水运看肾，留意时辰没有改变。
2. 点「隔年同节」。在本模块采用的口径下，丙午变丁未，主气仍为阳明燥金，客气从少阳相火变为阳明燥金。点「切至 A」或「切至 B」往返。此处的同名经按钮只用于检索，并不表示某条经线受到气候的作用。
3. 打开「气机推演」。依次看升、降、出、入，再看圆转和中轴。切换「一日消长」或「一年消长」，点底部「一日」或「一年」逐格播放。右栏滑杆只控制箭头。左右、上下是图面方位，人体可独立旋转。
4. 打开「内经原典」，用前面的 A/B 检查全年与本步。2026 年秋分的本步只有提要，全年段落可定位小腿。2027 年同期可对照下腹和体表。点篇名打开传统文字底本，再按检索词核对上下文。
5. 「环境对照」里先选香港天文台，再点「查询天气」，也可选择城市或手填某时刻的温湿度。当前网络数据与历史选时分开显示。点「切至数据时刻」才改变图谱时间。
6. 「身体档案」用自己的口令创建。选择来源和区域，填写观察，保存后用「长期观察」按日期回看。管理页可改称呼、导出加密备份或删除本机档案。恢复入口仅在本机尚无档案时出现。
7. 「AI 导览」选择问题与深度。可直接走本机三步，或明确同意使用已配置的模型。「进入」打开当前步骤，顶栏可推进到下一步或返回。解锁档案后，可选本机汇总截至所选日期的 30 天内记录日数、同节气与同时辰笔数。若当前时辰有不同日期的记录，可对照最近两天各自的最后一笔，查看来源、已填冷暖和睡眠时长。观察频次不反映发生概率或因果关系。

## 各层数据与边界

| 阶段 | 代码入口 | 计算与呈现 |
| --- | --- | --- |
| V5.0 | `timeAtlasCycles.js`、`timeAtlasStage.js` | 1984–2083 年，统一 UTC+8 民用钟表，打开时取快照。黄经近似计算交节，四立分季，运气年从大寒起。五步用约定日期近似，六气用交节时刻。时间按钮和比较共用同一个只读快照。 |
| V5.1 | `timeAtlasOrgans.js`、`relations.js` | 五窍、五体用空间示意点。表里按现有经脉编号匹配并按需载入腑形。生克按钮以当前脏为中心重新计算。 |
| V5.2 | `timeAtlasMotion.js` | 图面方向取潘毅《寻回中医失落的元神》第一册第 130–131、269–274 页和第二册第 53–55、151–152 页的类比。一天按分钟，一年按冬至起的节气等角推进。箭头速度只为可读性服务。 |
| V5.3 | `timeAtlasReadings.js` | 按年干查 10 个岁运段，按司天和步次查 36 个气步段。保留篇名、定位词、提要、秋分例的短摘句。每段至多一个选读位置。没有独立校勘全文。 |
| V5.4 | `timeAtlasEnvironment.js`、`timeAtlasWeather*.js` | 一次性可选定位、城市、坐标、站点、临时自填。关闭面板清除。地点不会自动改变民用时区、节令和人体情境。 |
| V5.5 | `timeAtlasArchive.js`、`timeAtlasVault.js` | 用户自选自述、设备或检查来源，手工录入。观察窗包含截止日，缺失留空。平均睡眠按有数值的记录求均值。不会导入其他档案。 |
| V5.6 | `timeAtlasGuide.js`、`timeAtlasGuideCore.js` | 本机讲解随时间与所选脏变化。模型只编排三步编号和观察视角。未配置、取消、超时、非法输出保留本机规则路线。 |

## 资料与操作条件

- 历法参阅[香港天文台二十四节气](https://www.hko.gov.hk/sc/gts/time/24solarterms.htm)、[美国海军天文台太阳坐标算法](https://aa.usno.navy.mil/faq/sun_approx)和[上海中医药大学四时与运气比较](https://zynj.shutcm.edu.cn/2023/0920/c4359a155053/page.htm)。采用教学近似，未精推交司刻数、胜复、平气、真太阳时或南半球物候。
- 原典可读[《气交变大论》](https://www.zhongyidianji.com/books/huang-di-nei-jing/qi-jiao-bian-da-lun/)和[《六元正纪大论》](https://www.zhongyidianji.com/books/huang-di-nei-jing/liu-yuan-zheng-ji-da-lun/)。只标所读段落谈到的位置。藏象不可等同于解剖网格。取象、经线和释义均待专业复核。
- [香港天文台开放接口](https://www.hko.gov.hk/en/weatherAPI/doc/files/HKO_Open_Data_API_Documentation.pdf)读取本站同一时次温湿度。[Open-Meteo](https://open-meteo.com/en/docs)格点数据来自天气模型，使用公开站点不传坐标，查询格点只发送取一位小数的坐标。遵守其[非商业免费服务条款](https://open-meteo.com/en/terms)，商用部署前须另行安排服务。浏览器需获准才可[定位](https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition)，受限环境和桌面版可手选。外部服务可见请求 IP。桌面本机服务使用同源受限转发，目标只允许两种数据源。
- 观察档案只写当前浏览器的本地存储区。使用 Web Crypto 的 [PBKDF2](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey) 和 [AES-GCM](https://developer.mozilla.org/en-US/docs/Web/API/AesGcmParams)，按 [OWASP 参数建议](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)使用 SHA-256 迭代 600000 次。每份档案随机生成盐，每次写入新随机 IV。解锁时明文存在于当前页面内存，勿在不可信设备使用。无口令找回。上限 5000 笔且受浏览器容量限制。浏览器对[本地文件存储](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)的处理可能不同，建议固定使用位置、定期导出备份。存储区变化、切换端口、清除站点数据都可能导致原记录不可见。
- 本机模型服务沿用观络 `GUANLUO_OLLAMA_MODEL` 与 `DEEPSEEK_API_KEY` 配置，构建后启动 `node tools/serve.mjs`。文件版可从导览里的配置入口使用观络会话级自定义 API，需兼容 Chat Completions 且允许浏览器跨域。模型请求仅传预设目标、深度和公共目录，不传日期、坐标、记录、称呼或笔记。费用按所选服务计算。

## 验收

`node --test tests/timeAtlas.test.mjs` 校验日期、配属、方向、原典索引、天气字段、档案和导览约束。`tests/timeAtlasCheck.mjs` 随 `time/clockComparison` 在手机和桌面分辨率使用主程序。自动化中的天气与模型用模拟响应。增量入口按仓库约定执行。当前版本没有连入真实设备、化验系统或临床推断服务。
