# 腕部与心胸精细观察

3.8 手腕每侧 72 项、胸廓 45 项、心脏 15 项、心肺 27 项。神经、关节、补充肌肉和五个独立肺叶，以及呼吸与心动周期说明见[补充模型与配准记录](supplementary-models.md)。

3.6 手腕目录保留原来的前 40 项，并按从拇指到小指的顺序增加 14 项。每块指骨截取 [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) 对应侧的独立来源范围。拇指分近节和远节，其他手指分近节、中节和远节，参见[手部解剖概览](https://www.hopkinsmedicine.org/health/treatment-tests-and-therapies/anatomy-of-the-hand)。点金色部件或说“讲解右手食指远节指骨”可以对照同指的其他分节。平滑仅改善显示，配准与中文名称待人工复核。

## 数据与边界

使用项目原有的 [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) PART-OF 与 IS-A 数据。BodyParts3D, © The Database Center for Life Science licensed under [CC Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)。生成命令见 [README 的来源说明](../README.md)。以下为项目内部的模型处理和待复核记录，不能用于诊断、定位或治疗决策。

| 图层 | 旧三角面数 | 保留归档拓扑后的三角面数 |
| --- | ---: | ---: |
| 心脏 | 77,844 | 102,802 |
| 膈肌 | 56,032 | 68,522 |
| 上肢长骨 | 9,368 | 10,590 |
| 手内肌 | 6,932 | 7,468 |
| 前臂肌 | 84,056 | 100,788 |
| 上肢动脉 | 21,316 | 35,808 |

这六组共恢复 70,430 个源三角面。归档模型本身经过简化，仍沿用项目中的分段配准及量化。腕骨按原始索引分开选取，特写中的插值细分只改善显示。金色表示当前点选项，透明参照表示相对位置，颜色和透明度没有生理含义。腕部原位窗口会淡出周围结构，选择近端肌肉可移至该肌肉，单独观察会打开完整的来源范围。

### 配准待核对项

- FJ1469 和 FJ1469M 在源文件中分别标注为左、右拇短屈肌。两者横坐标符号与各自同侧其余手内肌相反。`tools/atlas.py` 在拟合前镜像这两件并反转三角绕序，保留原始编号和名称。上游坐标改变时脚本会中止以便重新检查。
- FJ2041 和 FJ2044 在原文件里的高度坐标约为 1015 至 1050，配准后纵向范围约 222 至 250，同组其余肺部血管的最低位置约为 308。`tools/anatomy.py` 暂时从打包列表排除这两个部件，保留其余七个归属 FMA8620 的分支。未对离群部件猜测新位置。
- `data/pulmonary.json` 来自官方部件对应表。右上、中、下叶对应 FMA7333、FMA7383、FMA7337，左上、下叶对应 FMA7370、FMA7371。每个分支仅归一组，气管和两侧主支气管另列。这个归属不能界定肺叶边界。解剖名称可对读 OpenStax 的[上肢骨](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-2-bones-of-the-upper-limb)、[胸廓](https://openstax.org/books/anatomy-and-physiology-2e/pages/7-4-the-thoracic-cage)、[心脏](https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy)和[肺](https://openstax.org/books/anatomy-and-physiology-2e/pages/22-2-the-lungs)章节。
- `npm run review` 的「拆解部件」分类列出两侧腕部、胸廓、心脏、心肺和配准例外。请逐项检查三维侧别、部件编号、遮挡和术语。代码测试、来源标注不替代专业复核。

## 复现

腕后支线在主线模型的列缺显示锚点起笔。每侧投影 49 点，在原始体表和细分显示体表各做常规检查与 385 次等弧长加密取样。沿用项目的悬空、穿模、急弯与镜像检查阈值。另检查起点间距不超过 0.01 模型毫米，终点最近的远节指骨包围框为同侧食指且距离不超过 12 模型毫米。这些阈值只用于发现模型变更。通过 `npm run review:kit` 生成的 `wrist.html` 可核对检查结果和原始点列。末端示意方向，不标注新的穴位。

1. `npm test` 检查每个腕部部件的所有顶点侧别、源三角面数、腕骨细分、肺部分支归属以及恢复数据的校验。
2. `npm run build:site` 后执行 `node tests/detailAtlas.mjs`、`node tests/plate.mjs` 和 `node tests/meshDemand.mjs`，使用隔离的本机 Chrome。后者验证区域包尚未返回时切换模式、延迟回包、失败重试和首屏预算。
3. 首页打开手部，选择手腕和月骨，旋转后切换侧别，核对标注。单独观察，收藏，返回首页，再恢复收藏。切换到心肺对照，点右上叶气道，展开「来源」并核对 FMA7333。确认关闭精细观察后标注消失。

## 4.0 足踝

从首页「足部」选「足踝」，也可问「看看右跟骨」「看看另一只脚」「用一分钟讲解左距骨和右距骨」。沿用已有 BodyParts3D 4.0 足骨、足内肌和小腿骨，按原名与左右侧取独立索引。没有增加首屏模型下载。每侧含 26 块足骨、14 项足内肌、胫骨和腓骨。足踝窗口会裁去小腿骨的远离足部一端，选「单独观察」查看整个部件。金色是选中部件，半透明结构供观察位置，点击来源可核对原始编号、名称和面数。

精细观察、单镜、收藏及次日换侧均保留自身左右。双侧槽位顺序固定，距骨 0、跟骨 1、足舟骨 2、胫骨 40、腓骨 41。完整分享需要 4.0 接收端。旧版兼容链接保留同侧足骨或足内肌概览，无法还原具体部件与单独观察。请先打开预览确认降级说明。

复核入口为 `parts/study-ankle-L` 和 `parts/study-ankle-R`，医学人员校对分组、译名和讲稿，空间人员核对侧别、模型和标注，权利复核人员核对来源及许可。模型目录仅覆盖上述部件。几何测试不代表穴位定位、诊疗用途或专业签核。
