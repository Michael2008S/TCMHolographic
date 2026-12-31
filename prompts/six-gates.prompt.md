# 观络 · 三阴三阳开合枢

在同一张图上辨认六个分工，试着说明两个“开”各开启什么，再对读两次交接。换一个问题，连线的依据也跟着换。只作传统文献的教学演示。

**In short**
- 从六经提纲、同症异机对读、时相表或时序课带入经名和地支。
- 先看两组各 3 项分工。答对两个开，再看 2 条过程带和 2 处交接。
- 缺少依据就撤回相应的词和线。表里、排行、同名各有读法。试读不改变时钟。

## Appearance

Fidelity: Relational. One responsive dark jade dialog. Two mirrored arcs, the upper row gold, the lower row mint. The pivot spans its own row. Show one kind of connection at a time. Buttons wrap on phones. Motion is a short, replayable cue with a still alternative.

![交接读法](views/six-gates__board.ui.svg)

![Inputs, outputs and dependencies of prompts/six-gates](../.pdd/cards/six-gates.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 太阴、少阴、厥阴、少阳、太阳、阳明 | `button#gtName0` .. `button#gtName5` | `click` | `state.name`, `state.branch`, `state.turn` | — |
| 同组、交接、表里、排行、同名 | `button#gtMode0` .. `button#gtMode4` | `click` | `state.mode`, `state.turn` | — |
| 遮名辨字、揭示分工 | `button#gtMask` | `click` | `state.masked`, `state.guess` | — |
| 能、依据不足 | `button#gtGuess0` .. `button#gtGuess1` | `click` | `state.guess` | — |
| 释放／收藏、收藏／释放、都向外 | `button#gtAnswer0` .. `button#gtAnswer2` | `click` | `state.answer`, `state.open` | — |
| 收起解释、失调举例 | `button#gtClose`, `button#gtExample` | `click` | `state.open`, `state.example` | — |
| 阳明 → 太阴、厥阴 → 太阳 | `button#gtFlow0` .. `button#gtFlow1` | `click` | `state.turn` | — |
| 能、不能 | `button#gtCheck0` .. `button#gtCheck1` | `click` | `state.check` | — |
| 手经、足经 | `button#gtLimb0` .. `button#gtLimb1` | `click` | `state.limb` | — |
| 试读三支 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 查本经提纲、同症异机对读 | `button#gtOutline`, `button#gtEvidence` | `click` | `state.view` | — |
| 看时相对读、带到天人时序、带到医易同观 | `button#olGrid`, `button#olTime`, `button#olYi` | `click` | `state.view`, `state.clock` | — |
| 看六子六经、看气机推演、返回 | `button#olFamily`, `button#gtMotion`, `button#gtBack` | `click` | `state.view`, `state.name`, `state.branch` | — |

Display-only: 每次显示都使用下列固定的标签与标识。标题、图形和按钮不能代替这些文本。

| 可见文本 | Tag#id | 什么时候显示 |
|---|---|---|
| 主读经名 | `span#gtName` | 未遮名时始终显示，包括刚按下揭示分工。放在“主读”旁，单独写经名，如“太阴” |
| 地支、消息卦 | `span#gtBranch`、`span#gtGua` | 未遮名时只写地支、卦名，不含“时”“卦” |
| 分工字 | `span#gtRole0` .. `span#gtRole5` | 未遮名时按控件编号显示单字 |
| 过程名 | `span#gtYang`、`span#gtYin` | 答对且在同组或交接时才显示 |
| 关系摘要 | `span#gtPair` | 未遮名时始终显示 |
| 交接方向文字 | `span#gtArrow` | 每次有交接虚线时必有此单独的文字标签，含首次切换交接。放在 `span#gtPair` 内，文字只写“阳明合 → 太阴开”或“厥阴合 → 太阳开”。无交接时整个方向标签消失 |
| 判语、遮名题干 | `span#gtMark`、`p#gtQuestion` | 判语只写判断，解释另起。遮名题干仅在遮住时显示 |
| 宿主与时钟 | `span#gtHost`、`span#gtClock` | 转出后显示 |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.view` | 三阴三阳开合枢 | 当前课堂 |
| `state.origin` | 六经提纲 | 入口 |
| `state.clock` | 02:18 | 当日原时钟 |
| `state.start` | 丑 | 入口原支 |
| `state.initial` | 太阴 | 原经名 |
| `state.name` | 太阴 | 主读 |
| `state.branch` | 丑 | 试读支 |
| `state.mode` | 0 | 按读法按钮从零编号 |
| `state.masked` | false | 未遮名 |
| `state.guess` | null | 遮名题尚未选 |
| `state.answer` | null | 两个开尚未选 |
| `state.open` | false | 过程解释未揭示 |
| `state.example` | false | 失调举例未展开 |
| `state.turn` | null | 尚未选择交接 |
| `state.check` | null | 迁移题尚未选 |
| `state.limb` | null | 未选手足 |

</details>

## 先分开两个开

小禾在丑时从太阴提纲进来。上排是三阳，下排是三阴。她遮去经名，发现只剩“开”就分不清所指。揭示后她按太阳、太阴的顺序回答，看到上下两组的动作对象。她点少阴，沿括线同时读到太阴和厥阴。

| 分组 | 左 | 贯穿本组的调节 | 右 | 答对才揭示的过程 |
|---|---|---|---|---|
| 三阳 | 太阳 · 开 | 少阳 · 枢 | 阳明 · 合 | 释放 |
| 三阴 | 厥阴 · 合 | 少阴 · 枢 | 太阴 · 开 | 收藏 |

经名按钮编号固定按控件表，与左右位置无关。动作取按钮值，缺值时用目标名。保留“合”。开指启动，合指收束，枢同时照管本组的两端。枢没有独立的先后时刻。初始只显示分工，点任一经名同时标明另一组的同字。

`遮名辨字` 只留“开”、题干 `只凭一个开字，能确定开启什么吗？`、两个选项和 `揭示分工`。收起经名、过程、地支、图、连接、此前判语和联动入口，读屏同样收起。选 `依据不足` 正确。揭示或按 Escape 恢复遮名前的视图，清空遮名题。

在同组或交接中先答 `太阳开、太阴开各启动什么？`，选 `释放／收藏` 才揭示两条过程带。选错可以重答。每题按选项顺序从零记选择，判语依次为未选 `尚未作答`、错误 `再想一想`、正确 `答对了`，另给理由。答对两个开后同组保留判语，交接显示迁移题的判语。

## 一次只问一种关系

| 读法 | 当前图和摘要 |
|---|---|
| 同组 | 括线连接本组的开合。选任一端，摘要只写另一端的经名。选枢写本组开、合两名，依次为 `太阳、阳明` 或 `太阴、厥阴`。答对后可切换 `失调举例`，只给当前项的一种传统解释，换经或读法即收起。 |
| 交接 | 答对后只画当前一条有方向的虚线。选阳明或太阴自动看第 0 处，选厥阴或太阳看第 1 处。选两枢时没有直接交接，显示 `枢调本组`。切换演示只换例子，主读和时辰不动。 |
| 表里 | 初次进入不连线，摘要为 `先选手足`。选手或足后再按该侧查表里，显示两条完整经名，用 ` ↔ ` 隔开，主读在前。换经保留所选侧。 |
| 排行 | 按六子名次标记，摘要为主读与同排行者，用 ` · ` 相隔。如 `太阳长男 · 太阴长女`。 |
| 同名 | 并列两个目录项，用 `、` 相隔，手在前。两项不画连线。 |

刚切到交接就同时显示虚线和独立的方向文字。第 0 处显示 `阳明合 → 太阴开`，从收束释放读到开始收藏。第 1 处显示 `厥阴合 → 太阳开`，从收束收藏读到开始释放。点任一演示可重播，先强调合，再强调开。减少动态效果时保留静态方向与文字。时辰不驱动动画。

交接练习问“阳明和太阴在两种问法里重合，能推出交接总等于表里吗？”选 `不能` 正确。反馈提示换太阳检验。离开交接撤去虚线、所选演示与迁移判语。回到交接按主读重新选例。未揭示时交接摘要为 `先辨两个开`。表里、排行、同名收起过程用语。任一处 `收起解释` 回同组，清掉两个开的作答、过程词、失调举例、交接和迁移题，保留主读和六项分工。

| 经名与排行 | 手经 | 足经 | 表里另名 |
|---|---|---|---|
| 太阴长女 | 手太阴肺经 | 足太阴脾经 | 阳明 |
| 少阴中女 | 手少阴心经 | 足少阴肾经 | 太阳 |
| 厥阴少女 | 手厥阴心包经 | 足厥阴肝经 | 少阳 |
| 少阳少男 | 手少阳三焦经 | 足少阳胆经 | 厥阴 |
| 太阳长男 | 手太阳小肠经 | 足太阳膀胱经 | 少阴 |
| 阳明中男 | 手阳明大肠经 | 足阳明胃经 | 太阴 |

## 试读、带走与返回

从提纲、同症异机对读、时相表、时序藏象、医易日图、六子六经、气机推演或研习课进入。无指定经名时，按控件表选含该支的第一经。换经有共同支就留原支，否则取新行首支。太阴亥子丑，少阴子丑寅，厥阴丑寅卯，少阳寅卯辰，太阳巳午未，阳明申酉戌。子至亥的消息卦为复、临、泰、大壮、夬、乾、姤、遯、否、观、剥、坤。

返回或 Escape 还原入口、经名、支、答题、遮挡、滚动和焦点。查本经提纲去 `六经提纲`，同症异机对读去 `同症异机对读`，都带经名和试读支。看时相对读去 `六经时相对读` 试读列，保留固定列和配经遮挡。看六子六经去 `六子六经` 当前经名，选过手足的表里读法带走表里与所选侧，其他按排行。看气机推演去 `气机推演`，只作方向参照。以上均不改时钟。

只有带到天人时序、带到医易同观才把试读支带到 `时序藏象` 或 `十二消息` 日图。同支保留分钟，换支取同日时辰中心并结束旧对照，子取 00:00，申取 16:00。月序不加时辰入口。原三阳课堂只链接到独立的新材料，返回仍限原来三阳。本图不作传病顺序、经气路线、诊断或处方。
