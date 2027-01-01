# 观络 · 六经三维辨读

学生对照一段文字和一处人体参照，把位置、感受和解释分开。收起图仍能读句子，遮去的词也要从讲解里撤下。三栏记录专练哪些话能从手头的材料得出。

**In short**
- 在六经各课和时序图旁打开一扇课窗，返回时仍能继续原来的问题。
- `2` 个空间例子，每次看 `1` 条同名路线或 `1` 个区域。另有 `3` 栏可独立收起的课堂假例。
- 人体无法显示时仍能练习。缺少直接依据就保留未知。只作传统文献教学，不判断个人病情。

## Appearance

**首屏和重绘使用相同的文字标识。** 从太阴进入时，右栏第一行图例用 `span#spLegend` 单独写 `足太阳膀胱经`。部位格用 `span#spSite` 单独写 `头项`。感受格用 `span#spWord` 单独写 `拘紧、疼痛`。这三项从首次打开就要同时可读，各自的 `span` 保留到该项撤去。加粗、字号和颜色由样式设置，栏目标题与说明放到这些 `span` 外。

Fidelity: Relational. One responsive dark jade dialog. A gold title and a compact return button stay in reach. Place a three-way lesson switch above a lit anatomical study and a text reading. In the spatial pane give a single gold route or one mint ring a visible textual label. Keep the three records side by side when space permits. Separate the answer, optional explanation and six-row time preview. Stack on phones. Scroll vertically in the dialog. Use text, pressed states and visible keyboard focus. The drawing illustrates the default view. Keep every display span in the table exactly as specified on every redraw.

![背面局部与头项文字](views/six-spatial__board.ui.svg)

![Inputs, outputs and dependencies of prompts/six-spatial](../.pdd/cards/six-spatial.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 太阳 · 头项、少阳 · 口咽目、三栏记录 | `button#spMode0` .. `button#spMode2` | `click` | `state.mode` | — |
| 足太阳、手太阳 | `button#spRoute0`, `button#spRoute1` | `click` | `state.route` | — |
| 口、咽、目 | `button#spSpot0` .. `button#spSpot2` | `click` | `state.spot` | — |
| 看侧面或回原面、看全身或看局部 | `button#spTurn`, `button#spScale` | `click` | `state.side`, `state.wide` | — |
| 收起人体或恢复人体 | `button#spMap` | `click` | `state.map` | — |
| 只留部位或恢复描述、展开解释或收起解释 | `button#spMask`, `button#spMore` | `click` | `state.mask`, `state.more` | — |
| 遮住或恢复自述、观察、测量 | `button#spCol0` .. `button#spCol2` | `click` | `state.columns` | — |
| 问怕冷、问加衣、问读数 | `button#spAsk0` .. `button#spAsk2` | `click` | `state.ask` | — |
| 有直接记录、材料不足 | `button#spAnswer0`, `button#spAnswer1` | `click` | `state.answer` | — |
| 展开讲解或收起讲解、本机朗读或停止朗读 | `button#spGuide`, `button#spListen` | `click` | `state.guide`, `state.voice` | — |
| 回查本句 | `button#spTrace` | `click` | `state.view` | — |
| 试读太阴、少阴、厥阴、少阳、太阳、阳明 | `button#spName0` .. `button#spName5` | `click` | `state.name`, `state.branch` | — |
| 本行三支 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析、病机关键条件、四时脉与方论异读 | `button#spOutline`, `button#spEvidence`, `button#spGates`, `button#spPhases`, `button#spKeys`, `button#spContext` | `click` | `state.view` | — |
| 按试读列盲练 | `button#spBlind` | `click` | `state.view` | — |
| 看时相对读、带到天人时序、带到医易同观 | `button#olGrid`, `button#olTime`, `button#olYi` | `click` | `state.view`, `state.clock` | — |
| 返回 | `button#spBack` | `click` | `state.view` | — |

Display-only: 下列值必须逐项放在指定的独立 `span` 中，每项最多出现一次。标题和图例的说明字另放，不能拼进值里。撤去时连同对应标签移走。所有题型、解释、转出和返回均按本表。动作按上表的按钮编号识别。

| 位置 | Tag#id | 仅含以下值 |
|---|---|---|
| 试读行、支、卦 | `span#spName`, `span#spBranch`, `span#spGua` | 分别为 `太阴`、`丑`、`临` 等，不带时或卦字 |
| 屏上方位与景别 | `span#spFrame` | `背面 · 局部`、`背面 · 全身`、`正面 · 局部`、`正面 · 全身`、`侧面 · 局部`、`侧面 · 全身` 之一 |
| 图上的区域 | `span#spRegion` | `颈后`、`口部`、`咽部`、`眼部` 之一 |
| 仅太阳经线图例 | `span#spLegend` | `足太阳膀胱经` 或 `手太阳小肠经` |
| 文字部位 | `span#spSite` | `头项`、`口`、`咽` 或 `目` |
| 感受描述 | `span#spWord` | `拘紧、疼痛`、`苦`、`干` 或 `眩` |
| 另看解释 | `span#spIdea` | 太阳为举例理由，少阳为取象 |
| 只在少阳展开解释后出现的动作和类比 | `span#spAct`, `span#spHinge` | 各处动作、`借开合说枢` |
| 自述、观察、测量 | `span#spSelf`, `span#spSeen`, `span#spMeter` | `我觉得怕冷`、`旁人见他加衣`、`36.6 ℃` |
| 当前问题、答题状态 | `span#spAsk`, `span#spMark` | 本题问句和 `未作答`、`答对了`、`再想一想` 之一 |
| 讲解正文、讲解中的图示名称 | `span#spLine`, `span#spMapLine` | 独立的完整一句和图示名称。不与图上的图例共用标签 |
| 转入的目标课名和主钟 | `span#spHost`, `span#spClock` | 只在抵达后出现，分别是目标的短标题和两位时分，如 `六经提纲` 和 `02:18` |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.mode`, `state.route`, `state.spot` | `0`, `0`, `0` | 太阳、足经。初入少阳看口 |
| `state.map`, `state.side`, `state.wide` | `true`, `false`, `false` | 有图，背面局部 |
| `state.mask`, `state.more` | `false`, `false` | 可读描述，解释收起 |
| `state.columns`, `state.ask` | `[true,true,true]`, `0` | 假例三栏都在，先问怕冷 |
| `state.answer` | `null` | 未作答 |
| `state.guide`, `state.voice` | `false`, `false` | 讲解收起，无朗读 |
| `state.view` | `六经三维辨读` | 课窗 |
| `state.name`, `state.branch`, `state.clock` | `太阴`, `丑`, `02:18` | 从太阴提纲进入的课堂例子 |

</details>

## 撤图与遮词

小禾从太阴丑时的六经提纲打开课窗。她在太阳例里看颈后，切换到手经。她收起人体后，仍可以从文字读出拘紧和疼痛。她再按只留部位，原先的回答就没有依据了。

**图能帮忙找位置，撤图不影响文字。** 选另一个题型时从该题第一项开始，恢复其默认镜头和材料，清空作答和解释。讲解展开与否、试读行和时辰沿用。重复选中当前项不重置。

- `太阳 · 头项` 初见 `背面 · 局部` 和 `颈后`，只显示 `足太阳膀胱经` 路线。`手太阳` 换成 `手太阳小肠经`，`足太阳` 换回。两者同名，图上只画所选路线，颈后是文字中的区域，不是精确穴位。文字分列 `头项` 与 `拘紧、疼痛`，另分清触察到的脉位和本人说的怕冷。`展开解释` 才见 `借足经贯通上下举例，手经仍可对看`。`收起解释` 不撤原句。
- `看侧面` 只换方位，`回原面` 回到本题起始面。`看全身` 和 `看局部` 只改景别。切手足、收放图、展开解释、试读别行时，保留镜头和作答。`收起人体` 后撤去人体、经线、图上区域、图例、手足按钮、方位与景别按钮，保留文字及 `恢复人体`。恢复时重现原路线和镜头。
- `只留部位` 同时撤掉描述、依赖描述的解释、展开解释与回查本句的按钮、答案反馈、讲解里相关的字词。人体上的中性位置仍能看，部位名称仍能读。`恢复描述` 不自动展开解释。不能用颜色、语音、无障碍标签、提示或残留的节点泄露遮住的文字。
- 实际课堂用已有三维人体、路线和区域资料，只标方向和大致范围。图形不可用时可以看文字参照，提示 `三维暂不可用，仍可读文字`。不补造路径、不采集个人资料，不从图面判断痛感、病势或处置。

## 少阳的三处

**每次只标一处，不把三处串成一条经线。** `少阳 · 口咽目` 从 `正面 · 局部` 和 `口` 开始，没有手足按钮或经线图例。文字部位、描述是两个独立的值。`展开解释` 后才见动作、`借开合说枢` 和当处取象，均标明属于传统类比。换部位保留解释展开与否、遮词状态、镜头和有无人体，清空上题作答。收起人体也可以换部位。恢复描述后需重新展开解释。

| 按钮与文字部位 | 图上区域 | 描述 | 动作 | 取象 |
|---|---|---|---|---|
| `口` | `口部` | `苦` | `说话时张合` | `借火味说苦` |
| `咽` | `咽部` | `干` | `吞咽` | `借近火易干作比` |
| `目` | `眼部` | `眩` | `眨眼` | `借动摇联想风与火` |

## 三栏记录与答题

**一栏只能回答本栏的问题。** `三栏记录` 是独立编写的假例。没有图、区域、镜头、部位、描述、回查本句或解释按钮。三项依次为自述 `我觉得怕冷`、观察 `旁人见他加衣`、测量 `36.6 ℃`。按一栏只收起或恢复这一栏，遮住后显示 `暂遮`，原值移走。问句仍能读，隐藏不等于否定。改变任何一栏或切换所问就回到 `未作答`。

| 所问 | 问句 | 直接依据 |
|---|---|---|
| `问怕冷` | `能确认自觉怕冷吗？` | 只看自述 |
| `问加衣` | `能确认加衣吗？` | 只看观察 |
| `问读数` | `能确认具体读数吗？` | 只看测量 |

太阳和少阳问 `能从文字读出这处的感受吗？`，只看描述是否可读。每次遮词、恢复描述都清空上一答。全部题型用 `有直接记录`、`材料不足` 两项。有依据时选前者答对，缺依据时选后者答对。初为 `未作答`，答后为 `答对了` 或 `再想一想`，另给理由。可以改答。遮住的内容不在理由中复述。

## 讲解跟着材料换

**只读当前所问和可见内容。** `展开讲解` 显示讲解正文，另有 `本机朗读`。有图时另列讲解中的图示名称，太阳只写当前经线全名，少阳只写当前区域，如 `咽部`。收起人体或进入三栏时撤去讲解中的图示名称，保留讲解正文。换题、撤图、遮词与换栏后立即按下表改写。`收起讲解` 移走正文、图示名称与朗读入口。

| 条件 | 讲解正文，逐字含句号 |
|---|---|
| 太阳或少阳，描述已遮 | `只见部位，描述已遮。` |
| 太阳，描述可读 | `拘紧和疼痛要读文字。` |
| 少阳，描述可读，按口、咽、目依次为 | `苦写的是滋味。`、`咽干没有交代饮量。`、`眩写的是眼前的感受。` |
| 三栏，所问栏已遮 | `本问所需的一栏已遮。` |
| 三栏，所问栏可见，按自述、观察、测量依次为 | `怕冷见于自述。`、`加衣见于他人观察。`、`数值见于测量。` |

只在明确点按时使用设备本地中文语音，不把内容送到网络。播放时可以 `停止朗读`。换材料、换题、转出、遮挡或关闭时停掉旧声音，不自动续播。设备没有本地声音时保留文字，提示 `本机语音不可用，请看文字讲解`。

## 试读与回查

**人体随所读材料，主钟只在明确带走时调整。** 实际从原课的行与支进入，少阳行默认进入少阳例。试读不会改动上方材料。换行尽量保留共同支，否则取新行第一支。六行依次为 `太阴` 的 `亥子丑`、`少阴` 的 `子丑寅`、`厥阴` 的 `丑寅卯`、`少阳` 的 `寅卯辰`、`太阳` 的 `巳午未`、`阳明` 的 `申酉戌`。十二支从亥到戌依次对 `坤、复、临、泰、大壮、夬、乾、姤、遯、否、观、剥`。例如太阴换厥阴保留 `丑`、`临`，选第三支见 `卯`、`大壮`。改试太阳取 `巳`、`乾`。

- 普通转出仅带试读行和支。抵达后课名分别为 `六经提纲`、`同症异机对读`、`三阴三阳开合枢`、`六经时相辨析`、`病机关键条件`、`四时脉与方论异读`。`看时相对读` 抵达 `六经时相对读` 的试读列，保留固定参照与遮挡。`按试读列盲练` 按该列重新出题，揭晓前不露答案，揭晓后可按题中行和列来本课。
- `回查本句` 只在可以读到描述时出现，按材料查太阳的头项或少阳所选部位的提纲，和普通试读入口分开。返回或 Escape 逐层恢复原来的材料、镜头、作答与焦点。示例从 `六经提纲` 来，直接返回仍到 `六经提纲`。以上均保留示例主钟 `02:18`。
- `带到天人时序` 抵达 `时序藏象`。`带到医易同观` 抵达 `十二消息`。只有这两项明确改钟。同支保留分钟，换支在同日取时辰中心，结束旧对照。例如 `丑` 保留 `02:18`，`巳` 取 `10:00`。
