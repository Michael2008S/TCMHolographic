# 观络 · 少阳窍位与脉文辨读

一双眼为什么有时只占一栏，有时却数成两处？选定同一部位，换表再数。再把两段少阳脉文并排读，看看哪一格不能借用别段来补。

**In short**
- 从六经课窗打开少阳，选`三表辨窍`、`单双取象`、`两段脉文`或`撤去再答`。
- `3` 张表、`6` 组单双、`2` 对脉文、`6` 道两次作答题、`11` 门前课。
- 分清材料、计数和讲者取象。缺项不跨表补，少前情不跨段补。本课只读传统文献，不采集个人记录，不作诊断、预测或治疗指导。

## Appearance

Fidelity: Relational. A single scrollable lesson on deep jade with four reading tabs. Keep the amber title, trial branch and return control together. On the opening board place the table switch above an abstract dot diagram and an eight-part selector. Under the board show evidence, a question, eleven lookups and the trial time. Replace the board with groups and a six-line figure or two aligned text cards on the next tabs. Practice replaces all the reading material. Stack sections on narrow screens, preserve keyboard focus, and give text equivalents for diagrams. Actions hidden from view also disappear from speech.

![同一双眼换表读](views/six-shaoyang__reading.ui.svg)

![Inputs, outputs and dependencies of prompts/six-shaoyang](../.pdd/cards/six-shaoyang.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 三表辨窍、单双取象、两段脉文、撤去再答 | `button#syMode0` .. `button#syMode3` | `click` | `state.mode` | — |
| 三窍、五窍、九窍 | `button#syTable0` .. `button#syTable2` | `click` | `state.table` | — |
| 口、咽、目、耳、鼻、舌、前阴、后阴 | `button#syPoint0` .. `button#syPoint7` | `click` | `state.point` | — |
| 遮感受或还原感受 | `button#syCover` | `click` | `state.cover` | — |
| 撤去鼻组或补回一组、讲者取象、换上下卦、送卦去推演 | `button#syNose`, `button#sySymbol`, `button#syFlip`, `button#syLab` | `click` | `state.nose`, `state.symbol`, `state.flip`, `state.view` | — |
| 撤或补甲乙前情、撤或补甲乙脉语 | `button#syLead0` .. `button#syLead1`, `button#syPulse0` .. `button#syPulse1` | `click` | `state.lead`, `state.pulse` | — |
| 查甲、查乙、讲者合读 | `button#syAsk0`, `button#syAsk1`, `button#syTheory` | `click` | `state.ask`, `state.theory` | — |
| 小问按各页顺序作答 | `button#syAnswer0` .. `button#syAnswer3` | `click` | `state.answer` | — |
| 支持、相反、不足、撤去一份、揭晓 | `button#syPick0` .. `button#syPick2`, `button#syRemove`, `button#syReveal` | `click` | `state.pick`, `state.first`, `state.shown` | — |
| 下一题、再练、本题回查 | `button#syNext`, `button#syAgain`, `button#syLocate` | `click` | `state.at`, `state.round`, `state.view` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析、病机关键条件 | `button#syOutline`, `button#syEvidence`, `button#syGates`, `button#syPhases`, `button#syKeys` | `click` | `state.view` | — |
| 四时脉与方论异读、六经三维辨读、六经时相与方义、少阴寤寐辨读、厥阴交接与厥热辨读、太阴承载与四时辨读、按本列盲练 | `button#syContext`, `button#sySpatial`, `button#syTiming`, `button#sySleep`, `button#syTransition`, `button#syBearing`, `button#syBlind` | `click` | `state.view` | — |
| 寅、卯、辰 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 看时相对读、带到天人时序、带到医易同观、返回 | `button#olGrid`, `button#olTime`, `button#olYi`, `button#syBack` | `click` | `state.view`, `state.clock` | — |

Display-only: 每个编号的 `span` 只写值。说明、序号和标签放在外面。撤去、收起、不适用或尚未出现的值连同元素移除。名字里的数字从 `0` 算起，甲在前，乙在后。

| 项目 | Tag#id | 值 |
|---|---|---|
| 经名、试读支、试读消息卦 | `span#syName`, `span#syBranch`, `span#syGua` | `少阳`，初为`寅`、`泰` |
| 表名、部位、表内写法 | `span#syScope`, `span#syPart`, `span#syDetail` | 见三表 |
| 动作、枢、感受、对感受的取象 | `span#syAction`, `span#syHinge`, `span#sySense`, `span#syReading` | 只有三窍的口咽目适用 |
| 双组、单组、合计 | `span#syPairs`, `span#sySingles`, `span#syCounted` | 上双下单 |
| 上卦、下卦、所成卦、取象解释 | `span#syUpper`, `span#syLower`, `span#syFigure`, `span#syIdea` | 与试读消息卦分开 |
| 甲乙前情、乙段随文、甲乙脉语 | `span#syPrior0`, `span#syPrior1`, `span#syAlso`, `span#sySign0`, `span#sySign1` | 各自放在原段 |
| 讲者合读、缺项提示 | `span#syCommon`, `span#syNeed` | 只在合读打开时择一显示 |
| 小问、判语、理由 | `span#syQuestion`, `span#syMark`, `span#syWhy` | 练习时不显示 |
| 练习题号、阶段、判断句、甲乙材料 | `span#syCount`, `span#syStep`, `span#syTask`, `span#syLeft`, `span#syRight` | 见撤证表 |
| 正解、实选、理由、末题分数 | `span#syResult`, `span#syChoices`, `span#syReason`, `span#syScore` | 揭晓后显示 |
| 抵达短标题、当前钟表 | `span#syHost`, `span#syClock` | 每次转出、回查和返回可见。练习本页不给 |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.mode`, `state.branch`, `state.clock`, `state.view` | `0`, `寅`, `02:18`, `少阳窍位与脉文辨读` | 从六经提纲的丑时进入，先读寅，主钟仍在丑 |
| `state.table`, `state.point`, `state.cover` | `0`, `2`, `false` | 三窍，目，感受可读 |
| `state.nose`, `state.symbol`, `state.flip` | `true`, `true`, `false` | 六组齐全，取象为泰 |
| `state.lead`, `state.pulse`, `state.ask`, `state.theory` | `[true,true]`, `[true,true]`, `0`, `false` | 甲乙两段齐全，查甲，合读关闭 |
| `state.answer` | `null` | 未作答 |
| `state.at`, `state.round`, `state.first`, `state.pick`, `state.shown` | `0`, `[]`, `null`, `null`, `false` | 首题撤前未选未揭晓 |

</details>

## 同一个部位，换表再数

小禾在`三表辨窍`中选`目`，发现眼前的眩感和眨眼是两回事。她点`遮感受`，还看得见动作。换到`五窍`，一双眼占一栏。再看`九窍`，左右分列，要数两处。换到`舌`却找不到单独的一孔。

**同一个词要跟着当前一张表读。** 每组按钮按所列次序从`0`编号。动作取按钮同名的值，缺值取所按的按钮。只接受当前可见动作。前三页各有小问，先显示`未作答`，不显示理由。作答后判`答对了`或`再想一想`，两者都给正解理由，可改选。换材料、开关、查问对象或页面会清掉小问作答和理由。重复选当前项或仅换试读支不清。三个阅读页各自保留其余选择。撤去的材料、图形和提示也从读屏文字中移除。

- `三窍`的标题是`三窍 · 提纲部位`，按口、咽、目各计一项。`五窍`的标题是`五窍 · 五脏联系`，按五种联系各计一项。`九窍`的标题是`九窍 · 分开计数`，双组分左右，单组计一项。图示随表改变，不画身体路线。
- 换表保留所选部位，换部位保留表。下表列出此时读到的写法。缺项一律写`本表没有这一栏`，没有动作、枢、感受或取象。

| 部位 | 三窍 | 五窍 | 九窍 |
|---|---|---|---|
| `口` | `口的开合` | `脾与口` | `一口` |
| `咽` | `咽的开合` | 缺项 | 缺项 |
| `目` | `目的开合` | `肝与目` | `左目、右目` |
| `耳` | 缺项 | `肾与耳` | `左耳、右耳` |
| `鼻` | 缺项 | `肺与鼻` | `左鼻孔、右鼻孔` |
| `舌` | 缺项 | `心与舌` | 缺项 |
| `前阴` | 缺项 | 缺项 | `前阴一处` |
| `后阴` | 缺项 | 缺项 | `后阴一处` |

只有三窍的口、咽、目才有`遮感受`和`还原感受`这个开关。三处都可`借开合说枢`。依次显示动作`说话时张合`、`吞咽`、`眨眼`，感受`苦`、`干`、`眩`，讲者取象`借苦味说火`、`借近火易干作比`、`借动摇比风火`。遮时只撤掉感受和对感受的取象，保留动作和借开合说枢。换表再回来仍保留遮挡。

问`按当前表，所选部位计几项？`，选`一项`、`两项`或`本表不列`。答一项的理由按表依次为`提纲按部位归类。`、`这里按五脏联系各计一项。`、`单列一处，只计一项。`。答两项的理由是`这一组分左右，各计一项。`。缺项理由为`未列这一项，不能向别表借。`。

## 双与单怎样借来读卦

**交换的是上下卦，左边的单双布局和试读时辰都不变。** 在`单双取象`里，上排`耳 · 目 · 鼻`，下排`口 · 前阴 · 后阴`，合计`3 双 + 3 单 = 9 处`。按讲者比喻，一双比一断爻，一单比一连爻。九处归成六组，不将九处逐个配爻。下排是图中相对位置，不把口判作下窍。

| 条件 | 上卦、下卦和卦名 | 讲者取象 | 理由 |
|---|---|---|---|
| 六组齐全并且打开取象 | `坤`、`乾`、`泰` | `借相交说通` | `上坤下乾，按这次取象读泰。` |
| 按`换上下卦` | `乾`、`坤`、`否` | `借不交说塞` | `上乾下坤，按这次取象读否。` |
| 六组不全或取象关闭 | 不画卦，不显示这三项 | 收起 | `取象和六组材料要同时具备。` |

按`撤去鼻组`，双组变`耳 · 目`，单组不变，合计`2 双 + 3 单 = 7 处可见`。`补回一组`恢复。`讲者取象`另行开关。只要材料或取象有缺，清掉交换状态，移走`换上下卦`与`送卦去推演`。重新具备两者从泰读起。再换一次上下卦可由否回到泰。借否谈痞是一种解释，卦图不用于推断个人情况。`送卦去推演`只把这幅卦带入`卦象推演`，主钟不变。也可从推演中的泰或否带图回本页。

问`按眼前的单双取象，卦图能读成什么？`，选`泰`、`否`或`依据不足`，理由见表。试读消息卦不能代填。

## 两段脉文

**每段各有前情和脉语两格。** `两段脉文`并排读，窄屏上下读，初查甲。`查甲`、`查乙`选定要答的一段。甲的前情`伤寒一段写到头痛、发热。`，脉语`弦细`。乙的前情`原有太阳病未解，随后转入少阳。`，随文`还写胁下硬满、干呕而吃不下、寒热往来，未用吐下。`，脉语`沉紧`。这是分段改写。不能把两种脉拼成少阳的固定标准。

每格可单独`撤去`或`补回`，保留原位和操作。乙的随文跟着乙的前情去留。`讲者合读`开启时，只有四格都在才写`讲者从舒展受阻解释两段。脉语仍各归原段。`。有缺只显示`补齐两段才可合读。`。补齐恢复解释。关闭合读就移除解释和提示。

问`甲段的两格还剩哪些？`或`乙段的两格还剩哪些？`。另一段的文字和合读开关不替代任何一格。

| 选项 | 成立条件 | 理由 |
|---|---|---|
| `两格齐全` | 本段两格都在 | `两格都有文字，可以在本段合读。` |
| `只剩脉语` | 本段只撤前情 | `只有脉语，不能借另一段补前情。` |
| `只剩前情` | 本段只撤脉语 | `只有前情，不能借另一段补脉语。` |
| `两格都缺` | 本段两格都撤 | `所查两格都已撤去。` |

## 撤去再答

**只按留下的材料重新作答。** 从`1 / 6`和`撤前`开始，每次依次可选`支持`、`相反`、`不足`，允许改选，相反须有明示反证。选择后才给`撤去一份`。按下锁定撤前末选，标`撤后`，移除指定材料及标签，重置选项。再选才有`揭晓`。揭晓前只有问题、题号、阶段、现有材料、三个选项、可用动作和页签与返回。无反馈、答案、成绩、回查或试读。全程不显示其他课入口或钟表。

| 题 | 判断句 | 甲 | 乙 | 撤 | 两次正解 | 理由 | 本题回查 |
|---|---|---|---|---|---|---|---|
| 1 | `此处的两目分计两项。` | `这一组是两目。` | `按九窍表把左右分开数。` | 乙 | `支持 → 不足` | `还知道部位，缺少计数规则。` | 九窍的目 |
| 2 | `舌是九窍中另列的一孔。` | `九窍表不把舌另列为孔。` | `五窍表以舌联系心。` | 乙 | `相反 → 相反` | `否定这句话的材料还在。` | 九窍的舌 |
| 3 | `眼前的图是泰。` | `上卦为坤。` | `下卦为乾。` | 甲 | `支持 → 不足` | `只有下卦，不能定六画。` | 单双齐全，初始取象 |
| 4 | `换卦后，双组也移到下排。` | `改的是上下卦。` | `双组仍在上排。` | 甲 | `相反 → 相反` | `双组位置未变，仍有明文。` | 单双齐全，交换为否 |
| 5 | `这一段把转入少阳和沉紧写在一起。` | `本段脉语为沉紧。` | `同段先说太阳未解，接着转入少阳。` | 乙 | `支持 → 不足` | `留下脉语，转入的前情已经撤去。` | 两段脉文查乙 |
| 6 | `本段脉语为弦细。` | `这一段写到头痛。` | `还写到发热。` | 乙 | `不足 → 不足` | `两份材料都没有写脉。` | 两段脉文查甲，撤甲脉语 |

揭晓即锁定，移除三个选项。正解和两次实选各用箭头相连，例如`相反 → 不足`。下方给出理由。`下一题`换新题，如`2 / 6`，清掉旧答案。末题才显示两次各自的得分，如`撤前 5/6 · 撤后 6/6`，点`再练`重置。离开练习也清空整轮。只有揭晓后才可`本题回查`。抵达标题为`少阳窍位与脉文辨读`，在初始阅读上带入表中注明的选择，保留试读支，按返回继续原题。

## 十一课与时序联动

**只有两个明确带时辰的动作才对时。** 从`六经提纲`的`02:18`进入，主钟在丑时，少阳初读寅。阅读页固定为`少阳`，试读`寅`、`卯`、`辰`依次是`泰`、`大壮`、`夬`。来处在三支内保留，否则从寅开始。

- `六经提纲`回少阳口、咽、目，按所选可对应部位定位，无对应先看目。`同症异机对读`查进食意愿。`三阴三阳开合枢`读三阳之枢。`六经时相辨析`看少阳的时段与推演。`病机关键条件`查风掉眩选例，分清解释范围。
- `四时脉与方论异读`到少阳方论，可切四时脉与三路阳明。`六经三维辨读`回少阳口咽目，保留可对应的部位和三窍的遮挡。`六经时相与方义`读少阳行。`少阴寤寐辨读`保留寅，其余转子。`厥阴交接与厥热辨读`保留寅卯，辰改丑。`太阴承载与四时辨读`转亥。`按本列盲练`进入`四时脉与方论异读`的本列题。
- 前十一课都有回读入口。遮名、撤时或盲题未揭晓时不泄题。`看时相对读`打开`六经时相对读`的试读列，保留固定参照和配经遮挡。以上动作以及`送卦去推演`不改主钟。每次回查或转出只显示实际抵达短标题和钟表，返回逐层恢复原课选择、滚动和焦点。关闭课窗清空本次题目与读屏提示。
- `带到天人时序`到`时序藏象`。`带到医易同观`到`十二消息`。这两个动作同支保留分钟，换支取同日时辰中心并结束原来的对照。本例带寅为`04:00`，卯为`06:00`，辰为`08:00`。
