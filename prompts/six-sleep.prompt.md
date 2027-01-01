# 观络 · 少阴寤寐辨读

读到想睡，能否断定已经睡着？在同一扇课窗里拆开少阴提纲、补充段、讲者的解释和另写的例记。把依据收起来再答，检查有没有把比方写成观察结果。

**In short**
- 从时序或任一六经课进入，固定读少阴，试读时支另选。
- `3` 个词、`2` 组补文、`2` 幅可交换的卦图，`6` 次撤去材料前后再答。
- 缺项会收回对应判断。全课是文献练习，不读个人数据，不评判睡眠或指导诊疗。

## Appearance

Fidelity: Relational. One deep jade dialog. Its header, trial branch, return control and four mode tabs frame a reading area. On the diagram tab, draw a six-line figure beside a horizon and optional readings. A short question, feedback and the links to other lessons follow. In the word and passage tabs replace the figure with removable text rows. Practice replaces all evidence and links. Stack columns on small screens. Scroll inside the dialog, keep keyboard focus visible, and give the drawings text equivalents.

![交换两组三画，分开看卦位与取象](views/six-sleep__reading.ui.svg)

![Inputs, outputs and dependencies of prompts/six-sleep](../.pdd/cards/six-sleep.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 字与记录、两处补文、晋与明夷、撤去再答 | `button#wmMode0` .. `button#wmMode3` | `click` | `state.mode` | — |
| 力度、宽窄、感受 | `button#wmWord0` .. `button#wmWord2` | `click` | `state.words` | — |
| 讲者推演、只留提纲 | `button#wmIdea`, `button#wmOnly` | `click` | `state.idea`, `state.note` | — |
| 例记甲、例记乙、例记丙、收起例记 | `button#wmNote0` .. `button#wmNote2`, `button#wmHide` | `click` | `state.note` | — |
| 问脉词、问例记 | `button#wmAsk0`, `button#wmAsk1` | `click` | `state.ask` | — |
| 前句、后句 | `button#wmPair0`, `button#wmPair1` | `click` | `state.pair` | — |
| 片段一、片段二、片段三、撤下补文或恢复补文 | `button#wmPart0` .. `button#wmPart2`, `button#wmWhole` | `click` | `state.parts` | — |
| 交换上下卦、寤寐取象、开合枢、心肾 | `button#wmSwap`, `button#wmImage`, `button#wmGate`, `button#wmHeart` | `click` | `state.figure`, `state.image`, `state.gate`, `state.heart` | — |
| 按题目所列顺序作答 | `button#wmAnswer0` .. `button#wmAnswer3` | `click` | `state.answer` | — |
| 选依据、撤去一份、揭晓 | `button#wmPick0` .. `button#wmPick2`, `button#wmRemove`, `button#wmReveal` | `click` | `state.pick`, `state.first`, `state.shown` | — |
| 下一题、再练、本题回查 | `button#wmNext`, `button#wmAgain`, `button#wmLocate` | `click` | `state.at`, `state.round`, `state.view` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析 | `button#wmOutline`, `button#wmEvidence`, `button#wmGates`, `button#wmPhases` | `click` | `state.view` | — |
| 病机关键条件、四时脉与方论异读、六经三维辨读、六经时相与方义、按本列盲练 | `button#wmKeys`, `button#wmContext`, `button#wmSpatial`, `button#wmTiming`, `button#wmBlind` | `click` | `state.view` | — |
| 送到卦象推演、读心肾相交 | `button#wmLab`, `button#wmWater` | `click` | `state.view` | — |
| 子、丑、寅 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 看时相对读、带到天人时序、带到医易同观、返回 | `button#olGrid`, `button#olTime`, `button#olYi`, `button#wmBack` | `click` | `state.view`, `state.clock` | — |

Display-only: 下表每项各用一个指定的 `span`，其中只写该值。标题、说明、空格、单位和标点放在外面。收起一项要移走该元素，不能留空壳。

| 项目 | Tag#id | 值 |
|---|---|---|
| 行、支、消息卦 | `span#wmName`, `span#wmBranch`, `span#wmGua` | `少阴`、`丑`、`临` 等 |
| 三词、推演、例记 | `span#wmForce`, `span#wmWidth`, `span#wmWant`, `span#wmReading`, `span#wmRecord` | 按字与记录各栏 |
| 补文的三个片段 | `span#wmA`, `span#wmB`, `span#wmC` | 按补文表顺序 |
| 形、上、下、取象、开合、枢、心肾 | `span#wmFigure`, `span#wmHigh`, `span#wmLow`, `span#wmScene`, `span#wmJoin`, `span#wmPivot`, `span#wmOrgan` | 按卦图表 |
| 练习之外的问题、判语、理由 | `span#wmQuestion`, `span#wmMark`, `span#wmWhy` | 按当前可见材料 |
| 练习题号、阶段、待判断句、甲、乙 | `span#wmCount`, `span#wmStep`, `span#wmTask`, `span#wmLeft`, `span#wmRight` | 按题目表 |
| 正解、作答、理由、总分 | `span#wmResult`, `span#wmChoices`, `span#wmReason`, `span#wmScore` | 揭晓后才给 |
| 抵达短标题、实际主钟 | `span#wmHost`, `span#wmClock` | 每次回查、返回或转出都给。本题回查也给，值为 `少阴寤寐辨读`、`02:18`（例中） |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.mode`, `state.branch`, `state.clock`, `state.view` | `0`, `丑`, `02:18`, `少阴寤寐辨读` | 本例从六经提纲试读 |
| `state.words`, `state.idea`, `state.note`, `state.ask` | 三项全开、关、`0`、`0` | 例记甲，问脉词 |
| `state.pair`, `state.parts` | `0`，三项全开 | 前句 |
| `state.figure`, `state.image`, `state.gate`, `state.heart` | `0`，全开 | 晋及三层解读 |
| `state.answer`, `state.at`, `state.first`, `state.pick`, `state.shown`, `state.round` | `null`, `0`, `null`, `null`, `false`, `[]` | 未作答，第一题未揭晓 |

</details>

## 想睡与睡着

小林先读`脉微`和`脉细`。她按`宽窄`，现在只能说脉的力度。她又看`但欲寐`，点`讲者推演`，发现解释比提纲多走了一步。她换到`例记乙`，这时才在另写的例子里看见睡着的记录。

**提纲的词、讲者的推演、另写的例子分别取证。** 按钮和选项从`0`依次编号。初屏`字与记录`，试读`少阴`、`丑`、`临`。前三种读法都有一道小问，起初`未作答`，不显示理由。选对标`答对了`，选错标`再想一想`，都给出正确选项对应的理由，允许改答。

- `力度`栏是`脉微`，另注指下力量弱。`宽窄`栏是`脉细`，另注脉形偏窄。`感受`栏是`但欲寐`，其中“欲”只说想睡。逐栏按一下收起，再按恢复。感受可见时才有`讲者推演`，展开见`想睡而难入睡，醒时也难清爽`。点回或收起感受即关掉推演。推演不能填入例记。
- `例记甲`、`例记乙`、`例记丙`是三条独立的课堂虚构记录，分别为`我有些困。`、`过了一会儿，我睡着了。`、`到这时我一直没睡着。`。例记打开时才显示`收起例记`。点它移走例记正文和这个按钮，三个例记选择仍在。`只留提纲`恢复三词，关掉推演并同样移走例记正文和`收起例记`按钮。再选任一例可重开。
- `问脉词`显示`眼前的脉词写了哪些方面？`。选项依次`力度和宽窄`、`只有力度`、`只有宽窄`、`两项都遮`。按前两栏独立判，理由依次`两项脉词各有侧重。`、`只能查到力度。`、`只能查到宽窄。`、`两栏都已收起。`。
- `问例记`显示`只看例记，睡着了吗？`。甲、乙、丙、收起时的正确选项依次为`未记结果`、`已经睡着`、`明确没睡`、`例记已遮`，按这一次序排。理由依次`记了困意，没记结果。`、`例记明确写了睡着。`、`例记明确说没睡着。`、`例记已经收起。`。

换读法、换问题或改变材料清空当前小问和理由，试读换支、重复当前选择不清空。各页保留各自的材料开关。移走的内容不能留在图、读屏提示或旧判语中。只有当前页可见的动作才有效。

## 两处补文

**另段中的“若”保留为假设。** 上方单列提纲参照，微、细和睡意。`前句`与`后句`分别读下表，切句恢复该句三片。各片单独收放。全部打开时`撤下补文`收起三片，否则`恢复补文`一次打开三片。撤下补文后仍能看到提纲参照。

| 选段 | 片段一 | 片段二 | 片段三 | 怎样算齐 |
|---|---|---|---|---|
| `前句` | `想吐却没吐出` | `心烦` | `仍有睡意` | 后两片都在，第一片只交代前情 |
| `后句` | `五六日时自利` | `口渴` | `若小便色白` | 三片齐，才有时日、自利、渴和另设的条件 |

问`只看这处补文，能怎样并读？`。依次选`烦与睡意同见`、`前情后接假设`、`尚缺依据`。前句齐、后句齐、所需片段不齐的理由依次为`烦和想睡在同一处，没说睡着与否。`、`前面交代自利和渴，后面另设条件。`、`要核对的片段没有全部展开。`。问的是补文，不能从提纲补字。

## 晋与明夷

**六画只表示卦形，寤寐要另加一层取象。** 左侧画六爻，下三画从初爻起，上三画接在上面。离为实、断、实，坤为三断。按`交换上下卦`整组交换，保留各层的开关，不改时支或消息卦。右侧按下表对读。

| 卦名 | 上卦 | 下卦 | 寤寐取象 | 开合 | 枢 | 心肾 |
|---|---|---|---|---|---|---|
| `晋` | `离` | `坤` | `日出地上，借喻寤` | `厥阴合 → 太阳开` | `少阴枢` | `借心讲开放` |
| `明夷` | `坤` | `离` | `日入地中，借喻寐` | `阳明合 → 太阴开` | `少阴枢` | `借肾讲收藏` |

- `开合枢`和`心肾`独立收放。开合说两个过程怎样交接，枢只调节三阴本组。关`寤寐取象`后只留卦形和上下位置，连带收起日地示意、两种解读及其开关。重开恢复先前开关。此处只示传统比类。
- 问`图旁的取象现在讲什么？`。依次选`借图讲寤`、`借图讲寐`、`只见卦形`。取象开而读晋、开而读明夷、取象关的理由依次`这一读以出地比醒来。`、`这一读以入地比入睡。`、`只看上下两卦，不能补出寤寐解释。`。

## 撤去再答

**同一句话判断两次，只撤走一份材料。** `撤去再答`替换整板。仅保留课名、返回、四种读法、题号、当前阶段、待判断句、还在场的材料和本步操作。移走行支、解释、旧反馈、回查及转出。先是`撤前`，按`支持`、`相反`、`不足`的顺序选。`相反`要求明确相反的材料。未作答不能进入下一步。选过才出现`撤去一份`，可改选。

| 题号 | 待判断句 | 甲 | 乙 | 撤哪份 | 两次正解 | 理由 |
|---|---|---|---|---|---|---|
| `1 / 6` | `例记已交代睡着了。` | `起初觉得困。` | `后来睡着了。` | 乙 | `支持 → 不足` | `撤去结果，只能读到困意。` |
| `2 / 6` | `例记已交代睡着了。` | `到这时一直没睡着。` | `有些困。` | 乙 | `相反 → 相反` | `明确否定仍在。` |
| `3 / 6` | `补文把烦和睡意放在一处。` | `想吐却没吐出。` | `心里烦，也想睡。` | 甲 | `支持 → 支持` | `留下的一份仍同时提到两项。` |
| `4 / 6` | `这里实测并记录了颜色。` | `自利时又觉得渴。` | `若见小便色白。` | 乙 | `不足 → 不足` | `假设本来就不能算实测。` |
| `5 / 6` | `这次读图借了入睡的比方。` | `坤在上，离在下。` | `以日入地比作寐。` | 乙 | `支持 → 不足` | `比方已撤，剩下的是位置。` |
| `6 / 6` | `脉词交代了力度和宽窄。` | `脉微。` | `脉细。` | 甲 | `支持 → 不足` | `留下的一项只说宽窄。` |

进入`撤后`时锁定撤前最后的选择，撤走指定材料及其标签，清空当前选择。此时也可改答，选过才有`揭晓`。揭晓前不透露正解、判语或得分。揭晓后移走选项与揭晓按钮，给两次正解、两次实选和理由。如实选`相反 → 不足`，仍照录，不拿正解代替。`下一题`清掉上题提示。只在第六题揭晓后分别合计，如`撤前 5/6 · 撤后 6/6`。`再练`重新开始。换出练习或退出课窗，清掉本轮。

`本题回查`只在揭晓后出现，新开一层查相应例子。**这也是一次抵达。** 每道题点击后，新层先显示抵达短标题`少阴寤寐辨读`和实际主钟（本例`02:18`），再给例子。这两个值各用抵达栏中指定的独立元素。前两题看例记乙、丙并问例记，第三、四题看完整前句、后句，第五题读明夷取象，第六题看两项脉词。返回练习保留揭晓状态。回查不更改原有读法的材料。

## 换课与对时

**带卦形去推演与带时辰去对时是两件事。** 前三页均有回查和试读。例中从`六经提纲`的丑时进来，主钟`02:18`。`子`、`丑`、`寅`按序配`复`、`临`、`泰`。别处来若在这三支里就保留，否则选`子`。少阴以外的来处也保留在返回路径中。

- `六经提纲`到少阴欲寐词，`同症异机对读`看少阴另段辨渴，`三阴三阳开合枢`看少阴，`六经时相辨析`看少阴所列。`病机关键条件`看同段一组，`四时脉与方论异读`看少阴篇提纲读法，`六经三维辨读`看三栏记录，`六经时相与方义`看少阴，`按本列盲练`到`四时脉与方论异读`的当前支练习。八课均能转回本课。遮名、撤去时段或未揭晓的盲题不借入口泄题。
- `送到卦象推演`只在读卦图时出现，按眼前六画在`卦象推演`续接，不从时辰选卦。心肾解释可见才可`读心肾相交`到`心肾相交`的心肾读法。`看时相对读`到`六经时相对读`的试读列，保留固定参照和配经遮挡。以上动作均不调钟。
- 仅`带到天人时序`到`时序藏象`、`带到医易同观`到`十二消息`时明确对时。同支保留分钟，换支到同日时辰中心并结束旧对照。本例丑仍`02:18`、子为`00:00`、寅为`04:00`。
- 转出显示抵达短标题和实际钟表。`返回`或 Escape 逐层恢复来处、作答、焦点和滚动位置。退出销毁本次内容。按实传来的时刻和来处显示，不把例中时刻固定在产品上。
