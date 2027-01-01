# 观络 · 阳明燥湿与通降凉辨读

两处都写燥，为何一处谈凉，另一处谈热？对读两例与需、讼两卦，再把胃肠两幅图和讲者的解释分开撤补。缺少的图格不能拿讲解来填。

**In short**
- 从六经课窗打开阳明，选`两处说燥`、`需讼取象`、`胃家实`或`撤去再答`。
- `2` 例说燥、`2` 幅卦、`3` 项讲解、`6` 道撤证题。可查`12` 门前课。
- 一处缺了依据，保留其余部分。课堂按传统文献的一种读法编写，不采集个人记录，不作诊断、预测或用药指导。

## Appearance

Fidelity: Relational. In one dark jade scrollable lesson keep a compact amber title, trial time, return button and four tabs. The opening pair of illustrated cards share one word. Distinguish the selected card by text and outline. The next tabs replace the pair with a six-line diagram or two illustrated records and a three-part explanation. Keep the question below the materials, followed by lookups and trial hours. The last tab replaces all reading content with practice. Stack cards on narrow screens. Preserve keyboard focus. Withdrawing a piece removes its picture, caption and spoken cues together.

![两处都写燥，先找范围](views/six-yangming__reading.ui.svg)

![Inputs, outputs and dependencies of prompts/six-yangming](../.pdd/cards/six-yangming.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 两处说燥、需讼取象、胃家实、撤去再答 | `button#ymMode0` .. `button#ymMode3` | `click` | `state.mode` | — |
| 查甲、查乙、各自撤补线索 | `button#ymAsk0`, `button#ymAsk1`, `button#ymClue0`, `button#ymClue1` | `click` | `state.ask`, `state.clues` | — |
| 换上下卦、撤或补上卦、讲者取象、送卦去推演 | `button#ymFlip`, `button#ymTop`, `button#ymSymbol`, `button#ymLab` | `click` | `state.flip`, `state.top`, `state.symbol`, `state.view` | — |
| 换例、撤或补后图肠栏、讲者拆解 | `button#ymSwap`, `button#ymGut`, `button#ymTheory` | `click` | `state.same`, `state.gut`, `state.theory` | — |
| 撤补通、降、凉 | `button#ymPart0` .. `button#ymPart2` | `click` | `state.parts` | — |
| 各页小问，选项按下文次序 | `button#ymAnswer0` .. `button#ymAnswer2` | `click` | `state.answer` | — |
| 支持、相反、不足、撤去一份、揭晓 | `button#ymPick0` .. `button#ymPick2`, `button#ymRemove`, `button#ymReveal` | `click` | `state.pick`, `state.first`, `state.shown` | — |
| 下一题、再练、本题回查 | `button#ymNext`, `button#ymAgain`, `button#ymLocate` | `click` | `state.at`, `state.round`, `state.view` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析、病机关键条件 | `button#ymOutline`, `button#ymEvidence`, `button#ymGates`, `button#ymPhases`, `button#ymKeys` | `click` | `state.view` | — |
| 四时脉与方论异读、六经三维辨读、六经时相与方义、按本列盲练 | `button#ymContext`, `button#ymSpatial`, `button#ymTiming`, `button#ymBlind` | `click` | `state.view` | — |
| 少阴寤寐辨读、厥阴交接与厥热辨读、太阴承载与四时辨读、少阳窍位与脉文辨读 | `button#ymSleep`, `button#ymTransition`, `button#ymBearing`, `button#ymShaoyang` | `click` | `state.view` | — |
| 申、酉、戌 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 看时相对读、带到天人时序、带到医易同观、返回 | `button#olGrid`, `button#olTime`, `button#olYi`, `button#ymBack` | `click` | `state.view`, `state.clock` | — |

Display-only: 每个`span`只放表中所指的值，说明和标签另放。编号从`0`算起。撤去、未出现或不适用的内容连同元素移除。

| 项目 | Tag#id | 值 |
|---|---|---|
| 经名、试读支、试读消息卦 | `span#ymName`, `span#ymBranch`, `span#ymGua` | `阳明`，初为`申`、`否` |
| 甲乙线索 | `span#ymScene0`, `span#ymScene1` | 见两例 |
| 上卦、下卦、全卦名、取象 | `span#ymUpper`, `span#ymLower`, `span#ymFigure`, `span#ymIdea` | 见需讼 |
| 提纲、前图胃肠、后图胃肠 | `span#ymText`, `span#ymStomach0`, `span#ymBowel0`, `span#ymStomach1`, `span#ymBowel1` | `胃家实`，每栏只写`虚`或`实` |
| 通、降、凉的解释，两处联系，合读 | `span#ymWord0` .. `span#ymWord2`, `span#ymEdge0`, `span#ymEdge1`, `span#ymJoin` | 见拆解 |
| 小问、判语、理由 | `span#ymQuestion`, `span#ymMark`, `span#ymWhy` | 阅读页显示 |
| 撤证题号、阶段、判断句、甲乙材料 | `span#ymCount`, `span#ymStep`, `span#ymTask`, `span#ymLeft`, `span#ymRight` | 见六题 |
| 正解、实选、理由、末题分数 | `span#ymResult`, `span#ymChoices`, `span#ymReason`, `span#ymScore` | 揭晓后显示 |
| 抵达短标题、当前钟表 | `span#ymHost`, `span#ymClock` | 转出或回查时显示。练习本页不显示 |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.mode`, `state.branch`, `state.clock`, `state.view` | `0`, `申`, `02:18`, `阳明燥湿与通降凉辨读` | 从丑时提纲进入，主钟未动 |
| `state.ask`, `state.clues` | `0`, `[true,true]` | 查甲，两例都在 |
| `state.flip`, `state.top`, `state.symbol` | `false`, `true`, `true` | 需，六画和取象齐全 |
| `state.same`, `state.gut`, `state.theory`, `state.parts` | `false`, `true`, `true`, `[true,true,true]` | 两图相替，展开三项拆解 |
| `state.answer` | `null` | 小问未答 |
| `state.at`, `state.round`, `state.first`, `state.pick`, `state.shown` | `0`, `[]`, `null`, `null`, `false` | 首题撤前未选未揭晓 |

</details>

## 两处说燥

小禾点`查甲`，看到秋令收降，选`从本讲凉`。再点`查乙`，同一个燥字旁画了一块近火的湿布。她撤去乙的线索。甲仍在，却不能替乙作答。补回线索，她才选`从标讲热`。

**先问讲的是全局还是一处。** 甲、乙各写`燥`，可`撤去线索`或`补回线索`。只改本例的线索和示意，查哪一例由`查甲`、`查乙`决定。问`甲例的燥怎样读？`或`乙例的燥怎样读？`。

| 条件 | 所见线索 | 正解 | 理由 |
|---|---|---|---|
| 查甲且甲在 | `秋令收降，蒸动渐少。` | `从本讲凉` | `讲者从整体收敛说凉，借金的收降解释燥金。` |
| 查乙且乙在 | `湿布近火，布面渐干。` | `从标讲热` | `只看近火的一处。讲者把阳明失于收降时的燥热称作标燥。` |
| 所查线索已撤 | 只留燥字 | `依据不足` | `只有燥字，读不出这一例的范围。` |

小问选项按表内次序。阅读页都先显示`未作答`，没有理由。选后显示`答对了`或`再想一想`和正解理由，可改选。换查、换材料、撤补、开关、换阅读页清掉小问作答和理由。其余读位各页独立保留。重选当前项或单换试读支不清。动作取同名按钮的值，缺值取所按按钮。只接受当前可见的操作。读屏跟随现有内容，已撤的图示、标签与答案不得残留。

## 需讼取象

**六画能看清时，还要另问讲者怎样解释。** 上下卦分别读，水借坎，天借乾。`换上下卦`在两行间来回换。题头试读卦不跟着换。

| 上 | 下 | 卦名 | 讲者取象 | 正解 |
|---|---|---|---|---|
| `坎` | `乾` | `需` | `水在上，天在下，借此说湿。` | `湿` |
| `乾` | `坎` | `讼` | `天在上，水在下，借此说燥。` | `燥` |

`讲者取象`只开关表中的解释。`撤去上卦`只留原下卦三画和名字，移除上卦、全卦名、取象、换卦和送卦。`补回上卦`恢复原组合，取象开关维持原选择。六画齐全才可`送卦去推演`，抵达`卦象推演`。即使收起讲解也可送完整六画。推演页仅需、讼两卦能回查本页，带回所选卦，显示讲者取象。

问`画面给出了哪种燥湿取象？`。依次选`湿`、`燥`、`依据不足`。有六画也打开取象才按表答，理由为当前取象。少上卦时答依据不足，理由`下卦不能单独定出六画。`。六画齐但解释关闭也答依据不足，理由`卦画仍在，讲者取象已收起。`。

## 胃家实

**读图时先核对胃和肠，拆解时再追两处联系。** 提纲只写`胃家实`。两幅示意用实心和空心对比虚实，字也要可见。前图总是胃`虚`、肠`实`。后图总是胃`实`，肠初为`虚`。`换例`只在后图肠虚和肠实之间切换。`撤去肠栏`只撤后图的肠，同时收起换例。`补回肠栏`恢复此例的值和换例按钮。图是读法示意，不表示实测容量或病程。

| 小问`这两幅图支持哪种读法？` | 正解 | 理由 |
|---|---|---|
| 后图肠虚 | `虚实相替` | `胃与肠在两幅图里交换了虚实。` |
| 后图肠实 | `后图同实` | `后图的胃和肠都标实，读到了家的范围。` |
| 后图缺肠栏 | `依据不足` | `缺了后图的肠栏，不能拿讲解来补。` |

`讲者拆解`开启时，`通`、`降`、`凉`各有一张签，依次解释为`六腑传行`、`向下而行`、`收敛之凉`。每签可单独撤补，按钮依次为`撤通`、`撤降`、`撤凉`或`补通`、`补降`、`补凉`。只剩补回按钮时不显示那一签的解释。通与降都在才有第一处`通降相成`。降与凉都在才有第二处`降凉相伴`。一端撤下，相关连线和文字一起收起。图中没有通与凉的直连线。

三签齐且后图完整时，合读一行。相替时写`借虚实相替看传行。`，同实时写`讲者用通、降、凉三者有失来解释胃肠同实。`。任一签或后图肠栏缺失就移除合读。关闭讲者拆解，收起三签、撤补按钮、联系和合读，保留提纲和两图。重新打开仍按上一次的缺项显示。

## 撤去再答

**每次只用眼前的材料判断。** 从`1 / 6`、`撤前`开始。选项`支持`、`相反`、`不足`，相反须有明确反证。可改选，选后才有`撤去一份`。撤去时锁定末选，标`撤后`，移除指定材料和标签，清空选择。重新选择才可`揭晓`。揭晓前只有题号、阶段、判断句、现有材料、选项、可用动作、页签和返回。没有理由、答案、成绩、回查。练习页全程不显示时钟、试读、讲解或其他课入口。

| 题 | 判断句 | 甲 | 乙 | 撤 | 两次正解 | 理由 | 本题回查 |
|---|---|---|---|---|---|---|---|
| 1 | `这里从本性讲燥。` | `这里说到燥。` | `说的是秋令整体收降。` | `乙` | `支持 → 不足` | `只剩一个燥字，读不出所指的范围。` | `两处说燥，查甲` |
| 2 | `两例中的燥都指整体的凉。` | `近火一例只谈局部燥热。` | `另有一例讲秋令。` | `乙` | `相反 → 相反` | `局部燥热这一例仍在，足以反驳。` | `两处说燥，查乙` |
| 3 | `眼前的六画是需。` | `上卦是坎。` | `下卦是乾。` | `甲` | `支持 → 不足` | `只有下卦，不能定出六画。` | `需讼取象，需` |
| 4 | `讲者在此借讼说湿。` | `这里明确以讼比燥，与湿相对。` | `讼的上卦为乾。` | `甲` | `相反 → 不足` | `撤前有反证，撤后只知上卦。` | `需讼取象，讼` |
| 5 | `后图中胃和肠都实。` | `后图的胃栏记实。` | `后图的肠栏记实。` | `乙` | `支持 → 不足` | `胃栏不能代填肠栏。` | `胃家实，后图同实` |
| 6 | `可以确定后图的肠为实。` | `一项讲六腑传行。` | `另一项讲阳明的凉。` | `乙` | `不足 → 不足` | `这两项讲解都没有记录后图的肠。` | `胃家实，撤去后图肠栏` |

揭晓后锁定并撤下选项。显示两次正解、实选和理由，两次判断用` → `连接，例如`相反 → 不足`。`本题回查`到`阳明燥湿与通降凉辨读`的对应位置，按初始阅读带入表中选择，保留试读支。返回可继续原题。`下一题`清掉旧答案，例如`2 / 6`。仅在末题揭晓后显示两项成绩，例如`撤前 6/6 · 撤后 5/6`，可点`再练`。离开练习换页或重新开始清空本轮。

## 十二课与时序

**回查和送卦保留钟表，只有明确带时辰才对时。** 从`六经提纲`的`02:18`进入，初读`阳明`的`申`。阅读页试选`申`、`酉`、`戌`，试读消息卦分别为`否`、`观`、`剥`。来处支在这三支内才沿用，否则先读申。

- `六经提纲`查实，在胃家实页改查家。`同症异机对读`到阳明辨渴，查引出的额外材料。`三阴三阳开合枢`读阳明合。`六经时相辨析`查所列、推演和申时另例。`病机关键条件`到十九病机的湿肿满例，只借它比较“湿”的用法。
- `四时脉与方论异读`随前三个页签依次到四时脉的秋、阳明秋令方论、三路阳明的正阳阳明从果读。`按本列盲练`到该课的本列题。`六经三维辨读`查少阳的咽干，保留阳明试读行。`六经时相与方义`查阳明。`少阴寤寐辨读`、`厥阴交接与厥热辨读`、`太阴承载与四时辨读`、`少阳窍位与脉文辨读`依次先看子、丑、亥、寅。
- 前十二课可回读本课，遮名、撤时、盲题未揭晓时不能泄题。`看时相对读`到`六经时相对读`的试读列，保留固定参照和配经遮挡。抵达显示实际短标题和钟表。返回或 Escape 逐层恢复选择、焦点与滚动。关闭清除本次练习和读屏提示。
- `带到天人时序`到`时序藏象`，`带到医易同观`到`十二消息`。两者同支保留分钟，换支取当日时辰中心并结束旧对照。从本例带申、酉、戌依次为`16:00`、`18:00`、`20:00`。
