# 观络 · 四时脉与方论异读

学生保留一条记录，只换季节、前情或问题，看看哪一处解释得收回。最后遮住经名，借一列时相去几张图找依据。季节、方名和时辰都不能替人作诊断。

**In short**
- 从时序、医易、六经各课或相关研习题进入同一扇课窗，随时可返回。
- `4` 季、`3` 种阳明来路、`6` 个篇次。盲练每列 `2` 至 `6` 题。
- 撤掉材料会撤掉依赖它的判断。只论文献，不给出用方、剂量或服药时间。

## Appearance

Fidelity: Relational. One dark jade classroom dialog with a gold title and four wrapping tabs. Compare two aligned readings, with mint for retained evidence and a dashed gap for a withdrawn argument. Use text as well as color. Keep the question above the separate time preview. In practice, replace the preview with a branch picker, prompt, six equal choices and a deliberate reveal. Use visible focus, stacked cards on phones and vertical scrolling inside the dialog only. Each display-only value must always use its exact span tag and id from the table, even inside a heading or bold element.

![同一小柴胡汤换问题](views/six-context__board.ui.svg)

![Inputs, outputs and dependencies of prompts/six-context](../.pdd/cards/six-context.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 四时脉、三路阳明、方论异读、跨图盲练 | `button#cxMode0` .. `button#cxMode3` | `click` | `state.mode` | — |
| 春、夏、秋、冬、未记季节 | `button#cxSeason0` .. `button#cxSeason4` | `click` | `state.season` | — |
| 弦、洪、毛、石 | `button#cxPulse0` .. `button#cxPulse3` | `click` | `state.pulse` | — |
| 程度未记、相称、太过、不及 | `button#cxDegree0` .. `button#cxDegree3` | `click` | `state.degree` | — |
| 月相类比 | `button#cxMoon` | `click` | `state.moon` | — |
| 太阳阳明、正阳阳明、少阳阳明 | `button#cxRoute0` .. `button#cxRoute2` | `click` | `state.route` | — |
| 收起前情或恢复前情 | `button#cxSource` | `click` | `state.source` | — |
| 从因读、从果读 | `button#cxSense0`, `button#cxSense1` | `click` | `state.sense` | — |
| 太阳、阳明、少阳、太阴、少阴、厥阴篇 | `button#cxChapter0` .. `button#cxChapter5` | `click` | `state.chapter` | — |
| 各篇所问，按下表从零起连续编号 | `button#cxLens0` .. `button#cxLens3` | `click` | `state.lens` | — |
| 收起解释或恢复解释 | `button#cxArgument` | `click` | `state.argument` | — |
| 辨一辨，两项按正文顺序 | `button#cxAnswer0`, `button#cxAnswer1` | `click` | `state.answer` | — |
| 选列，亥至戌 | `button#cxCol0` .. `button#cxCol11` | `click` | `state.branch` | — |
| 作答，太阴、少阴、厥阴、少阳、太阳、阳明 | `button#cxGuess0` .. `button#cxGuess5` | `click` | `state.first`, `state.guess` | — |
| 看提示、揭晓、下一题、再练本列 | `button#cxHint`, `button#cxShow`, `button#cxNext`, `button#cxAgain` | `click` | `state.hint`, `state.shown`, `state.round`, `state.at` | — |
| 回查这一题 | `button#cxTrace` | `click` | `state.view` | — |
| 脉象辨词、多名相兼、中轴、六段方论 | `button#cxWords`, `button#cxMix`, `button#cxAxis`, `button#cxEssays` | `click` | `state.view` | — |
| 试读，太阴、少阴、厥阴、少阳、太阳、阳明 | `button#cxName0` .. `button#cxName5` | `click` | `state.name`, `state.branch` | — |
| 本行三支 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 六经提纲、同症异机对读、三阴三阳开合枢、六经时相辨析、病机关键条件 | `button#cxOutline`, `button#cxEvidence`, `button#cxGates`, `button#cxPhases`, `button#cxKeys` | `click` | `state.view` | — |
| 看时相对读、带到天人时序、带到医易同观 | `button#olGrid`, `button#olTime`, `button#olYi` | `click` | `state.view`, `state.clock` | — |
| 返回 | `button#cxBack` | `click` | `state.view` | — |

Display-only: 全部显示字段都使用独立的 `span`。表中每个 `span#id` 是固定的标签和编号，首屏、重绘和所有篇次必须一致。粗体、标题和颜色可加在外层。标签里面仅放表内的值，标题、符号、单位、原因和补充定位另列。撤下或尚未出现的内容不留标签。

| 位置 | Tag#id | 唯一内容 |
|---|---|---|
| 前三页的短判语 | `span#cxMark` | 始终保留，只能是 `尚未作答`、`再想一想` 或 `答对了`，理由放在旁边 |
| 四时脉原记 | `span#cxWord` | 单字，初始 `弦` |
| 原记程度 | `span#cxLevel` | 初始 `程度未记` |
| 本季参照 | `span#cxRef` | 仅一字 `弦`、`洪`、`毛` 或 `石`，初始 `弦`，季节单列 |
| 对照结果 | `span#cxFit` | 初始 `同名，程度待查`。仅选未记季节时连同参照撤下 |
| 展开比方 | `span#cxImage` | `借盈亏比浮沉` |
| 三路所见名称 | `span#cxWay` | 初始 `太阳阳明`，收起时 `阳明` |
| 材料 | `span#cxFact` | 仅材料列原值 |
| 辨析 | `span#cxNote` | 仅辨析列原值 |
| 家 | `span#cxHouse` | `胃与肠合读` |
| 实 | `span#cxReading` | `邪盛` 或 `充实` |
| 方论篇次 | `span#cxPart` | 仅两字，如 `太阴` |
| 保留的参照 | `span#cxBase` | 方论每一问都显示表中这一整格，如 `小建中汤 · 顾胃`，始终保留 |
| 本次题名 | `span#cxTopic` | 仅题名，如 `四逆辈` |
| 当前解释 | `span#cxIdea` | 方论展开时每一问都显示表中这一整格，如 `辈指一类方` |
| 盲练 | `span#cxCount`, `span#cxTask`, `span#cxHelp` | 进度、题目、已展开提示 |
| 盲练揭晓 | `span#cxResult`, `span#cxRecord`, `span#cxScore` | 正确经名、作答记录、末题统计 |
| 试读 | `span#cxName`, `span#cxBranch`, `span#cxGua` | 行、支、卦 |
| 转出主标题 | `span#cxHost` | 只取下表正式课名或分题名，具体篇名与定位另列 |
| 主钟 | `span#cxClock` | 仅时间，如 `02:18` |

| 转出动作 | 主标题的准确文字 |
|---|---|
| `button#cxWords`、`button#cxMix`、`button#cxAxis`、`button#cxEssays` | 依次为 `脉象辨词`、`多名相兼`、`中轴`、`六段方论`。所有篇次去顾胃课都只写 `六段方论`，方名不进入标题 |
| `button#cxTrace` 回查提纲脉词、提纲三处、提纲脉位或提纲家字 | `六经提纲` |
| `button#cxTrace` 回查辨渴另段或三段饮食 | `同症异机对读` |
| `button#cxTrace` 回查找关键或十九病机选例、开合枢、时相推演或特例 | 依所在课取 `病机关键条件`、`三阴三阳开合枢` 或 `六经时相辨析` |
| 其他六经课和时相对读 | 目标课名，示例的返回为 `六经提纲` |
| 带时到时序或医易 | `时序藏象` 或 `十二消息` |

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.mode`, `state.view`, `state.answer` | `0`, `本课`, `null` | 四时脉，尚未作答 |
| `state.season`, `state.pulse`, `state.degree`, `state.moon` | `0`, `0`, `0`, `false` | 春、弦、程度未记，类比收起 |
| `state.route`, `state.source`, `state.sense` | `0`, `true`, `0` | 第一条，前情可见，实先读因 |
| `state.chapter`, `state.lens`, `state.argument` | `0`, `0`, `true` | 太阳，第一问，解释可见 |
| `state.at`, `state.round`, `state.first`, `state.guess`, `state.hint`, `state.shown` | `0`, `[]`, `null`, `null`, `false`, `false` | 第一题，无记录，未揭晓 |
| `state.name`, `state.branch`, `state.clock` | `太阴`, `丑`, `02:18` | 示例从太阴丑时提纲来 |

</details>

## 留住一项，改动另一项

小青看春季的弦，先记下程度未交代。她换到夏季，原记的弦还在，参照已换成洪。她又去方论，收起小柴胡汤的数字联想，图上的升降依旧能读。最后她在丑时试答，揭晓后回到少阴提纲看脉词。

**每次只读当前页。** 前三页的“辨一辨”初显 `尚未作答`，答错显示 `再想一想`，改对显示 `答对了`，都讲清理由。换页或改动材料、问题就清掉旧答。试读行与时辰独立于上方判断。反复点当前选项不重置。各组选择项用 `aria-pressed` 标示 `true` 或 `false`。按钮取同名动作，优先用按钮值，值为空才看目标。

## 四时脉

`春`、`夏`、`秋`、`冬` 依次参照 `弦`、`洪`、`毛`、`石`。借舒展受束、外展、轻浮初收、沉藏辨词。夏洪另称钩，秋毛不直接解作表病。原记与程度各自保留，换季不改写它们。

| 条件 | 对照结果 |
|---|---|
| `未记季节` | 参照与结果都撤去，提示先补季节 |
| 脉词不同 | `与本季参照不同` |
| 同词，`程度未记` | `同名，程度待查` |
| 同词，`相称` | `本例与时令相应` |
| 同词，`太过` 或 `不及` | `同名，仍须辨偏离` |

`月相类比` 单独开关 `借盈亏比浮沉`，只作比方，不推算月相。辨一辨只凭脉名能否定病，选 `可以定病` 或 `还要旁证`，后者对。`脉象辨词` 到同名分题，`多名相兼` 查一个名称与多名并举的差别。

## 三路阳明

**共同名称没有交代来路。** `收起前情` 后所见名称只剩 `阳明`，材料、辨析、家、实和读因读果的按钮都消失。换路仍收起。`恢复前情` 只还原当前一路。换路从读因起步。显示来路和详述时，不能把汗出的待考类比当成既定结论。

| 所见名称 | 材料 | 辨析 |
|---|---|---|
| `太阳阳明` | `脾约` | `小便频与便硬另有记载，汗多能否类推仍待问` |
| `正阳阳明` | `胃家实` | `借火热讲来因，提纲侧重结果` |
| `少阳阳明` | `先有汗、利，后见燥烦与便难` | `另从胆的两种归类追问` |

第一路区分津液去向。第二路才展开“家”为 `胃与肠合读`。实的 `从因读` 显 `邪盛`，`从果读` 显 `充实`，后者关心胃肠的虚实交替为何失常。第三路说明汗、利是段中已有经过，燥、烦、实与便难在后。另谈胆兼属奇恒之腑。辨一辨只见阳明，选 `足以定来路` 或 `还要前情`，后者对。`中轴` 另查脾胃升降。

## 方论异读

每篇从第一问开始，按表内次序换问。`收起解释` 只让本问的解释和依赖它的说理消失，保留题名和并列参照。`恢复解释` 只恢复当前解释。换篇或换问均显示新解释，清除前问的作答。表中两侧来自不同问题，不能拼成一条用方规则。

| 篇次 | 换问 | 保留的参照 | 本次题名 | 当前解释 |
|---|---|---|---|---|
| `太阳` | 借时 | `桂枝汤 · 顾胃` | `麻黄汤` | `巳午未比日中，借夏日讲开` |
| 太阳 | 九应 | `桂枝汤 · 顾胃` | `桂枝汤` | `九应从一味读到整方与天时` |
| `阳明` | 秋令 | `白虎汤 · 顾胃` | `白虎汤` | `以申酉戌比秋令，借凉说理` |
| 阳明 | 通降 | `调胃承气汤 · 顾胃` | `三承气` | `通降有别，分读调、和、下` |
| `少阳` | 升降 | `小柴胡汤 · 和中` | `小柴胡汤` | `柴胡升与黄芩降分两路读` |
| 少阳 | 顾胃 | `柴胡升、黄芩降` | `小柴胡汤` | `顾胃问诸味怎样和中` |
| 少阳 | 象数 | `柴胡升、黄芩降` | `小柴胡汤` | `七联火，三与八联木` |
| 少阳 | 时相 | `柴胡升、黄芩降` | `小柴胡汤` | `以寅卯辰联想舒展` |
| `太阴` | 方类 | `小建中汤 · 顾胃` | `四逆辈` | `辈指一类方` |
| 太阴 | 主次 | `小建中汤 · 顾胃` | `四逆汤` | `列在前能否定为主，方解有分歧` |
| `少阴` | 提纲 | `四逆汤等 · 顾胃` | `水火与微细、欲寐` | `脉词和睡意分记，水火另作解释` |
| 少阴 | 复卦 | `四逆汤等 · 顾胃` | `子与复` | `借一阳初回说理，不指定一方` |
| `厥阴` | 寒温 | `乌梅丸 · 顾胃` | `乌梅丸` | `一说分温热与寒凉两组` |
| 厥阴 | 酸收 | `乌梅丸 · 寒温并列` | `乌梅丸` | `先收敛再谈升发，另需一层解释` |
| 厥阴 | 出处 | `乌梅丸 · 寒温并列` | `乌梅丸` | `条文举例、选作主方、后人方解分开` |

辨一辨问从这里能否推出服药时间、每篇唯一方或由分组断定酸收助升。选项依次为 `不能据此推出`、`可以直接推出`，前者对。`六段方论` 到顾胃的同篇。阳明问通降时读调胃承气汤，其余读该篇第一段。另从该研习题进入，沿用其篇次，调胃承气汤从通降起。

## 跨图盲练

只按所选地支出题。六行时段见下节。先在下表按从上到下筛出包含这支的行。读完这些行第一问，再按相同次序读这些行第二问。进度为当前序号、空格、斜线、空格、题数。换列整轮重开，哪怕题数相同。丑为少阴、太阴、厥阴，寅为少阴、厥阴、少阳，进度均从 `1 / 6` 开始。申只有阳明，依次 `1 / 2`、`2 / 2`。

| 揭晓 | 第一问 | 回查 | 第二问 | 回查 |
|---|---|---|---|---|
| `少阴` | `提纲把微、细与睡意并读的是哪一行？` | 提纲脉词 | `哪一行的另段把初起发热和脉沉合读？` | 病机找关键 |
| `太阴` | `哪一行在另段才补出不渴？` | 辨渴另段 | `哪一行开启收藏？` | 开合枢同组 |
| `厥阴` | `哪一行有饥感却不愿进食？` | 三段饮食 | `哪一行收束收藏？` | 开合枢同组 |
| `少阳` | `哪一行分别写口、咽、目的感受？` | 提纲三处 | `谈风掉眩时，去查哪一行的目眩？` | 十九病机选例 |
| `太阳` | `哪一行把脉浮与头项不适并读？` | 提纲脉位 | `哪一行另推亥子丑作相对时段？` | 时相推演 |
| `阳明` | `哪一行提纲要拆读胃、家、实？` | 提纲家字 | `日晡另段给哪一行增加了条件？` | 时相特例 |

**揭晓前不给答案。** 只显示列、题目、进度和六个同等的经名选项，不出现试读经名、卦、答案、目标课、成绩或前题记录，播报也遵守。先答才有 `看提示` 与 `揭晓`。再选可改答，首答不变。提示只提醒取证范围，第一题提示 `先拆脉词，再找另一项感受`，不标正确行。

`揭晓` 后才列正确经名、理由、作答记录、`回查这一题` 和 `下一题`，收起作答控件。记录按“首答＋经名、中点、末答＋经名、中点、有无提示”显示，如 `首答太阴 · 末答少阴 · 看过提示`、`首答太阴 · 末答太阴 · 未用提示`。回查到表中所列问题，返回仍看本题讲评。下一题重遮。末题用 `再练本列` 替代下一题，列全轮首答、末答、提示与正确答案，统计首答答对数和末答答对数，再练清空本列。盲练中不开放一般试读与带时按钮。退出盲练恢复此前的试读行与支。

## 试读与返回

示例从 `六经提纲` 的 `太阴`、`丑`、`临`、`02:18` 打开四时脉。实际按原课行、支或主钟所在列首行开始。时相辨析可直入盲练。按太阴、少阴、厥阴、少阳、太阳、阳明的次序，六行分别为 `亥子丑`、`子丑寅`、`丑寅卯`、`寅卯辰`、`巳午未`、`申酉戌`。按 `亥子丑寅卯辰巳午未申酉戌` 读 `坤、复、临、泰、大壮、夬、乾、姤、遯、否、观、剥`。

- 换试读行保留共同支，否则取新行首支。`厥阴` 的 `卯` 是 `大壮`。`六经提纲`、`同症异机对读`、`三阴三阳开合枢`、`六经时相辨析`、`病机关键条件` 都接收试读行与支。`六经时相对读` 接试读列，保留固定参照与遮挡。
- 返回或 Escape 逐层恢复出发课、作答和焦点，试读不改钟。直接从示例返回提纲仍为太阴丑时。去研习题也不改钟。
- 只有明确带到天人时序的 `时序藏象` 或医易同观的 `十二消息` 才改钟。同支保留分钟，换支取当日时辰中心，结束旧对照。阳明 `申` 取 `16:00`，太阴 `子` 取 `00:00`。转出后分别显示实际落点与主时钟。
