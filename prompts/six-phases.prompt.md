# 观络 · 六经时相辨析

在一张时相表上，学会分辨范围、推演和有前提的特例。相同的地支可以出现在不同的问题里。把各自的依据带回去，才能读懂它们为什么能并存。

**In short**
- 从时序、医易、时相对读、研习课或六经课堂带入一行和一支。
- `6` 行各 `3` 支。只有 `3` 行另有相对推演。日、月、年可逐层撤下。
- 缺了材料就撤去对应标记和解释。时钟只在明确带走时改变。仅供文献教学。

## Appearance

Fidelity: Relational. One dark jade teaching dialog with a compact heading, six names and three reading modes. Align twelve columns, gold and mint marks and short text equivalents. Stack evidence and wrap controls on narrow screens, with no horizontal panning. Keep inactive layers out of the visible and accessible view.

![阳明的三份依据](views/six-phases__board.ui.svg)

![Inputs, outputs and dependencies of prompts/six-phases](../.pdd/cards/six-phases.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 太阴、少阴、厥阴、少阳、太阳、阳明 | `button#phName0` .. `button#phName5` | `click` | `state.name`, `state.branch` | — |
| 数范围、看推演、分尺度 | `button#phMode0` .. `button#phMode2` | `click` | `state.mode` | — |
| 全日、只比辰戌丑未 | `button#phRange0` .. `button#phRange1` | `click` | `state.ends` | — |
| 选列，亥起戌止 | `button#phCol0` .. `button#phCol11` | `click` | `state.branch`, `state.name` | — |
| 同列问题，编号同经名 | `button#phClue0` .. `button#phClue5` | `click` | `state.clue`, `state.name` | — |
| 欲解材料、相对推演 | `button#phDirect`, `button#phRelative` | `click` | `state.direct`, `state.relative` | — |
| 另段特例，仅阳明看推演时出现，其他经名下无此按钮 | `button#phCase` | `click` | `state.special`, `state.answer` 每次切换都重置为 `null` | — |
| 足够、还缺条件 | `button#phAnswer0` .. `button#phAnswer1` | `click` | `state.answer` | — |
| 日内时辰、月内月相、年内月序 | `button#phDay`, `button#phMoon`, `button#phYear` | `click` | `state.day`, `state.moon`, `state.year` | — |
| 时辰配经、时照部位 | `button#phMap0` .. `button#phMap1` | `click` | `state.map` | — |
| 试读本行三支 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢 | `button#phOutline`, `button#phEvidence`, `button#phGates` | `click` | `state.view` | — |
| 看时相对读、带到天人时序、带到医易同观 | `button#olGrid`, `button#olTime`, `button#olYi` | `click` | `state.view`, `state.clock` | — |
| 另读月候单列、返回 | `button#phMeasure`, `button#phBack` | `click` | `state.view`, `state.name`, `state.branch` | — |

Display-only: 下表每项使用独立标签，文字不带栏目名。撤下时整个标签消失。

| 场合 | Tag#id | 内容 |
|---|---|---|
| 在课内 | `span#phName`, `span#phBranch`, `span#phGua` | 经名、地支、卦名单列，后两项仅在能试读日内时显示 |
| 数范围 | `span#phTotal`, `span#phGroups`, `span#phPairs` | 全图计数、两组统计、三阴两两交集 |
| 数范围 | `span#phPeak`, `span#phCommon`, `span#phMembers`, `span#phReveal` | 最多的支、三阴共同支、当前列经名、点题后揭示的经名 |
| 看推演 | `span#phSlot`, `span#phOpposite`, `span#phAnchor`, `span#phCondition`, `span#phMark` | 直接所列、推演结果、特例参照、特例条件、答题判语 |
| 分尺度 | `span#phDaily`, `span#phLunar`, `span#phAnnual`, `span#phPlace` | 日、月、年和所选位置 |
| 离开本课 | `span#phHost`, `span#phClock` | 实到的课堂和主时钟 |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.view` | 六经时相辨析 | 当前课 |
| `state.origin` | 六经提纲 | 来源 |
| `state.clock` | 02:18 | 当日主时钟 |
| `state.initial` | 太阴 | 原行 |
| `state.start` | 丑 | 原支 |
| `state.name` | 太阴 | 当前行 |
| `state.branch` | 丑 | 当前支 |
| `state.mode` | 0 | 三种读法按表从零编号 |
| `state.ends` | false | 全日 |
| `state.clue` | null | 未点题 |
| `state.direct` | true | 欲解材料开 |
| `state.relative` | true | 相对推演开 |
| `state.special` | true | 阳明特例开 |
| `state.answer` | null | 未答 |
| `state.day` | true | 显示时辰 |
| `state.moon` | true | 显示月相 |
| `state.year` | true | 显示月序 |
| `state.map` | 0 | 默认读配经 |

</details>

## 为什么丑和寅都是三行

小禾从太阴提纲进来，在丑看到三阴。她选寅，仍是三行，却换进了少阳。她点口咽目那一题，核对少阳提纲。返回后她只比较四个季末，发现最高的列只剩丑。

经名按控件表编号。按按钮值操作，缺值取目标名。换经保留共同支，否则取新行首支。选列保留还在此列的经名，否则取表中第一项。十二列按 `亥子丑寅卯辰巳午未申酉戌` 编号，消息卦依次为 `坤、复、临、泰、大壮、夬、乾、姤、遯、否、观、剥`。试读本行只选该行三支。

| 行 | 欲解材料所列 | 同列问题 | 相对推演 | 日内读法 | 月内类比 | 年内月序 |
|---|---|---|---|---|---|---|
| 太阴 | `亥子丑` | `哪一行另段谈不渴？` | `巳午未` | `21:00–次日03:00` | `晦日前后` | `十月至十二月` |
| 少阴 | `子丑寅` | `哪一行提纲明说脉微、细？` | `未列推演` | `23:00–次日05:00` | `初一至上弦` | `十一月至次年正月` |
| 厥阴 | `丑寅卯` | `哪一行把饥和意愿分开？` | `未列推演` | `01:00–07:00` | `初三以后约七天半` | `十二月至次年二月` |
| 少阳 | `寅卯辰` | `哪一行分说口、咽、目？` | `未列推演` | `03:00–09:00` | `上弦附近` | `正月至三月` |
| 太阳 | `巳午未` | `哪一行把脉浮和恶寒并读？` | `亥子丑` | `09:00–15:00` | `望日前后` | `四月至六月` |
| 阳明 | `申酉戌` | `哪一行以胃家实提问？` | `寅卯辰` | `15:00–21:00` | `下弦附近` | `七月至九月` |

数范围把全图 `18 格 · 12 支` 与 `三阳 9 支 · 三阴 5 支 · 共用寅卯` 放在一起。三阴两两交集按太少、少厥、太厥的次序读 `子丑 · 丑寅 · 丑`。全日最多为 `丑、寅`，只比辰戌丑未则为 `丑`。这个筛选只改变最高列的候选，不改试读列和全图计数。三阴共同一支始终是 `丑`。

同列经名按表序用顿号相隔，如 `太阴、少阴、厥阴` 和 `少阴、厥阴、少阳`。只给当前列的题。点题揭示经名并选中该行，附一条核对依据。换列、换经或离开数范围清除揭示。

## 为什么申时能找到两份材料

看推演时，三份材料分轨开关。撤一份只除该轨的读数、图形和解释，其他轨保留。可以全部收起，再点恢复。直接一轨说明欲解指向可能缓解。相对一轨只读上表有依据的三例，标清是作者移过半圈谈欲作或欲剧的推演。其余三行显示 `未列推演`，不补标记。另课的当治时解释、方义和实际用时均不并入。

阳明有第三份材料。用 `申时参照` 标出日晡的一种读法，另有接近日落的读法，会随时令和地域而异。单点提示，切勿把特例涂满三支。条件为 `腑实语境 · 发热有时且热势高`，这是这段文字的解释。换到酉、戌仍可查例，但提示选列不是固定发作点。问 `只凭申时就够吗？`，初始 `尚未作答`，选 `足够` 得 `再想一想`，选 `还缺条件` 得 `答对了`。可改答。换经、换支或换读法清空作答。各轨开关保留。

**只有阳明显示「另段特例」按钮。每次收起特例都清空作答，再展开必须重新答题。**

| 看推演时 | 按钮、特例和作答 |
|---|---|
| 太阴、少阴、厥阴、少阳、太阳 | 只有欲解材料、相对推演两项开关。整个 `另段特例` 按钮、所在行、条件、题目、判语均不存在，不能留下禁用或隐藏的按钮。 |
| 阳明点 `另段特例` 收起 | 只留该按钮供恢复。立即把选择清为 `null`，移除参照、条件、题目和判语。 |
| 阳明再点 `另段特例` 恢复 | 重新出现一题，两个选项均未选，判语一律为 `尚未作答`。即使撤下前答对了，也不能恢复旧选择或旧判语。 |

## 同一行的三种尺度

分尺度时始终保留地支原列。日内读法是时辰换算，月内是作者类比，年内按传统月序对照。说明太阳以日中、望附近、夏季作比。每层可独立撤下和恢复，不从月序推算实际月相。撤日内同时撤去卦、试读支、位置表、试读和时钟转出控件。三层皆关仍保留经名与地支原列。

日内每次只看一种位置。同一支切换时撤下另一位置。配经按时辰表，子为 `足少阳胆经`。时照是另一套文献部位说明，按亥至戌依次为 `气海、尾闾、背堂、玄枢、夹脊、陶道、玉枕、泥丸、明堂、膻中、中脘、神阙`。不画连线或补绘人体。配经已遮时不泄露经线。另读月候单列进入 `月候单列`，另课只在子、寅两例中选择，其他支明确提示另举寅例，不改主时钟。

## 带着哪一支离开

从时相对读、提纲、同症异机对读、开合枢、时序藏象、十二消息日图、六子六经或研习进入。带入经名与试读支，无指定经名按该列第一行。返回或 Escape 恢复来源、原行原支、答题、遮挡、滚动和焦点。打开 `六经提纲`、`同症异机对读`、`三阴三阳开合枢` 带走所选行与支。看时相对读到 `六经时相对读` 的试读列，保持参照和遮挡。

只有带到天人时序或医易同观才将试读支带到 `时序藏象` 或 `十二消息` 日图。同支保留分钟，换支取当日时辰中心并结束旧对照，如子 `00:00`、申 `16:00`。推演和月年类比不参与换时。未明确转出，主时钟仍为 `02:18`。材料只作辨读，不推算个人病情、诊疗或用药时机。
