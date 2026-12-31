# 观络 · 病机关键条件与十九病机选例

在一份课堂改编的记录上，先问解释要覆盖多少，再动一条线索，比较两种读法。用五个选例练习从归属继续追问。抄录次数、病名和时辰都不能替读者找出主证。

**In short**
- 「病机关键条件」可从天人时序、医易同观、时相对读、六经各课和相关研习题进入。
- 同一份记录有 `3` 个时点。并排核对 `2` 种读法。十九病机只举 `5` 例，仅风掉眩展开旁查。
- 撤掉记录就收回依赖它的判断。未记与明确未见分开。只作传统文献讨论，不据此诊疗或开方。

## Appearance

Fidelity: Relational. One responsive dark jade classroom dialog. A warm gold heading and three reading tabs lead to a bracket over a time line, two aligned comparisons, or a five-example reading. Use mint highlights with text equivalents, visible focus, compact selectors and a quiet footer for independent time previews. Only the inner dialog scrolls vertically. Wrap rows and stack columns on phones.

![重抄与脉位的两种作用](views/six-keys__board.ui.svg)

![Inputs, outputs and dependencies of prompts/six-keys](../.pdd/cards/six-keys.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 划范围、找关键、十九病机选例 | `button#mkMode0` .. `button#mkMode2` | `click` | `state.mode`, `state.answer` | — |
| 一项表现、同段一组、全程 | `button#mkScope0` .. `button#mkScope2` | `click` | `state.scope` | — |
| 复记 | `button#mkMiddle` | `click` | `state.middle` | — |
| 发热、恶寒 | `button#mkHeat`, `button#mkCold` | `click` | `state.heat`, `state.cold` | — |
| 合并重抄或展开重抄 | `button#mkEcho` | `click` | `state.echo` | — |
| 未记、脉沉、脉浮 | `button#mkPulse0` .. `button#mkPulse2` | `click` | `state.pulse` | — |
| 风掉眩、寒收引、痛痒疮、湿肿满、暴强直 | `button#mkCase0` .. `button#mkCase4` | `click` | `state.sample` | — |
| 未记、明见、明记未见 | `button#mkSeen0` .. `button#mkSeen2` | `click` | `state.seen` | — |
| 肾水、肺金、心火、脾土 | `button#mkVia0` .. `button#mkVia3` | `click` | `state.via` | — |
| 未记、偏盛、偏虚 | `button#mkStrength0` .. `button#mkStrength2` | `click` | `state.strength` | — |
| 当页问题的选项，依下文顺序，第三项仅找关键有 | `button#mkAnswer0` .. `button#mkAnswer2` | `click` | `state.answer` | — |
| 太阴、少阴、厥阴、少阳、太阳、阳明 | `button#mkName0` .. `button#mkName5` | `click` | `state.name`, `state.branch` | — |
| 试读本行三支 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析 | `button#mkOutline`, `button#mkEvidence`, `button#mkGates`, `button#mkPhases` | `click` | `state.view` | — |
| 查太阳脉浮、查少阴提纲、查少阳目眩 | `button#mkTrace0` .. `button#mkTrace2` | `click` | `state.view` | — |
| 病证症机、三段记录、换所问、多方联动 | `button#mkReason`, `button#mkLogic`, `button#mkPriority`, `button#mkFive` | `click` | `state.view` | — |
| 看时相对读、带到天人时序、带到医易同观 | `button#olGrid`, `button#olTime`, `button#olYi` | `click` | `state.view`, `state.clock` | — |
| 返回 | `button#mkBack` | `click` | `state.view`, `state.name`, `state.branch` | — |

Display-only: 每个结果独立成项，标签内只含下文给出的值。未列出的材料与对应标签一并撤去。

| 位置 | Tag#id | 可见值 |
|---|---|---|
| 划范围 | `span#mkTerm`, `span#mkFocus`, `span#mkBasis`, `span#mkAgain` | 术语、所问、记录检查、复记内容 |
| 找关键 | `span#mkCopies`, `span#mkSide0`, `span#mkSide1` | 抄录数、甲、乙的判语 |
| 十九病机选例 | `span#mkLabel`, `span#mkTopic`, `span#mkCenter` | 选例范围、当前例、归属 |
| 仅风掉眩 | `span#mkObserved`, `span#mkPath`, `span#mkExplain` | 色脉记录，后两项只在明记未见时出现 |
| 课内 | `span#mkMark`, `span#mkName`, `span#mkBranch`, `span#mkGua` | 答题反馈、经名、地支、消息卦 |
| 离开本课 | `span#mkHost`, `span#mkClock` | 实到的课堂或分题、主时钟 |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.view` | 病机关键条件 | 当前课 |
| `state.origin` | 六经提纲 | 原课 |
| `state.clock` | 02:18 | 当日主时钟 |
| `state.name` | 太阴 | 经名试读 |
| `state.branch` | 丑 | 原支，临卦 |
| `state.mode` | 0 | 划范围 |
| `state.scope` | 0 | 一项表现 |
| `state.middle` | true | 有复记 |
| `state.heat` | true | 有初记发热 |
| `state.cold` | true | 有初记恶寒 |
| `state.echo` | true | 发热抄三处 |
| `state.pulse` | 1 | 初记脉沉 |
| `state.sample` | 0 | 风掉眩 |
| `state.seen` | 0 | 色脉未记 |
| `state.via` | 0 | 旁查先读肾水 |
| `state.strength` | 0 | 盛虚未记 |
| `state.answer` | null | 当前题待答 |

</details>

## 哪一条改变了读法

阿禾从太阴丑时的提纲进来，先读初记的发热。她把问题放大到全程，又抽去复记。回看初记，一项与一组的依据还在。她换到找关键，合并三处抄录，两栏没变。她把脉沉换成脉浮，两栏的结果才对调。

首次打开选 `划范围` 和 `一项表现`。图中画的是点 `找关键` 后的画面。三种读法共用一扇课窗，每次只显示当前读法的内容。六经试读和 `换所问` 始终保留。

按按钮值操作，缺值按目标名。各组按上表从零编号。选中项标 `aria-pressed` 为 `true`。切换读法不丢记录。改变读法、记录、范围、例子或追问条件后，当页答案清空。点已选的单选项不重置。未答显示 `尚未作答`，选错显示 `再想一想`，答对显示 `答对了`，并说明理由。可重新作答。未显示的控件不改变内容。

## 划范围

初记发热、恶寒、脉沉，复记 `热仍在`，末记热退。三段为课堂改编。**换问题只移动取材的括号，时点、重抄次数和经名都不补材料。** 点复记可反复收起或恢复，收起时不再显示复记内容。

| 问题 | 术语 | 所问 | 所需记录 |
|---|---|---|---|
| 一项表现 | `症机` | `初记发热` | 初记发热 |
| 同段一组 | `证机` | `初记发热与恶寒` | 两项同在初记 |
| 全程 | `病机（狭义）` | `三次热势变化` | 初记发热、复记、末记 |

齐时显示 `所需记录齐`。缺项在 `缺` 后按表顺序列出 `初记发热`、`初记恶寒`、`复记`，多项用顿号连接。未要求的项目不影响本问。末记固定。术语为这节课的范围约定。题目「经过写全了，就能认定主证吗？」的选项依次是 `可以认定`、`还要比较`，后者正确。要查哪项能改变解释。

## 找关键

只查同一份初记。发热和恶寒各自点一次撤下，再点恢复。发热在时，合并重抄把 `3 处 · 1 条` 切到 `1 处 · 1 条`，再展开可还原。撤下发热时抄录数和合并按钮一起消失，恢复发热沿用撤下前的抄录数。另选 `未记`、`脉沉`、`脉浮` 改初记脉位。

**两栏只比各自列出的两项。** 甲取太阳提纲里的恶寒与浮脉，乙取少阴另段初起的发热与沉脉。少阴提纲另谈微细，不能把沉写回提纲。甲只取提纲中的两项，头项材料并未给出。每栏先看是否缺记录，再看脉位是否吻合。

| 缺的记录或对照结果 | 甲 | 乙 |
|---|---|---|
| 本栏第一项和脉位 | `缺恶寒、脉位` | `缺发热、脉位` |
| 仅本栏第一项 | `缺恶寒` | `缺发热` |
| 仅脉位 | `缺脉位` | `缺脉位` |
| 记录齐，实记脉位与要求相反 | `脉位不合` | `脉位不合` |
| 记录齐，实记脉位与要求相同 | `两项相合` | `两项相合` |

题目「热与恶寒都在，换什么能让两栏对调？」依次选 `病名`、`抄录次数`、`脉位`，第三项正确。这里借反常处练习抓主证。病名只是题目，仍须找主证与辨机，不能套方。

## 十九病机选例

标明 `十九病机 · 选五例`。分读「诸」概括的一类现象和「皆」所提示的归属。**归属给出继续追问的起点，不判个人病因。** 分开显示例名与归属。选例互不补证。

| 例名 | 归属 | 题目 | 两项按序 | 正确项 |
|---|---|---|---|---|
| `风掉眩` | `肝` | 只记眩，能说相关色脉已经出现吗？ | `已经见到`、`还缺记录` | 后者 |
| `寒收引` | `肾` | 本例把哪两项合读？ | `寒和拘急`、`寒和疮痒` | 前者 |
| `痛痒疮` | `心` | 三项并列就能排出先后吗？ | `可以排序`、`先后未明` | 后者 |
| `湿肿满` | `脾` | 单看归属，还少哪一步？ | `找归属`、`查盛虚` | 后者 |
| `暴强直` | `风` | 这里的风放在哪一类？ | `病性线索`、`脏名` | 前者 |

## 风掉眩的有无、盛虚与五胜

只有第一例列色脉。`未记` 显示 `待查色脉`。`明见` 显示 `见面青、脉弦`，只能说有直接线索。两者均不显示旁查。`明记未见` 显示 `明记两项未见`。此时才展开旁查，先看肾水和 `待查盛虚`。这是选段中的追问顺序。

以肝木为中心，分别查相生与相克，借五胜追问哪一方可能偏强、偏弱。所有推演都带假设，切勿由未见直接推出虚。换例或换色脉时清除旁查，改查另一方时重回 `未记` 和 `待查盛虚`。从盛或虚点回未记只撤去推演，保留所选关系。

| 旁查 | 关系 | 偏盛 | 偏虚 |
|---|---|---|---|
| 肾水 | `水生木` | `选段未展开` | `水虚，木少所养` |
| 肺金 | `金克木` | `金盛，制木太过` | `金虚，制木不足` |
| 心火 | `木生火` | `火盛，金受制` | `火虚，子耗母气` |
| 脾土 | `木克土` | `选段未展开` | `土虚，培木不足` |

## 带到别课

六经试读独立于上方判断。换行保留共同支，否则取新行首支。按经名顺序六行依次是 `亥子丑`、`子丑寅`、`丑寅卯`、`寅卯辰`、`巳午未`、`申酉戌`。按 `亥子丑寅卯辰巳午未申酉戌` 查 `坤、复、临、泰、大壮、夬、乾、姤、遯、否、观、剥`。课堂示例从 `太阴`、`丑`、`临`、`02:18` 开始。其他入口沿用原课所选行与支，或主时钟所在列的第一行。

- `六经提纲`、`同症异机对读`、`三阴三阳开合枢`、`六经时相辨析` 接试读行与支。找关键的查太阳脉浮、查少阴提纲和风掉眩的查少阳目眩另到对应提纲，返回恢复原题。`六经时相对读` 接试读列，保留固定参照和配经遮挡。
- 划范围可转 `病证症机` 读所选解释范围，找关键可转 `三段记录` 对照补记。风掉眩可转 `多方联动`。各页可去 `换所问` 核对主次。另课不借用本题作答。
- 返回或 Escape 逐层回原题和焦点。试读中直接返回恢复进入前的行、支和钟表。`厥阴` 试读 `卯` 为 `大壮`，直接返回太阴丑时提纲。
- 只有带到天人时序的 `时序藏象` 或医易同观的 `十二消息` 才改变主时间。同支保留分钟，换支取当日时辰中心并结束旧对照。`阳明` 的 `申` 取 `16:00`，太阴的 `子` 取 `00:00`。各次转出均在离开本课的两个独立标签显示实到课名或分题和主时钟。
