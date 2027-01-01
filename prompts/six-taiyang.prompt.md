# 观络 · 太阳寒水与气化辨读

去掉云雨的比方，膀胱、小肠和肺各自还说了什么？先分开读职能与讲者的补充，再看三画和升降图。别把图上撤去的一环读成身体发生的变化。

**In short**
- 在六经课窗打开太阳，切换`两腑与肺`、`三画取象`、`云雨升降`和`撤去再答`。
- `2` 个腑与另段的肺，`3` 画与`6` 画，`2` 处比方。做`6` 道题，可查`13` 门前课。
- 依据不足就收起对应的文字、图形、联系和读屏提示。只读传统文献，不输入个人资料，不作诊断、预测或用药建议。

## Appearance

Fidelity: Relational. One scrollable dark jade lesson. Keep a compact gold heading, trial hour, clock, return and four tabs. Put the selected organ above a paired reading, followed by a short question, class links and trial controls. Other tabs replace the reading with a line diagram or a cloud and rain diagram. Use labels and outlines for selection. Practice replaces everything below the tabs. Wrap on phones. Preserve keyboard focus when the content changes.

![两腑与肺，分栏读依据](views/six-taiyang__reading.ui.svg)

![Inputs, outputs and dependencies of prompts/six-taiyang](../.pdd/cards/six-taiyang.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 两腑与肺、三画取象、云雨升降、撤去再答 | `button#hsMode0` .. `button#hsMode3` | `click` | `state.mode` | — |
| 膀胱、小肠、肺 | `button#hsOrgan0` .. `button#hsOrgan2` | `click` | `state.organ` | — |
| 撤职能或补职能、收起或展开补读、查水液运行 | `button#hsText`, `button#hsGloss`, `button#hsWater` | `click` | `state.text`, `state.gloss`, `state.view` | — |
| 撤去或补回中爻、换中爻、讲者取象 | `button#hsMiddle`, `button#hsChange`, `button#hsExplain` | `click` | `state.middle`, `state.earth`, `state.explain` | — |
| 重叠为六画或还原三画、送卦去推演 | `button#hsStack`, `button#hsLab` | `click` | `state.stack`, `state.view` | — |
| 撤补水、阳、寒，开关经腑类比 | `button#hsPart0` .. `button#hsPart2`, `button#hsBridge` | `click` | `state.parts`, `state.bridge` | — |
| 查汗、查渴 | `button#hsAsk0`, `button#hsAsk1` | `click` | `state.ask` | — |
| 三页小问，按文中各自次序 | `button#hsAnswer0` .. `button#hsAnswer2` | `click` | `state.answer` | — |
| 支持、相反、不足、撤去一份、揭晓 | `button#hsPick0` .. `button#hsPick2`, `button#hsRemove`, `button#hsReveal` | `click` | `state.pick`, `state.first`, `state.shown` | — |
| 下一题、再练、本题回查 | `button#hsNext`, `button#hsAgain`, `button#hsLocate` | `click` | `state.at`, `state.round`, `state.view` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析、病机关键条件 | `button#hsOutline`, `button#hsEvidence`, `button#hsGates`, `button#hsPhases`, `button#hsKeys` | `click` | `state.view` | — |
| 四时脉与方论异读、六经三维辨读、六经时相与方义、按本列盲练 | `button#hsContext`, `button#hsSpatial`, `button#hsTiming`, `button#hsBlind` | `click` | `state.view` | — |
| 少阴寤寐辨读、厥阴交接与厥热辨读、太阴承载与四时辨读、少阳窍位与脉文辨读、阳明燥湿与通降凉辨读 | `button#hsSleep`, `button#hsTransition`, `button#hsBearing`, `button#hsShaoyang`, `button#hsYangming` | `click` | `state.view` | — |
| 巳、午、未 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 看时相对读、带到天人时序、带到医易同观、返回 | `button#olGrid`, `button#olTime`, `button#olYi`, `button#hsBack` | `click` | `state.view`, `state.clock` | — |

Display-only: 各`span`只写对应值，标签另排。序号从`0`起。未出现、已撤或不适用的内容移除整项。

| 项目 | Tag#id | 值 |
|---|---|---|
| 经名、试读支、试读消息卦 | `span#hsName`, `span#hsBranch`, `span#hsGua` | `太阳`，初为`巳`、`乾` |
| 所选名称、关系、职能、补读 | `span#hsTopic`, `span#hsPair`, `span#hsFact`, `span#hsExtra` | 见两腑与肺 |
| 中爻、三画名、所象、解释、重叠结果 | `span#hsLine`, `span#hsSign`, `span#hsImage`, `span#hsIdea`, `span#hsStacked` | 见三画取象 |
| 三项条件、升降两段及相应比方、合读 | `span#hsSource0` .. `span#hsSource2`, `span#hsWay0`, `span#hsWay1`, `span#hsLink0`, `span#hsLink1`, `span#hsWhole` | 见云雨升降 |
| 小问、判语、理由 | `span#hsQuestion`, `span#hsMark`, `span#hsWhy` | 阅读页显示 |
| 练习题号、阶段、判断句、甲乙 | `span#hsCount`, `span#hsStep`, `span#hsTask`, `span#hsLeft`, `span#hsRight` | 见六题 |
| 正解、实选、理由、末题分数 | `span#hsResult`, `span#hsChoices`, `span#hsReason`, `span#hsScore` | 揭晓后才显示 |
| 抵达短标题、当前钟表 | `span#hsHost`, `span#hsClock` | 回查或转出时显示，练习本页不显示 |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.mode`, `state.branch`, `state.clock`, `state.view` | `0`, `巳`, `02:18`, `太阳寒水与气化辨读` | 从丑时的提纲打开，主钟未动 |
| `state.organ`, `state.text`, `state.gloss` | `0`, `true`, `true` | 膀胱，两栏皆可读 |
| `state.middle`, `state.earth`, `state.explain`, `state.stack` | `true`, `false`, `true`, `false` | 三画坎，显示取象 |
| `state.parts`, `state.bridge`, `state.ask` | `[true,true,true]`, `true`, `0` | 三项齐，两处比方在，查汗 |
| `state.answer` | `null` | 未作答 |
| `state.at`, `state.round`, `state.first`, `state.pick`, `state.shown` | `0`, `[]`, `null`, `null`, `false` | 第一题撤前，尚未选择 |

</details>

## 两腑与肺

小禾先查`膀胱`，收起补读，仍能指出排出和气化的关系。换`小肠`，她找不到拆字谈供养的依据，便选`依据不足`。展开补读，再选`讲者补读`。读到`肺`，她看见这是另段参读，两腑的名单没变。

**职能和补读可以各自撤回。** 三项按表切换，共用两栏的开关。`撤职能`只撤职能这条与`查水液运行`，`补职能`恢复。`收起补读`只撤讲者的说明，`展开补读`恢复。所选名称、关系与小问一直在。

| 名称 | 关系 | 职能 | 补读 | 小问 | 两栏都在时的理由 |
|---|---|---|---|---|---|
| `膀胱` | `足太阳之腑` | `藏津液，说到排出还要看气化。` | `讲者由水府想到贯穿太阳篇的水。` | `排出与气化相连，凭哪一栏？` | `职能栏已把气化与排出连在一起。` |
| `小肠` | `手太阳之腑` | `受盛、化物，谈承接与变化。` | `旧注合读受盛。讲者单拈盛字，借精谷谈供养。` | `拆读盛字来谈供养，凭哪一栏？` | `拆字说供养是讲者的一种读法。` |
| `肺` | `另段参读` | `另段谈肺朝百脉，也称肺为水之上源。` | `讲者由肺居高联想到太阳，两腑的名单照旧。` | `从肺居高联系到太阳，凭哪一栏？` | `这里借高位来参读，肺没有列入两腑。` |

答案依次为`职能叙述`、`讲者补读`、`依据不足`。膀胱只查职能，小肠和肺只查补读。所需栏在时选该栏并按表给理由，缺它时选`依据不足`，理由为`要找的那一栏已经撤去，另一栏不能代答。`。`查水液运行`分别抵达`膀胱 · 下行与贮排`、`小肠 · 转输与布散`或`肺 · 宣发向外`。

阅读页先是`未作答`，不显示理由。选后标`答对了`或`再想一想`，都显示正解理由。可改选。换页、改查、改画、撤补、开关都清空小问和理由，其他阅读状态分别保留。重选当前项、单换试读支不清。动作取按钮同名值，缺值取目标。只接受眼前可用的动作，文字、图形和读屏一起更新。

## 三画取象

**先认中爻，明确重叠才得到六画。** 上下两画都是断开的阴爻。`换中爻`在下表两行往返。`讲者取象`只收放解释。问`中间这一爻怎样读？`，选项依次为`阳爻`、`阴爻`、`依据不足`。中间一条连为阳，断为阴，与是否显示解释无关。

| 中爻 | 三画名 | 所象 | 解释 | 重叠时才显示 | 作答理由 |
|---|---|---|---|---|---|
| `阳` | `坎` | `水` | `讲者借中间一阳，比作水得以上升的条件。` | `上下皆坎` | `中间连成一线，是阳爻。` |
| `阴` | `坤` | `地` | `这是改画对照。三画全阴，不能沿用中阳的解释。` | `上下皆坤` | `中间分为两截，是阴爻。` |

`重叠为六画`把同样的三画上下排两遍，两个中爻一起改。只有六画齐时才有`送卦去推演`，到`卦象推演`的坎或坤。`还原三画`收起重叠结果和送卦。改画与重叠是课堂对照，不改试读卦，也不改六子六经中太阳配震的排行。

`撤去中爻`退出重叠，只留原三画中的上、下两画与中间空位，不显示中爻、三画名、所象、解释、换爻、取象、重叠或送卦。正解`依据不足`，理由`只剩上下两画，不能代填中爻。`。`补回中爻`按原中爻与取象开关回到三画。由推演的坎或坤回查本课时，打开对应的六画。

## 云雨升降

**先问哪半幅图还在，再问讲者怎样借它说经、腑。** 画的是讲者解释太阳寒水的比方。`水`、`阳`、`寒`依次可`撤水`、`撤阳`、`撤寒`，或`补水`、`补阳`、`补寒`。水是两侧共同的条件。两段齐时才显示`上蒸与下降相接，合看一轮。`。

| 选问 | 所需 | 图上这段 | 经腑类比 | 小问 | 理由 |
|---|---|---|---|---|---|
| `查汗` | `水与阳` | `水气上蒸为云。` | `经证举汗，借上升的一侧作比。` | `这里拿汗出比哪一侧？` | `汗出和上蒸相对照，这里读的是比方。` |
| `查渴` | `水与寒` | `遇寒凝结成雨。` | `腑证举渴，借雨未降、地面干作比。` | `这里拿口渴比哪一侧？` | `此处借雨未降说渴，没有记录饮量。` |

缺一项就收掉有关的箭头、图示、文字和比方。另一段仍按自己的条件画。关`经腑类比`只收比方，开回后按现有条件补。点`查汗`或`查渴`不改变图。小问选项依次为`借升来比`、`借降来比`、`依据不足`。所查比方在时按升、降作答，否则选`依据不足`，理由`眼前没有这组对照，不能借另一侧补上。`。不要按图诊断，不能用云雨替代人体记录。

## 撤去再答

**有明确反证才能选相反。** 初见`1 / 6`和`撤前`。可反复选`支持`、`相反`、`不足`。选过才有`撤去一份`。撤时锁定末选，移走指定材料连同标签，改`撤后`，清空选择。重新选择才能`揭晓`。练习全程无时钟、试读信息、跨课或讲解。揭晓前不显示实选对照、理由、正解、分数或回查。

| 题 | 判断句 | 甲 | 乙 | 撤 | 两次正解 | 理由 | 本题回查 |
|---|---|---|---|---|---|---|---|
| `1` | `这里把排出与气化相连。` | `这一段写膀胱藏津。` | `谈排出时还特别提到气化。` | `乙` | `支持 → 不足` | `只凭贮藏一句，不能补写排出的条件。` | `两腑与肺，膀胱` |
| `2` | `这里把肺也列为太阳的腑。` | `两腑只列膀胱与小肠。` | `另一段写肺朝百脉。` | `乙` | `相反 → 相反` | `两腑的名单还在，已经排除了肺。` | `两腑与肺，肺` |
| `3` | `这组三画的中爻是阳爻。` | `上、下两画各分两截。` | `中间连成一线。` | `乙` | `支持 → 不足` | `上下两画没有交代中间的线。` | `三画取象，撤去中爻` |
| `4` | `改过的三画仍是坎。` | `改画三爻皆阴，标作坤。` | `这里比较的是三画。` | `甲` | `相反 → 不足` | `撤前明写坤，撤后只知画数。` | `三画取象，换为坤` |
| `5` | `讲者把汗出放在升的一侧。` | `经证的汗出用上蒸来比。` | `图的另一侧写遇寒。` | `乙` | `支持 → 支持` | `汗出的比方还在，判断可以保留。` | `云雨升降，查汗` |
| `6` | `这些材料写明了喝水的量。` | `举例写口渴。` | `讲者还打了云雨的比方。` | `乙` | `不足 → 不足` | `渴感和比方都没有给出饮量。` | `云雨升降，查渴` |

揭晓后锁定并撤下选项，显示两次正解、实选和理由，以` → `相连，例如`相反 → 不足`。`本题回查`回`太阳寒水与气化辨读`对应位置，按初始阅读套用表中选择，保留试读支。返回可继续原题。`下一题`清掉旧答案，例如`2 / 6`。仅末题揭晓后出现`再练`和分项成绩，例如`撤前 6/6 · 撤后 5/6`。再练或离开练习换页清空本轮。

## 十三课与时序

**试读和回查保留主钟，明确带时辰才对时。** 从`六经提纲`的`02:18`进入，初读`太阳`的`巳`。试读`巳`、`午`、`未`，题头消息卦依次为`乾`、`姤`、`遯`。来处在这三支内则保留，否则先读巳。

- `六经提纲`随三页查脏腑、六子、六气。`同症异机对读`查太阳辨渴的兼见。`三阴三阳开合枢`看太阳开。`六经时相辨析`查所列与推演。`病机关键条件`到十九病机的寒收引，比较寒字的用法。
- `四时脉与方论异读`随三页查三路阳明中的太阳阳明、夏脉、太阳借时方论。`按本列盲练`按试读列出题。`六经三维辨读`看太阳头项，小肠参手经，其余参足经。`六经时相与方义`看太阳。
- `少阴寤寐辨读`、`厥阴交接与厥热辨读`、`太阴承载与四时辨读`、`少阳窍位与脉文辨读`、`阳明燥湿与通降凉辨读`分别从子、丑、亥、寅、申读起。各课可回到本课。盲题未揭晓、遮名或已撤日时不得借回查泄题。
- `看时相对读`回到`六经时相对读`的试读列，保留参照列和配经遮挡。`带到天人时序`抵达`时序藏象`，`带到医易同观`抵达`十二消息`，同支留分钟，换支取当日中心并结束旧对照。由本例带巳、午、未分别到`10:00`、`12:00`、`14:00`。
- 送卦和查水液都保留钟表。抵达显示实际短标题和钟表。课内按返回或 Escape 逐层恢复焦点、滚动和原来选择。关闭就清除本轮与提示。
