# 观络 · 手太阴肺经三维课

**用 Chrome 打开 [dist/index.html](./dist/index.html) 就能开始。** 单个 HTML 已包含模型、动画、课程和渲染程序。离线演示无须安装依赖、登录或配置模型。打开外部原文时需要联网。若使用压缩包，请先解压。

这是内部教学评审版。双侧 22 个点位、解剖配准、文字和知识关系尚待专业复核。不能用于真人找穴、进针、诊断、开方或给药。不要在问答或复核笔记中录入个人健康信息。

![观络桌面版预览](./dist/预览.png)

## 三分钟走完一节课

| 用时 | 操作 | 观察重点 |
| --- | --- | --- |
| 0:00–0:45 | 播放「经络循行」，依次点「腕后支脉」「体内联系」 | 金线从中府至少商。腕后支脉单独画到食指。深部走向只给文字，未补造三维路径 |
| 0:45–1:15 | 在「图谱问答」输入“右侧列缺在哪里”，点击「查阅出处」 | 聚焦右侧前臂，核对 `LU7_R`、模型版本及资料。左右以模型自身为准 |
| 1:15–1:45 | 在「气机升降」切换宣发、肃降、肺气上逆 | 对照胸部箭头的方向。上逆时不倒放手臂的肺经动画。速度与光效只用于教学 |
| 1:45–2:15 | 问“为什么会咳嗽”，切换感受风寒、普通感冒、哮喘和胃食管反流 | 观察不同解释使用的资料和相关结构。未模拟个人病情 |
| 2:15–3:00 | 依次问“桔梗归哪条经”“桔梗汤有哪些组成”“桔梗只到肺吗” | 对比静态高亮、组成记载和证据不足三种结果。最后一问会清除高亮，没有人体药物分布数据 |

- 拖动旋转，滚轮或双指缩放，右键或双指拖动平移。左侧工具可以自动旋转、缩放和恢复正面视角。点「图层」控制标签、体表透明度和解剖参照。
- 在画布上点击金色点位，或在列表中选择穴名，点「聚焦」和「切到另一侧」。用时间轴逐段查看，也可以切换速度、循环、上一穴、下一穴。选中画布后用方向键调视角，按 0 复位，空格播放或暂停。
- 页面需要 WebGL 2。若文件预览器只显示源代码或空白，请在桌面 Chrome 打开 HTML，并确认浏览器已启用图形加速。手机上可向下滚动查看卡片和输入框。

## 记录点位问题

1. 点穴名或点位，核对左右侧，打开「复核笔记」。可配合[肺经课复核清单](./肺经课复核清单.md)逐点检查。
2. 写下意见和依据。若需改位置，选「在模型上标记建议位置」，在同侧体表点选，点「写入笔记」，再点「保存笔记」。
3. 重新打开「复核笔记」，点「导出全部笔记」。文件 `观络-空间复核笔记.json` 包含模型 ID、原始锚点、建议三角面和重心权重、说明与更新时间。要删除一条记录，移除候选位置、清空意见并保存。
4. 保存使用当前浏览器的本地存储。切换浏览器、移动网页、清理缓存或改用本地服务器后，原记录可能不可见。请在离开前导出。导出文件供人工核对，当前没有自动导入、多人同步或审批功能。原始 GLB 和审核状态保持不变。

## 运行和维护

仅开发和重建时需要 Node.js 与 npm。建议使用 Node.js 22.12 或更新版本，本次在 Node.js 26.7.0 上测试。进入解压后的 `guanluo` 目录运行下列命令。

```sh
npm ci
npm test
npm run build
npm run test:ui
```

`npm ci` 首次安装可能需要网络。`npm run build` 写入 `dist/index.html`。浏览器回归使用本机 Google Chrome，通过 Playwright 从文件直接加载页面，拦截网络请求，并将截图写入 `.work/`。修改源码后请重新构建。另可用 `npm start` 启动本地查看服务，访问 [127.0.0.1:4176](http://127.0.0.1:4176)，按 Ctrl+C 停止服务。

| 入口 | 内容 |
| --- | --- |
| `src/app.js`、`src/shell.html`、`src/style.css` | 页面、动画控制、语音、笔记与问答 |
| `src/scene.js`、`src/materials.js` | Three.js 场景、GLB 动画、相机、拾取、表面标记与分层材质 |
| `src/knowledge.js`、`data/course.json` | 课程检索、解释卡、场景动作和审核规则 |
| `data/lung-meridian.glb`、`data/lung-knowledge.json` | 双侧肺经、11 个穴名、22 个空间点位、26 个概念、22 条关系、13 项来源。17 条关系出现在本课，另外 5 条只存于资料库 |
| `data/anatomy.bin`、`data/anatomy.json` | 364 个解剖部件合并后的网格和分组清单，含来源部件 ID、索引及校验值 |
| `tools/build.mjs`、`tools/serve.mjs`、`tools/intent.mjs` | 用 esbuild 生成单文件，提供可选的本机服务和分类接口 |
| `tools/review.mjs` | 运行 `node tools/review.mjs > 新版复核清单.md` 可按当前模型和资料生成另一份空白底稿。请保留已填写的版本 |
| `tests/course.test.mjs`、`tests/browser.mjs` | 查询样例、数据绑定、动画、审核规则、几何索引、模型接口模拟及浏览器交互 |

### 可选输入方式

- 默认用本地规则把问题映射到已有课程卡。麦克风按钮只尝试浏览器支持的[本机听写](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/processLocally)，需要本机中文语音包及麦克风许可。转写后可修改并手动提交。不能听写时直接打字即可。
- 如果本机已经运行 Ollama 且有支持[结构化输出](https://docs.ollama.com/capabilities/structured-outputs)的本地模型，可执行 `GUANLUO_MODEL='本机已安装的模型名' npm start`，将引号内文字替换成实际模型名。打开上面的本地地址并勾选「让本机 Ollama 识别未匹配的问题」。仅未命中规则的问题会经过 `/intent` 转给 `127.0.0.1:11434`。只使用确认在本地运行的模型。
- 模型只能返回已有课程键。未通过校验或请求失败时回到未匹配提示。正文、坐标和动画由课程包决定。没有配置真实模型时仍能演示完整课程。此版仅用模拟响应验证接口，尚未实测真实模型和中文语音。

## 数据来源与改动

- 本版复用既有 `TCMHolographicGPT` 中的 `hm08-lu-01` 肺经 GLB 和知识草稿，新增桔梗汤组成关系及教学卡。原始项目无需与本目录同时存在。体表改编自 [MakeHuman hm08](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj)（CC0）。Three.js r170 的 MIT 许可已随 HTML 保留。
- BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. 参见[数据归档](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html)、[官方署名说明](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)和 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。从 PART-OF 4.0 的 `partof_BP3D_4.0_obj_99.zip` 选择气道、肺部血管、胸廓、部分脊柱、食管和胃。对坐标做缩放、平移和局部适配，再量化、合并、重算法线。体表和解剖结构来自不同人体，配准为示意，未包含独立的肺外表面。
- 重新生成解剖数据时，准备含 OBJ 文件的文件夹及官方对应表，执行 `python3 tools/anatomy.py /path/to/obj /path/to/partof_element_parts.txt`。这会重写 `data/anatomy.bin` 与 `data/anatomy.json`。常规构建直接使用随附的数据，跳过此步。
- 课程参照[广西中医药大学教学资料](https://www.gxtcmu.edu.cn/zjtn/jysjs/zjtnzjzlx/jxyhygl/jlsxx/56xsgbbzb/jxdg1/content_26267)、[河南中医药大学宣肺资料](https://zjcxzx.hactcm.edu.cn/info/1035/1918.htm)、[北京市中医药管理局咳嗽科普](https://zyj.beijing.gov.cn/sy/whkp/202312/t20231214_3500799.html)和[北京市鼓楼中医医院桔梗资料](https://www.beijing.gov.cn/fuwu/bmfw/jhsyfwzdzx/qmjsks/kpsjk/202208/t20220805_2787132.html)等。完整来源索引见复核清单和应用内「查阅出处」。编码或名称资料不能验证点位坐标。

## 交付范围

当前为普通屏幕上的可交互三维预览。规则查询的发布模式会排除未审核条目，现有 22 条关系全部为 `pending`。离线 HTML 包含草稿，尚未生成可公开发布的已审课程包。正式发布前应先完成资料和空间复核，另行生成只含获准内容的文件并复测。十二经全量数据、GraphRAG、分子靶点检索、头显和实体全息显示仍属后续阶段。桌面及模拟手机尺寸的自动化检查无法验证真实设备性能、医学准确性或学习效果。
