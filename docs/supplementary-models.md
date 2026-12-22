# 观络精细观察 · 跨模型资料及复现

## 数据来源与范围

[Z-Anatomy · Lluís Vinent Juanico](https://github.com/LluisV/Z-Anatomy/tree/PC-Version) 在 [PC 版说明](https://raw.githubusercontent.com/LluisV/Z-Anatomy/PC-Version/README.md) 中提供 [FBX 原始文件](https://github.com/LluisV/Z-Anatomy/tree/PC-Version/Resources/Models/FBX)，标注 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。观络选取并调整局部结构，重算坐标、索引、法线和着色。新增网格单独打包，改编网格及其副本按同样许可提供，保留归属与改动说明。参照模型为 BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. [署名说明](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html)。详见[第三方材料](../THIRD_PARTY_NOTICES.md)。许可范围、位置、标注及导出物须分别复核。

| FBX 文件 | 原仓库 Git blob | 用途 |
| --- | --- | --- |
| SkeletalSystem100.fbx | 7c62e45211bf3992bb7239170343e06e2b073865 | 配准腕骨、掌骨和前臂的控制点 |
| NervousSystem100.fbx | 4ec6e3cb2a1ba821aca02c1d523ac614fdf41a02 | 双侧神经选段 |
| VisceralSystem100.fbx | 355770ae46123044c85deca03de3fb880b8f7301 | 五个独立肺叶外形，气管和分段支气管控制点 |
| Joints100.fbx | 9db06d20217f4f42999dcfdf31b1f6af78dc7794 | 双侧关节囊和韧带 |

## 双腕

每侧按名称和原生侧别提取 18 个来源网格。正中神经 3 段、尺神经 6 段、桡神经浅支 1 段，另有桡腕关节囊和 7 项韧带。原位观察为球形裁窗。单独观察能旋转查看保留的整段，近端截在前臂远段。切口不表示神经终点，未覆盖全部分支、韧带和肌腱。经脉不映射到这些神经或韧带。

左右各用 8 个腕骨、5 个掌骨包围盒中心及桡尺骨各 5 个截面中心做薄板样条拟合。原模型先换算至同一比例，神经仅保留源坐标三角面中心 y 小于 951 的部分。生成时核查所有采样顶点处的差分雅可比行列式为正，未做对侧镜像。控制点残差最大值约左 2.19、右 2.28 模型毫米，单位仅用于检查导入变换。控制点取自拟合数据，不能据此推算皮肤、神经或任何临床位置的精度。两个来源的体型、姿态和采样不同，需人工逐面核对穿插与走向。

参考资料包括 [腕关节](https://www.ncbi.nlm.nih.gov/sites/books/NBK534779/)、[正中神经](https://www.ncbi.nlm.nih.gov/books/NBK448084/)、[前臂神经](https://www.ncbi.nlm.nih.gov/books/NBK554514/)、[桡神经](https://www.ncbi.nlm.nih.gov/books/NBK534840/) 和 [手的结构](https://www.hopkinsmedicine.org/health/treatment-tests-and-therapies/anatomy-of-the-hand)。条目用于对照解剖名称与方向，网格仍待专业人员复核。

## 前臂和手内肌补充

另从 [BodyParts3D IS-A 4.0，99% OBJ](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-7.html) 提取两侧各 10 个原网格。两头的尺侧腕屈肌、旋前圆肌和拇收肌各合并显示，肘肌单列，骨间背侧肌、蚓状肌与骨间掌侧肌按源数据给出的集合显示。与原图谱合计每侧 20 项前臂肌、10 项手内肌。原图谱与补充数据共用同一套[肢体配准](../tools/atlas_fit.py)，保存到[独立清单](../data/hand-muscles.json)。文件适用 BodyParts3D 原署名及 CC BY 4.0。保留原面序，按 1/32 模型毫米量化。解包后可用 `python3 tools/hand-muscles.py /path/to/isa_BP3D_4.0_obj_99` 单独重建。转换器逐项核对版本、文件编号、FMA 编号、侧别和索引范围。

在手腕精细观察中选择“肌群对照”，前臂前群 8 项、后群 12 项，鱼际和小鱼际各 3 项，掌内肌对照 4 项。掌内肌对照为本课的组合，按位置并列拇收肌、蚓状肌和两组骨间肌。金色标出焦点，其他色仅作区分。上、下一项在组内循环。单独观察后点“回到原位”恢复全部参照。侧别和组内焦点可随收藏和 3.8 链接保存。提问时“鱼际”保留原穴名，“鱼际肌群”才切换到肌肉对照。

手部参考 [NCBI Bookshelf 手部肌肉](https://www.ncbi.nlm.nih.gov/books/NBK537229/)，前臂参考 [Kenhub 肘和前臂](https://www.kenhub.com/en/library/anatomy/elbow-and-forearm)。请核查肌头归并、近端肘部移动窗口、手内肌在掌侧和背侧的显示以及旧模型的拇短屈肌例外。

## 五个肺叶外形

[分叶解剖资料](https://www.ncbi.nlm.nih.gov/books/NBK470197/)可与 [Z-Anatomy 分叶网格](../data/za-lobes.json)、[BodyParts3D 分支归属](../data/pulmonary.json)分别对读。五叶共用一套轴向缩放和平移，保留相邻叶面相对位置。控制点取气管和 15 个按名称匹配的肺段支气管包围盒中心。两套模型的细分程度和分支范围不同，采用稳健最小二乘并限制中线偏移，控制点残差中位数约 9.41、最大约 15.77 模型毫米。属于模型对齐诊断，未标定个体肺体积或裂隙位置。

旧版 0 至 21 号不动，20、21 仍为估算整肺轮廓。22 至 26 为独立肺叶。按同名肺叶切换外形、气道、动脉、静脉时不叠合两套表面与分支，空间问答也排除另一视图。FMA 仅表示用于对照的分支集合，外形保留独立 ZA 编号。完整分享需要 3.8，兼容分享回到同侧估算整肺。

**需人工核对**　网格存在开放边缘，不适合用作封闭体积。[越界清单](../tools/lobe-alignment.mjs)按三轴计算包围盒外的最大距离，278 段中有 12 段至少一轴越界。右上、右中、右下、左上、左下各 1、1、3、4、3 段。优先核对 FJ2973 和 FJ2941 至 FJ2943。肺门处存在进出结构，越界不能直接认定原始标注错误，落在包围盒内也不能证明解剖归属正确。复核编号为 `parts/lobe-fit`。

## 呼吸联动

胸廓、分叶和心肺分支的精细观察都可在两端定格。转到侧面，比较胸骨前端抬起和膈顶下降。五个肺叶使用相同变换，肺尖中线作为纵向参照。分支视图的气道、血管和估算轮廓另用同一变换。胸椎固定，心脏随膈肌略下移并可独立演示搏动。模型联动、暂停、半速、单独开关和按系统偏好减少动态效果使用同一套控制。保存位置重开时保留相位并暂停，3.8.1 起完整链接可附带定格。选择兼容 3.8 时只保留部件和观察模式。

[NHLBI 呼吸说明](https://www.nhlbi.nih.gov/health/lungs/breathing-benefits)用于核对运动方向。模型采用固定的演示周期、轴向缩放和角度，未模拟肺压、真实通气量或个人生理数据。复核编号为 `motion/study-breath`。

## 心脏瓣膜开合

进入心脏精细观察，选择二尖瓣、三尖瓣、主动脉瓣或肺动脉瓣。先单独看，再显示周围结构。用充盈、射血和等容三帧查看两组瓣膜的相对次序，点心形开关可回到未变形的原始网格。资料见 [NHLBI 心脏如何搏动](https://www.nhlbi.nih.gov/health/heart/heart-beats) 和 [NCBI Bookshelf 心动周期](https://www.ncbi.nlm.nih.gov/books/NBK459327/)。这些资料用于核对顺序，未提供此模型的开合参数。

四组共 11 片沿用 BodyParts3D 部件。详见[部件编号、分组和方向](../src/valveCycle.js)以及[逐片变形](../src/leafletMotion.js)。房室瓣方向参考房室网格中心连线，动脉瓣方向参考局部网格的短轴。沿各片的近似基底保留固定区，向游离端逐步加权。房室瓣在原形两侧做小幅摆动，动脉瓣从接近闭合的原形展开。演示使用同一心动时钟，暂停、半速和保存画面均复用该时钟。标注和点选随变形更新。

转轴、位移权重和时长为作者设定。没有测量压差、模拟密闭或计算血流，也没有患者数据。模型可能留缝，不能从缝隙推断功能。复核时逐一查看四组的单独与上下文镜头，核对方向、附着区、相邻结构、三帧措辞及原形还原。自动测试只检查几何、顺序和交互，专业结论保留待审。

## 本机复现

日常构建直接使用已提交的局部数据，不需要 Python、联网或 FBX 原件。重建时，在本项目安装锁定的 Node 依赖，另备 Python 3.12、NumPy 2.5.5、SciPy 1.18.1。将上表中所需的文件放在本地目录。转换器在解析前核对独立的 SHA-256，文件更新时会拒绝。不要把源文件加入发行包。

```sh
python3 tools/za-register.py wrist /path/to/FBX
python3 tools/za-register.py lobes /path/to/FBX
node --test tests/segments.test.mjs tests/meshChunks.test.mjs tests/wristExtra.test.mjs tests/lungLobes.test.mjs
npm run build:site
node tests/wristExtra.mjs
node tests/lungLobes.mjs
```

[选取与摘要](../tools/za-source.mjs) · [配准与导出](../tools/za-register.py) · [逐项来源与文件摘要](../data/za-wrist.json)。坐标量化至 1/32 模型毫米后合并重合顶点，删除零面积三角面。构建复核二进制摘要，测试再次对比网页分块与离线模型的每一项坐标、索引、包围盒和编号。3.6 的 54 个旧编号不动，先追加 11 个神经与关节条目，再追加 7 个肌肉条目。兼容分享只打开同侧手部，完整场景需要 3.8 或更新版本。

## 4.0 肺叶空间对照

运行 `npm run review:kit`，从首批复核的「心肺与胸廓」进入 `lobe-fit.html`。只在离线复核包叠加两个来源的原始配准网格。公开视图沿用分开观察的规则。

- 每段取原编号对应的全部索引和顶点。以同名肺叶为参照，先看三轴外接盒，再增加六个面对角线方向和四个体对角线方向，分别归一化后量取两端投影的超出量。278 段中三轴越界 12 段，只在其他方向发现超出 11 段。不是到肺表面的最短距离，开放网格也不能作为封闭体积判定。
- 选择编号或在图上点选分支，换视角查看边界和平移前的位置。试调按 0.25 模型毫米步长平移同叶分支组，范围 ±20。可标记复查归属、复查位置或证据不足。筛选依据原位，计数和表格实时更新。不要以减少数字为校准目标。
- 导出文件仅含格式、内容摘要、构建号、五叶位移和分支待办，导回前会显示替换范围。脚本拒绝混版、未知字段、无效编号、超范围或额外签核。专业复核与发布审批需在各自的登记中单独完成。

## 全身分层 · 4.11

“人体解剖 → 全身分层”打开独立参照。选择结构、旋转、换侧、固定一项再选另一项，可以观察同一姿势下两项的相对位置。未叠加课程人体、传统经脉或其他来源的模型。不能从外观推断接触、包绕、神经支配、血流和治疗用途。网格有简化，中文名、空间关系及许可范围待复核。

来源为前述 Z-Anatomy · Lluís Vinent Juanico。以下四个 [FBX](https://github.com/LluisV/Z-Anatomy/tree/PC-Version/Resources/Models/FBX) 及本组改编网格使用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。输入和输出 SHA-256 见 [数据清单](../data/za-field.json)，翻译、分区与选择依据见 [名称表](../tools/za-field.tsv)。

| 源文件 | 原仓库 Git blob | 显示部件 |
| --- | --- | ---: |
| MuscularSystem100.fbx | 2477e1b6caf97d7174762b5eec6cf1c80db64eed | 462 |
| NervousSystem100.fbx | 4ec6e3cb2a1ba821aca02c1d523ac614fdf41a02 | 227 |
| SkeletalSystem100.fbx | 7c62e45211bf3992bb7239170343e06e2b073865 | 217 |
| CardioVascular41.fbx | aa5bbcb63ae6e9ace8051111b3a85ea87f00c4f3 | 398 |

将原文件放在本地 `.work/za-field/`，在项目目录运行以下命令。转换器是维护工具，用户无需安装。各部件采用 FBX 世界矩阵，在同一网格按轴量化，纵轴全体减去 87 个源单位，三轴同乘 320 取整。显示时统一除以 32000。每片单独去重和简化，保留现有顶点位置，避免跨结构焊接。源坐标登记不能证明个体适配或解剖准确性。显示编号为 FBX 对象 ID。

```sh
npm install --prefix .work/za-field --ignore-scripts --no-fund --no-audit --save-exact meshoptimizer@1.1.1
node --max-old-space-size=4608 tools/za-field.mjs
node --test tests/fieldModel.test.mjs tests/meshChunks.test.mjs
```

复查时发现同名的左右迷走神经和冠状动脉网格，左右范围与长度差异明显，右侧包围盒中心和按面顶点均值落在左半部。跨中线并不等于标注有误。四段数据暂留在清单的 `skipped` 记录，不在显示目录，也未手工翻转。仅有一侧命名的结构不推断另一侧。既有 [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-7.html) 课程模型继续按其原授权和原配准单独使用。

## 手足骨局部配准

在全身分层中点“对照两套模型 · 手足骨”。独立投影比较上文 [Z-Anatomy](https://github.com/LluisV/Z-Anatomy/tree/PC-Version/Resources/Models/FBX) 简化骨层与 [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-7.html) 课程骨层。只在当前对照图中变换顶点副本，不改动原模型、神经血管、课程分镜、经络与已存视图。普通返回保持原参照，按“回到全身图看这块骨”才取消固定参照并定位。

- 左右分别核对 8 块腕骨和 5 块掌骨，7 块跗骨和 5 块跖骨。四组各自拟合。使用明确的名称、侧别和原始范围，任一项缺失、同侧重名或中心侧别异常即停止。详见[配对和变换](../src/boneFit.js)。
- 从每一块实际参与三角面的顶点计算源坐标轴向外接盒中心。用单位四元数求最小二乘旋转，再估计一个正比例与平移。无反射，不单独拉伸各轴。默认在拟合时剔除所看的一块，使用其余 12 或 11 块作参照。可纳入该骨再看差异。转后的圆圈表示原中心的变换结果，不重新按投影包围盒求中心。
- 显示两中心的三维距离占该组课程中心外接盒对角线的比例，保留一位小数。沿三个方向共用一个画面尺度。不同模型姿势、拓扑和简化都会影响结果。中心偏差仅反映当前算法和这两套数据，重合投影不能说明三维表面贴合。此图不对跨模型的神经、血管、穴位、筋膜作位置推断。名称、许可适用范围和几何对应需专业复查。
- 在验收包逐项检查“手足骨对照”，在复核资料的手、足分区逐对检查来源号。复现可用 `node --test tests/boneFit.test.mjs`，完成站点构建后运行 `node tests/boneCompare.mjs` 和 `node tests/boneDemand.mjs`。

### V4.16　空间复查抽样

在验收包打开 review/space.html 查看腕髋两侧、正背和两个斜侧方向，以及 23 个肺叶待核项。用 node tools/space-source.mjs .work/za-field 复算 data/space-rays.json。输入为 za-field.json 所列 NervousSystem100、MuscularSystem100、SkeletalSystem100 的原始 FBX。先比对文件摘要、编号、名称、原始面数，再按 FBXLoader 展开次序从 1 开始计面。世界坐标 Y 减 87，三轴乘 0.01，统一为分层图单位。以简化投影选定同一条视线，逐面与未简化三角形相交并保留最近命中。原始面和简化面不建立一一映射关系。该抽样和投影为 Z-Anatomy 的选取与改编，署名、原件下载和 CC BY-SA 4.0 许可沿用上文。

肺内分支的顶点编号和面序取自 BodyParts3D 4.0 的原 OBJ 部件，坐标沿用 anatomy.py 的配准，肺叶面沿用 za-register.py 焊接、重排后的局部面序。草案仅供复核，不写回网格。
