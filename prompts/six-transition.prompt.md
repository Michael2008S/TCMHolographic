# 观络 · 厥阴交接与厥热辨读

把两组有前提的描述、四个季末和几份冷温例记放进同一堂课。能否说清哪些关系来自明写的前情或时点，哪些是讲者借季节提出的解释？撤掉一项再答，防止把假设当成观察，把缺记当作一次冷。

**In short**
- 在六经课窗中选厥阴，分开读`两组条件`、`四季交接`、`厥热先后`，再试`撤去再答`。
- `4` 对季月，`3` 份虚构例记，`6` 道撤证题，`9` 门前课可回查。
- 不足就收回判断。全课只读文献与编写的例子，不采集身体记录，不作诊断、预后或用药指引。

## Appearance

Fidelity: Relational. A single scrollable jade reading dialog with a sticky title, time context, back button and four tabs. On the seasons tab show four junctions, two adjacent six-line figures read from the bottom, a removable analogy and a narrow row of counts. Other tabs replace the figures with two test pairings or a time comparison with paired cold and warm markers. A short question and navigation follow. Practice replaces all reading material. Keep the left and right order and textual equivalents when the screen narrows. Let buttons wrap and keep the keyboard focus in view.

![冬春两列与季末行数分开核对](views/six-transition__reading.ui.svg)

![Inputs, outputs and dependencies of prompts/six-transition](../.pdd/cards/six-transition.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 两组条件、四季交接、厥热先后、撤去再答 | `button#jtMode0` .. `button#jtMode3` | `click` | `state.mode` | — |
| 上行前提、下行前提、交换后项、另段对照、恢复原配 | `button#jtSource0`, `button#jtSource1`, `button#jtFlip`, `button#jtOther`, `button#jtReset` | `click` | `state.leads`, `state.flip`, `state.other` | — |
| 丑到寅、辰到巳、未到申、戌到亥 | `button#jtEnd0` .. `button#jtEnd3` | `click` | `state.end` | — |
| 取象、再纳寅或只比季末 | `button#jtImage`, `button#jtRange` | `click` | `state.image`, `state.tiger` | — |
| 左图、右图的送卦去推演 | `button#jtLab0`, `button#jtLab1` | `click` | `state.view` | — |
| 例甲、例乙、例丙 | `button#jtCase0` .. `button#jtCase2` | `click` | `state.sample` | — |
| 撤去或恢复时点、互换先后、撤去或补回中次、改为同次数或还原差别 | `button#jtWhen`, `button#jtReverse`, `button#jtDrop`, `button#jtLevel` | `click` | `state.dated`, `state.reverse`, `state.drop`, `state.level` | — |
| 依题下顺序选择 | `button#jtAnswer0` .. `button#jtAnswer3` | `click` | `state.answer` | — |
| 支持、相反、不足、撤去一份、揭晓 | `button#jtPick0` .. `button#jtPick2`, `button#jtRemove`, `button#jtReveal` | `click` | `state.pick`, `state.first`, `state.shown` | — |
| 下一题、再练、本题回查 | `button#jtNext`, `button#jtAgain`, `button#jtLocate` | `click` | `state.at`, `state.round`, `state.view` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析、病机关键条件 | `button#jtOutline`, `button#jtEvidence`, `button#jtGates`, `button#jtPhases`, `button#jtKeys` | `click` | `state.view` | — |
| 四时脉与方论异读、六经三维辨读、六经时相与方义、少阴寤寐辨读、按本列盲练 | `button#jtContext`, `button#jtSpatial`, `button#jtTiming`, `button#jtSleep`, `button#jtBlind` | `click` | `state.view` | — |
| 丑、寅、卯 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 看时相对读、带到天人时序、带到医易同观、返回 | `button#olGrid`, `button#olTime`, `button#olYi`, `button#jtBack` | `click` | `state.view`, `state.clock` | — |

Display-only: 每个值各放一个指定的 `span`，其中只写该值。标签、编号和分隔符在外。收起、未揭晓、缺项和换页时移除对应元素，不留空壳。

| 项目 | Tag#id | 值 |
|---|---|---|
| 经名、试读支、试读消息卦 | `span#jtName`, `span#jtBranch`, `span#jtGua` | `厥阴`，例中`丑`、`临` |
| 上下前提、上下后项、另段 | `span#jtLead0`, `span#jtLead1`, `span#jtTail0`, `span#jtTail1`, `span#jtAside` | 各自当前内容 |
| 左图、右图、月序、季节、取象 | `span#jtLeftGua`, `span#jtRightGua`, `span#jtMonths`, `span#jtSeason`, `span#jtIdea` | 见交接表 |
| 四个行数、加比的寅 | `span#jtCounts`, `span#jtExtra` | 两份分开显示 |
| 两个时点、两份例记、各自温次 | `span#jtTimeA`, `span#jtTimeB`, `span#jtA`, `span#jtB`, `span#jtCountA`, `span#jtCountB` | 见例记表 |
| 小问、判语、理由 | `span#jtQuestion`, `span#jtMark`, `span#jtWhy` | 不在练习中显示 |
| 练习题号、阶段、判断句、甲乙两份 | `span#jtCount`, `span#jtStep`, `span#jtTask`, `span#jtLeft`, `span#jtRight` | 见撤证表 |
| 正解、作答、理由、末题分数 | `span#jtResult`, `span#jtChoices`, `span#jtReason`, `span#jtScore` | 揭晓后显示 |
| 抵达短标题、实际钟表 | `span#jtHost`, `span#jtClock` | 每次回查、转出、返回都给。本题回查也给。练习页内不显示 |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.mode`, `state.branch`, `state.clock`, `state.view` | `0`, `丑`, `02:18`, `厥阴交接与厥热辨读` | 本例从六经提纲的丑时进入 |
| `state.leads`, `state.flip`, `state.other` | 两行都开，`false`，`false` | 原配，另段未开 |
| `state.end`, `state.image`, `state.tiger` | `0`, `true`, `false` | 冬春，取象开，只比季末 |
| `state.sample`, `state.dated`, `state.reverse`, `state.drop`, `state.level` | `0`, `true`，其余 `false` | 例甲，时点可读 |
| `state.answer` | `null` | 未作答 |
| `state.at`, `state.round`, `state.first`, `state.pick`, `state.shown` | `0`, `[]`, `null`, `null`, `false` | 首题撤前未选未揭晓 |

</details>

## 从一行前提开始

小顾把`进食`和`吐蛔`配在上行，把另一组放在下行。他按`交换后项`，再收起上行前提。下行仍有明确的错接。等他把下行前提也收起，旧判断便不能沿用。即使再打开另一段，也要回到本段找依据。

**只按可见的成对证据作答。** 初屏`两组条件`。各组按钮均按所列顺序从`0`编号，值用按钮自身编号名，缺值时取所按的按钮。前三页各有小问。初为`未作答`，无理由。选对显示`答对了`，选错显示`再想一想`，两者都给正确选项的理由，可改答。改变读法或材料就清空小问和理由，换支只换试读列，重复当前选择不重置。三页各自保留开关和例子。只接受当前可见动作。撤去的内容、旧提示或答案也要从图形和读屏播报移走。

### 两组条件

- 左边`上行前提`是`进食`，右接`吐蛔`。`下行前提`是`用过下法`，右接`下利不止`。每行点前提可收起或恢复，后项留在原位。`交换后项`只换右边两项，两行都标明在试配。只谈各自条件，不能把后项当成已经发生的记录。
- `另段对照`开关只增减`另段把受寒、再次发汗和胃中冷放在吐蛔之前。`。`恢复原配`重置两行、关闭另段。
- 问`两组条件都和提纲配得上吗？`。选项依次为`两组都合`、`见到错接`、`前提不足`。只要仍能见到一行错接，就取第二项，理由`只要有一行明确接错，就能指出错接。`。没有可见错接但缺前提取第三项，理由`前提缺失，另段不能代填。`。两组都完整且匹配取第一项，理由`两个后项各有自己的前提。`。

## 四季交接

**分清表中可以数出的行和讲者加上的比方。** 按支名选择一对。两图按表各画六爻，从下向上数，`1`为整，`0`为断。画时初爻在下，上爻在上。月份只表示这套传统月序，不按某年某日换算。选哪一对都不改变试读支、主钟或比较范围。

| 按钮 | 左图 | 右图 | 由下至上 | 月序 | 季节 |
|---|---|---|---|---|---|
| `丑到寅` | `丑 · 临` | `寅 · 泰` | `110000` 到 `111000` | `十二月 → 正月` | `冬末接春初，换岁` |
| `辰到巳` | `辰 · 夬` | `巳 · 乾` | `111110` 到 `111111` | `三月 → 四月` | `春末接夏初，同岁` |
| `未到申` | `未 · 遯` | `申 · 否` | `001111` 到 `000111` | `六月 → 七月` | `夏末接秋初，同岁` |
| `戌到亥` | `戌 · 剥` | `亥 · 坤` | `000001` 到 `000000` | `九月 → 十月` | `秋末接冬初，同岁` |

- `取象`只收放一层解释。冬春用`讲者借冬春之交谈阴尽阳生，又以手足比作交接之处。`，另外三对用`讲者借季末与下季相接，比方手足的顺接。`。不由取象填人体观察。
- 下方另数六经时相对读中每支入列的行数，固定显示`丑 3 · 辰 1 · 未 1 · 戌 1`。按`再纳寅`才另列`寅 3`，按钮改为`只比季末`，再按撤下。丑为太阴、少阴、厥阴，寅为少阴、厥阴、少阳。两幅卦图的支不会自动加入比较。
- 问`在参与比较的列里，谁的行数最多？`。选项顺序是`丑单独最多`、`丑寅并列`。只比季末选第一项，理由`只比四个季末，丑有三行，其余各一行。`。纳寅选第二项，理由`添入寅，丑和寅各有三行，入列的经名不同。`。

## 厥热先后

**同一刻的两处，不能直接读成同一处的两次。** 先看`例甲`。改选别例时恢复该例的初始材料和时点。例乙、丙借手足的逆冷和相对温暖读厥与热，温不等于发热。只看记录次数，不推体温、轻重或结局。

| 例 | 两个时点 | 两份材料 | 操作 |
|---|---|---|---|
| `例甲` | 两边都是`同刻` | `上部觉热` 与 `手足觉冷` | 只能收放时点 |
| `例乙` | `初记` 与 `再记` | `手足逆冷` 与 `手足温暖` | `互换先后`只换内容，时点不动 |
| `例丙` | `前段` 与 `后段` | `冷 冷 温` 与 `冷 温 温` | `互换先后`整段对换，每段内顺序不动 |

- 在每个例中按`撤去时点`就移除两个时间词、先后箭头与换序等编辑按钮，材料只作为未定序的两份保留。此时不能根据摆放顺序作答。按`恢复时点`回到先前的次序和开关。
- 例丙每段只在记全时显示`温 1 次`或`温 2 次`。按`撤去中次`只把后一段的中间改成`缺记`，显示`冷 缺记 温`，移走该段温次和互换、改同次数按钮。`补回中次`恢复。按`改为同次数`把后段改成与当前前段一样，互换不再显示。`还原差别`退回原先的两段。保持同次数时也可撤去中次。
- 例甲乙问`这两条能支持哪种时间关系？`。依次选`同刻并见`、`先冷后温`、`先温后冷`、`时点不足`。时点完整时，甲选第一项，理由`两处共用一个时点，只能说同刻并见。`。乙初始选第二项，理由`初记冷，再记温，只说明这两次的先后。`。对换后选第三项，理由`初记温，再记冷，只说明这两次的先后。`。
- 例丙问`按两段各三次比较，温的次数怎样变？`。依次选`温次增加`、`温次减少`、`温次相同`、`依据不足`。时点和次数齐全时按两段温次数比较，前三项理由依次为`两段记全，温由一次增到两次。`、`两段记全，温由两次减到一次。`、`两段记全，温的次数相同。`。有时点但缺中次选第四项，理由`少了一次记录，不能把缺记算作冷或温。`。
- 无论哪个例子，撤时点优先，正确的是各自第四项，理由`时点已撤，摆放顺序不能当作先后。`。

## 撤去再答

**先只看甲乙两份，撤掉一份后按剩下的材料重新判断。** 开始于`1 / 6`、`撤前`。每次从`支持`、`相反`、`不足`中选择，可以改选。相反要有明确反证。选过才出现`撤去一份`。按下锁定撤前末选，标为`撤后`，移除指定一份及其标签，不复选，未再次选择前无`揭晓`。两次作答中均无正解、反馈、计分、回查、试读、主钟、其他课入口。只有题号、阶段、问题、仍在的材料、三个选项、可用动作和本课页签与返回。

| 题 | 判断句 | 甲 | 乙 | 撤 | 两次正解 | 理由 | 本题回查 |
|---|---|---|---|---|---|---|---|
| 1 | `按提纲，眼前是进食接吐蛔。` | `前提是进食。` | `后项为吐蛔。` | 甲 | `支持 → 不足` | `撤去进食，只剩后项。` | 两组条件原配 |
| 2 | `材料把下利不止接在进食之后。` | `用过下法后，才接下利不止。` | `另一行谈进食和吐蛔。` | 乙 | `相反 → 相反` | `不同的前提仍写在留下的那一行。` | 两组条件原配 |
| 3 | `在列出的范围内，丑独居首位。` | `丑三行，其余三个季末各一行。` | `另列寅，也有三行。` | 乙 | `相反 → 支持` | `撤去寅，比较范围只剩四个季末。` | 四季交接，纳寅 |
| 4 | `两处冷热同刻并见。` | `两条共用同一时点。` | `一处觉热，另一处觉冷。` | 甲 | `支持 → 不足` | `缺了共同的时点，无法定为同刻。` | 例甲 |
| 5 | `两次的体温相差一度。` | `初记手足逆冷。` | `再记手足温暖。` | 甲 | `不足 → 不足` | `手足冷温没有给出测温读数。` | 例乙 |
| 6 | `后段记温的次数更多。` | `前段三次，冷冷温。` | `后段三次，冷温温。` | 甲 | `支持 → 不足` | `缺少前段，后段次数失去比较对象。` | 例丙 |

揭晓即锁定，不再给选项。分别列正解、实选、理由。两次实选用同样的箭头格式，如`相反 → 不足`。`下一题`从下一题撤前开始，第二题标`2 / 6`，清掉旧答案。末题才显示两次各自答对的总数，如`撤前 5/6 · 撤后 6/6`，用`再练`替代下一题，重置整轮。离开练习也清空本轮。`本题回查`仅揭晓后可用，打开表内读法，显示抵达短标题`厥阴交接与厥热辨读`与当前主钟，返回继续原题。

## 九课、时相与医易

**只有明确带时辰才对时。** 初始示例从`六经提纲`进来，主钟`02:18`。前三页固定读`厥阴`，可试读`丑`、`寅`、`卯`，依次为`临`、`泰`、`大壮`。来处在三支内保留，否则先看丑。先前的阅读行和时钟保留到返回，不以示例代替实际时刻。

- `六经提纲`定位进食之后。`同症异机对读`到三段饮食的厥阴食后。`三阴三阳开合枢`到厥阴交给太阳。`六经时相辨析`看季末范围。`病机关键条件`到全程。`四时脉与方论异读`到厥阴寒温。`六经三维辨读`看三栏记录。`六经时相与方义`到厥阴行。`少阴寤寐辨读`固定少阴，丑寅保留，卯改读子。`按本列盲练`到`四时脉与方论异读`的当前列练习。九课可逐一转回。遮名、撤去时段、未揭晓的盲题不借入口泄题。
- 两幅季月卦图各能`送卦去推演`，均到`卦象推演`，只传对应六画，不带试读时辰。`看时相对读`到`六经时相对读`的试读列，不丢固定参照和配经遮挡。以上动作均不调主钟。
- `带到天人时序`到`时序藏象`，`带到医易同观`到`十二消息`，仅这两个动作对齐试读支。同支保留分钟，换支取同日时辰中心并结束旧对照。本例丑时仍`02:18`，寅时`04:00`，卯时`06:00`。
- 每次回查和转出都显示抵达短标题及实际钟表。`返回`或 Escape 逐层恢复来处、作答、滚动位置和焦点。关闭时销毁本次内容与读屏提示。
