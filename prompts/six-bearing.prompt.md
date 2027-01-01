# 观络 · 太阴承载与四时辨读

吃不下和不想吃，能支持同样的解释吗？把五条材料放在坤卦旁边，自己换词、撤证。再把同一个假设日期放进三种分时法，看看结论在哪一步改变。

**In short**
- 从六经课窗进入太阴，选`坤的两义`、`四时分配`、`时段与条件`或`撤去再答`。
- `5` 条可撤材料，`3` 种分时法，`6` 道两次作答题，`10` 门前课可回查。
- 分开标出提纲、讲者取象、推演和编写的对照。缺了依据就停下。只读材料，不采集身体记录，不推断病情或给出作息、饮食与用药建议。

## Appearance

Fidelity: Relational. One scrollable jade lesson dialog. Keep the title, trial branch and back action together above four tabs. The opening board pairs the six broken lines of Kun with two removable interpretations, followed by five numbered items. The other readings replace the board with seasonal strips or a set of paired hours and conditions. Each reading offers a question, lookups and explicit clock transfers. Practice has its own question and actions only. Keep the labels readable when the columns wrap. Support visible keyboard focus and text equivalents.

![坤的两义和逐项撤证](views/six-bearing__reading.ui.svg)

![Inputs, outputs and dependencies of prompts/six-bearing](../.pdd/cards/six-bearing.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 坤的两义、四时分配、时段与条件、撤去再答 | `button#tyMode0` .. `button#tyMode3` | `click` | `state.mode` | — |
| 五行的撤下或补回、后三行的换词或还原 | `button#tyItem0` .. `button#tyItem4`, `button#tySwap2` .. `button#tySwap4` | `click` | `state.items`, `state.swaps` | — |
| 讲者取象、还原五项、送卦去推演 | `button#tyImage`, `button#tyReset`, `button#tyLab` | `click` | `state.image`, `state.items`, `state.swaps`, `state.view` | — |
| 季末整月、各十八日、长夏 | `button#tyRule0` .. `button#tyRule2` | `click` | `state.rule` | — |
| 辰、未、戌、丑，倒数第十九日、倒数第十八日，核对脾土配时 | `button#tyMonth0` .. `button#tyMonth3`, `button#tyDay0`, `button#tyDay1`, `button#tyScale` | `click` | `state.month`, `state.day`, `state.view` | — |
| 查甲、查乙、查丙，撤去或补回三张卡，脉法旁证 | `button#tyAsk0` .. `button#tyAsk2`, `button#tyCard0` .. `button#tyCard2`, `button#tyPulse` | `click` | `state.ask`, `state.cards`, `state.pulse` | — |
| 小问按各页顺序作答 | `button#tyAnswer0` .. `button#tyAnswer3` | `click` | `state.answer` | — |
| 支持、相反、不足、撤去一份、揭晓 | `button#tyPick0` .. `button#tyPick2`, `button#tyRemove`, `button#tyReveal` | `click` | `state.pick`, `state.first`, `state.shown` | — |
| 下一题、再练、本题回查 | `button#tyNext`, `button#tyAgain`, `button#tyLocate` | `click` | `state.at`, `state.round`, `state.view` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析、病机关键条件 | `button#tyOutline`, `button#tyEvidence`, `button#tyGates`, `button#tyPhases`, `button#tyKeys` | `click` | `state.view` | — |
| 四时脉与方论异读、六经三维辨读、六经时相与方义、少阴寤寐辨读、厥阴交接与厥热辨读、按本列盲练 | `button#tyContext`, `button#tySpatial`, `button#tyTiming`, `button#tySleep`, `button#tyTransition`, `button#tyBlind` | `click` | `state.view` | — |
| 亥、子、丑 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 看时相对读、带到天人时序、带到医易同观、返回 | `button#olGrid`, `button#olTime`, `button#olYi`, `button#tyBack` | `click` | `state.view`, `state.clock` | — |

Display-only: 每个编号的 `span` 中只写值，标签、序号与分隔符放在外面。收起或尚未出现、换页不再需要的值连元素一起移除。

| 项目 | Tag#id | 值 |
|---|---|---|
| 经名、试读支、试读消息卦 | `span#tyName`, `span#tyBranch`, `span#tyGua` | `太阴`，示例为`丑`、`临` |
| 坤图名、五项、两路说明 | `span#tyFigure`, `span#tyWord0` .. `span#tyWord4`, `span#tyCarry`, `span#tyGrow` | 见两义表 |
| 季月、试点、当前取法、四季合计 | `span#tyPeriod`, `span#tyPoint`, `span#tyRange`, `span#tyTotal` | 见分配表 |
| 三张卡、试读配对、旁证 | `span#tyA`, `span#tyB`, `span#tyC`, `span#tyPair`, `span#tyNote` | 见时段表 |
| 小问、判语、理由 | `span#tyQuestion`, `span#tyMark`, `span#tyWhy` | 练习时不显示 |
| 练习题号、阶段、判断句、甲乙材料 | `span#tyCount`, `span#tyStep`, `span#tyTask`, `span#tyLeft`, `span#tyRight` | 见撤证表 |
| 正解、实选、理由、末题分数 | `span#tyResult`, `span#tyChoices`, `span#tyReason`, `span#tyScore` | 揭晓后显示 |
| 抵达短标题、实际钟表 | `span#tyHost`, `span#tyClock` | 每次转出、回查和返回可见。练习本页不给 |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.mode`, `state.branch`, `state.clock`, `state.view` | `0`, `丑`, `02:18`, `太阴承载与四时辨读` | 示例从六经提纲的丑时进入 |
| `state.items`, `state.swaps`, `state.image` | 五项都开，换词都关，`true` | 坤图与两路解释 |
| `state.rule`, `state.month`, `state.day` | `0`, `0`, `0` | 春末整月，倒数第十九日 |
| `state.ask`, `state.cards`, `state.pulse` | `0`，三张都开，`false` | 查甲，无旁证 |
| `state.answer` | `null` | 未作答 |
| `state.at`, `state.round`, `state.first`, `state.pick`, `state.shown` | `0`, `[]`, `null`, `null`, `false` | 首题撤前未选未揭晓 |

</details>

## 两路解释要靠哪些词

小林先看`坤的两义`。她把`吃不下`换成`不想吃`，承载一路少了一项。再撤下呕吐和自利那两项，哪一路仍有材料？她答`仅资生`。最后收起`讲者取象`，两路的归类都不再可读。

**提纲只给材料，分成两路是讲者借坤所作的解释。** 各组按钮依所列顺序从`0`编号。动作取按钮同名的值，缺值取所按的按钮。只接受当前可见动作。前三页初为`未作答`，不显示理由。作答后判`答对了`或`再想一想`，两者都给正解理由，可改选。更换页面、材料、查问对象或取法就清空小问答案及理由。前三页各自保留其余选择。重复选择当前项或只换试读支不清空作答。撤下的内容也从图形、标签、读屏提示中移除。

| 位置 | 提纲改写 | 讲者的分组 | 换词对照 |
|---|---|---|---|
| 一 | `腹满` | 资生 | 无 |
| 二 | `呕吐` | 承载 | 无 |
| 三 | `吃不下` | 承载 | `不想吃`，只说意愿 |
| 四 | `自利加重` | 承载 | `明写另有诱因的下利`，不能沿用自行发生 |
| 五 | `腹痛时作` | 资生 | `一直腹痛`，不再是间歇出现 |

- 每项`撤下`后只留序号及`补回`。后三项各自可`换词`和`还原`。替换词标作编写的对照，不计入原项，补回保留换词状态。`还原五项`恢复五个原项并打开取象。
- `坤`图自下而上六道断爻，独立于试读卦。按`讲者取象`收放两路说明和连线，保留卦图及材料。显示时把仍在的原项连到对应一路，初为`承载 · 藏纳 3 项`、`资生 · 运化 2 项`，撤空一路仍写`0 项`。只数读到的词，不表示病情轻重。`送卦去推演`到`卦象推演`，只传坤卦六画。
- 问`按眼前的取象，哪一路还有原项可对照？`。选项依次为`两路都有`、`仅承载`、`仅资生`、`依据不足`。分别按两路均有、仅承载有、仅资生有、取象收起或两路都空来判。理由依次为`两路各有材料能接上。`、`只有藏纳一路还接得上。`、`只有运化一路还接得上。`、`眼前没有能接上解释的原项。`。

## 四时分配

**把同一个试点留在原地，只换划界方法。** 四个季月依次是`辰 · 春末三月`、`未 · 夏末六月`、`戌 · 秋末九月`、`丑 · 冬末十二月`。在选中的季月放一个假设试点，末日算倒数第一日，可选`倒数第十九日`或`倒数第十八日`。只用传统月序，不换算公历。

| 取法 | 当前范围 | 画法 | 试点判断 |
|---|---|---|---|
| `季末整月` | `四季各取末月` | 四个末月全部点亮 | 两个点都在内 |
| `各十八日` | `各季末十八日` | 四段只亮末十八日，另列`4 × 18 = 72 日` | 第十九日在外，第十八日在内 |
| `长夏` | `春 · 夏 · 长夏 · 秋 · 冬` | 五时另列长夏一格，保留待查试点文字，不往格内安放 | 缺日期 |

- 三种取法不能累加。只有第二种显示合计。`核对脾土配时`到`脾土配时`，带着当前取法和季月去核对，不改钟表。
- 问`按这种取法，试点落在所取时段内吗？`。依次选`在内`、`在外`、`资料不足`。整月理由`两个试点都在季末那个月。`。各十八日的在外理由`倒数第十九日比范围早一天。`，在内理由`倒数第十八日正是起点。`。长夏理由`五时并列，没有给出长夏的起止日。`。

## 时段与条件

**区分所列时段、相对推演和没有钟点的情形。** 三张卡可分别撤去或补回，`查甲`、`查乙`、`查丙`在缺卡时仍可选。保留空位，不保留被撤的内容。

| 卡 | 材料 | 条件 |
|---|---|---|
| 甲 | `亥 · 子 · 丑` | 欲解时所列 |
| 乙 | `巳 · 午 · 未` | 讲者谈欲剧时的推演。将甲各支沿十二支移六位，甲乙都在才显示结果和当前配对。撤甲时若乙仍开，只留规则，不能用试读栏代填 |
| 丙 | `剧烈活动或烦劳` | 讲者另举的活动条件，不据此推回时辰 |

- 当前配对随试读列取`亥 → 巳`、`子 → 午`、`丑 → 未`。`脉法旁证`只收放`另段用五月和十一月对读趋表与趋里。`，不能补任何缺卡。不给个人作预报。
- 问`甲卡的材料从哪里来？`，查乙或丙只换卡名。依次选`时段所列`、`相对推演`、`活动举例`、`依据不足`。所查卡的材料仍显示时，甲乙丙分别取前三项，理由为`甲列的是欲解时的三支。`、`从所列各支走半圈才得到乙。`、`这是一种情形，未写发生时刻。`。所查材料不可见时取末项，理由`缺了所查材料，别的卡和旁证不能代填。`。

## 撤去再答

**只按留下的材料重新作答。** 从`1 / 6`和`撤前`开始，每次依次可选`支持`、`相反`、`不足`，允许改选，相反须有明示反证。选择后才给`撤去一份`。按下锁定撤前末选，标`撤后`，移除指定材料及标签，重置选项。再选才有`揭晓`。揭晓前只有问题、题号、阶段、现有材料、三个选项、可用动作和页签与返回。无反馈、答案、成绩、回查或试读。全程不显示其他课入口或钟表。

| 题 | 判断句 | 甲 | 乙 | 撤 | 两次正解 | 理由 | 本题回查 |
|---|---|---|---|---|---|---|---|
| 1 | `这项在讲者的承载一组。` | `这一项写吃不下。` | `讲者把吃不下归入承载。` | 乙 | `支持 → 不足` | `留下的是材料，分组的解释已撤。` | 坤的两义原项 |
| 2 | `这次下利明写为自行发生。` | `明确否认自行发生，另记诱因。` | `旁边还记了腹满。` | 乙 | `相反 → 相反` | `否认自行发生的材料仍在。` | 第四项换词 |
| 3 | `试点在所取范围内。` | `试点在季末月倒数第十九日。` | `只取各季末十八日。` | 乙 | `相反 → 不足` | `没有划界方法，不能只凭试点判定。` | 各十八日，第十九日 |
| 4 | `能算出全年合计七十二日。` | `一年取四段。` | `每段十八日，各段不重叠。` | 甲 | `支持 → 不足` | `还知道每段多长，缺少段数。` | 各十八日，第十八日 |
| 5 | `乙卡记录了当天实际发生的时刻。` | `乙由甲移六位推得，没有实测。` | `甲列出三个时辰。` | 乙 | `相反 → 相反` | `推演的说明仍在，不能改作实测。` | 查乙 |
| 6 | `活动发生在午时。` | `记有一次剧烈活动。` | `旁边另列五月和十一月。` | 乙 | `不足 → 不足` | `两份都没交代活动的钟点。` | 查丙，开旁证 |

揭晓即锁定，不再给选项。列出正解、实选和理由。两次实选同样用箭头相连，如`相反 → 不足`。`下一题`换新题，如`2 / 6`，清掉旧答案。末题才给两次各自答对的总数，如`撤前 5/6 · 撤后 6/6`，用`再练`重置整轮。离开练习也清空本轮。仅揭晓后可`本题回查`，按表打开对应读法，抵达标题为`太阴承载与四时辨读`，返回继续原题。

## 十课与时序联动

**只有明确带时辰才对时。** 初始示例从`六经提纲`进入，主钟`02:18`。前三页固定读`太阴`。试读`亥`、`子`、`丑`依次为`坤`、`复`、`临`。来处在三支内保留，否则先看亥。

- `六经提纲`定位吃不下。`同症异机对读`查太阴能否吃下。`三阴三阳开合枢`读两个开。`六经时相辨析`到太阴推演。`病机关键条件`看同段一组，可续读十九病机选例。
- `四时脉与方论异读`到太阴方论，保留四时脉、三路阳明。`六经三维辨读`看三栏记录。`六经时相与方义`到太阴行。`少阴寤寐辨读`固定少阴，子丑保留，亥改读子。`厥阴交接与厥热辨读`固定厥阴丑。`按本列盲练`去`四时脉与方论异读`的本列练习。十课均有回读入口。遮名、撤时、盲练未揭晓时不泄题。
- `看时相对读`到`六经时相对读`的试读列，保留固定参照和配经遮挡。以上操作均不调钟表。`带到天人时序`到`时序藏象`，`带到医易同观`到`十二消息`。仅这两个动作对齐试读支。同支保留分钟，换支取同日时辰中心并结束旧对照。本例丑时仍`02:18`，亥时`22:00`，子时`00:00`。
- 回查和转出显示实际抵达短标题及钟表。课窗内`返回`或 Escape 逐层恢复来处、作答、滚动位置和焦点。关闭时销毁本次内容和读屏提示。
