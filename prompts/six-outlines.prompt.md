# 观络 · 六经提纲

让读者从一个时辰或一条经名进入同一张提纲，逐项核对用词、提纲所述和后加的解释。相同名称可在不同问题里指不同对象。材料没有写的内容留空，不把课堂比较转成个人判断。

**In short**
- 从时序藏象、六经时相对读、十二消息日图、六子六经或六经名称课打开。
- 一次选 `1` 经、`1` 支，`6` 经都有提纲、名称多义和病机拆解。用 `3` 个选项辨认一句话的来源。
- 选错给理由，允许重试。试读不改宿主时钟，退出撤回试选。

## Appearance

Fidelity: Relational. One dark jade reading surface with gold headings. Six channel names, three reading modes, switchable evidence and a shared time strip. Reflow the row controls on narrow screens and allow vertical scrolling.

![少阴的病机拆解](views/six-outlines__board.ui.svg)

![Inputs, outputs and dependencies of prompts/six-outlines](../.pdd/cards/six-outlines.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 太阴、少阴、厥阴、少阳、太阳、阳明 | `button#olName0` .. `button#olName5` | `click` | `state.name`, `state.branch`, `state.choice` | — |
| 提纲辨读、名称多义、病机拆解 | `button#olTab0` .. `button#olTab2` | `click` | `state.tab` | — |
| 读一条线索 | `button#olClue0` .. `button#olClue5` | `click` | `state.clue` | — |
| 本义、经脉、脏腑、六气、六子、病类 | `button#olLens0` .. `button#olLens5` | `click` | `state.lens` | — |
| 展开补充 / 收起补充 | `button#olExtra` | `click` | `state.extra` | — |
| 提纲所述、另段补充、解释推演 | `button#olAnswer0` .. `button#olAnswer2` | `click` | `state.choice` | — |
| 三支选时 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 看时相对读 | `button#olGrid` | `click` | `state.view` | — |
| 六经提纲 | `button#sixRead` | `click` | `state.view`, `state.name` | — |
| 带到天人时序 | `button#olTime` | `click` | `state.view`, `state.clock` | — |
| 带到医易同观 | `button#olYi` | `click` | `state.view`, `state.clock` | — |
| 看六子六经 | `button#olFamily` | `click` | `state.view` | — |
| 返回 | `button#olBack` | `click` | `state.view`, `state.branch` | — |

Display-only: `span#olName` 单独写当前经名，`span#olBranch` 写地支，`span#olGua` 写消息卦名，`span#olValue` 是多义页所查内容，`span#olMark` 是作答结果，`p#olAdded` 是展开后才有的补充。离开提纲后以 `span#olHost` 表示目标名，`span#olClock` 表示宿主时钟。

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.view` | `六经提纲` | 当前所在表 |
| `state.origin` | `六经时相对读` | 返回的来源 |
| `state.start` | `丑` | 入口试选的地支 |
| `state.clock` | `02:00` | 进入前的时钟 |
| `state.name` | `太阴` | 正在读的经名 |
| `state.branch` | `丑` | 三支中的当前一支 |
| `state.tab` | `0` | 辨读、多义、拆解依次 `0`、`1`、`2` |
| `state.clue` | `0` | 线索序号，从零起 |
| `state.lens` | `0` | 所问含义，从零起 |
| `state.extra` | `false` | 补充段收起 |
| `state.choice` | `null` | 选项序号，未答为空 |

</details>

## 先读一行，再换问题

小林从丑时打开，先见太阴。点少阴，时辰仍在丑。看名称多义，比较经脉与六子。再读病机拆解，分清睡意与实际入睡的区别。

**选中经名后，只读这行有据可查的内容。** 按钮用标识作为动作值，缺值取目标。序号从 `0` 起。初入按时相表行序取本支第一行。六经名称课与六子六经优先所读经名。换经保留页签，保留同一问题的多义选项，清空上经的答题和补充，线索归零。换页签保留本经进度。

| 经名 | 依次三支 | 提纲辨读中可点的线索 | 经脉 | 脏腑 | 六气 | 六子 |
|---|---|---|---|---|---|---|
| `太阴` | 亥子丑 | 腹满、呕吐、进食受阻、自利加重、间歇腹痛、另有前提的后果 | 手太阴肺经 · 足太阴脾经 | 肺 · 脾 | 太阴湿土 | 巽 · 长女 |
| `少阴` | 子丑寅 | 脉微、脉细、睡意 | `手少阴心经 · 足少阴肾经` | 心 · 肾 | `少阴君火` | `离 · 中女` |
| `厥阴` | 丑寅卯 | 消渴、上冲、疼热、饥与意愿、食后条件、另有前提的后果 | 手厥阴心包经 · 足厥阴肝经 | 心包 · 肝 | 厥阴风木 | 兑 · 少女 |
| `少阳` | 寅卯辰 | 口的苦感、咽部干感、眼前眩感 | 手少阳三焦经 · 足少阳胆经 | 三焦 · 胆 | 少阳相火 | 艮 · 少男 |
| `太阳` | 巳午未 | 脉位、头项拘痛、畏寒感 | 手太阳小肠经 · 足太阳膀胱经 | 小肠 · 膀胱 | 太阳寒水 | 震 · 长男 |
| `阳明` | 申酉戌 | 胃、家、实 | 手阳明大肠经 · 足阳明胃经 | 大肠 · 胃 | 阳明燥金 | 坎 · 中男 |

逐条选线索，讲清观察、条件和不能补入的信息。名称多义一次只连一种问法。本义谈名称如何理解，病类回到本行的总问题。六子按排行，消息卦查地支，两者分标。经脉按手、足顺序。仅在当前题可见处给解释，不从研读包、档案或网络取内容。时相遮住配经时，经脉栏也保留遮挡，不标出配时同名关系。

## 拆开提纲与后说

拆解页的两处独立读区在每次操作后都要符合下表，方便单独朗读、收起和重新作答。

| 读区 | 必须单独呈现的内容 |
|---|---|
| 补充正文 | 每一经都有补充。点 `olExtra` 展开后，紧接按钮有且只有一个独立段落 `p#olAdded`，少阴在此处读到“另一段又提到心烦”。再点收起，整段移除。 |
| 判语 | `span#olMark` 只含一个完整短语，严格限于 `尚未作答`、`再辨一层`、`答对了` 三者之一。无前后缀、空格、标点或理由。 |
| 理由 | 另用判语后面的独立段落 `p#olReason` 读出理由。判语与理由是同级元素。 |

例如选少阴、展开补充时，补充正文为 <p id="olAdded">另一段又提到心烦。</p>。少阴题点 `olAnswer0` 后判语为 <span id="olMark">再辨一层</span>，随后改点 `olAnswer2` 判语为 <span id="olMark">答对了</span>。两次的解释均写在判语以外。

**每经都分提纲所述、另段补充、解释推演，说明把线索重排成病类归属增加了什么。** 全部用独立的课堂转述。无补充时不显示补充段文字。病机拆解可展开与收起补充，选择题问给定短句应放哪一层。结果 `再辨一层` 或 `答对了`，同时说明理由，重选就更新。未答显示 `尚未作答`。

| 行 | 练习辨别的意思 | 正确序号 |
|---|---|---|
| 太阴 | 另有一段把不渴和自利并读 | `1` |
| 少阴 | 把有睡意再解释为无法入睡 | `2` |
| 厥阴 | 有饥感而进食意愿低 | `0` |
| 少阳 | 把三处感受合看成枢转问题 | `2` |
| 太阳 | 头与颈后有拘痛 | `0` |
| 阳明 | 另处比较三种阳明来路 | `1` |

## 试读和带走

**换经时若当前支也在新行，留在此支，否则取新行第一支。** 例如丑选少阴仍是 `丑` 和 `临`，再选阳明为 `申` 和 `否`。支序子丑寅卯辰巳午未申酉戌亥依次配复、临、泰、大壮、夬、乾、姤、遯、否、观、剥、坤。可点本行的三支，少阴的第一支为 `子`、`复`。

返回或 Escape 回到入口原支，保留入口时钟、对照、课堂和焦点。“看时相对读”切回 `六经时相对读` 并选中试读支，原有固定列与遮挡保留。从该列重开时优先上次带来的经名。带到天人时序或医易同观分别转到 `时序藏象` 配时经或 `十二消息` 日图，同支保留分钟，换支保留日期并结束旧时间对照。子起每支递增两小时，子取当日 `00:00`，申取 `16:00`，同支 `15:37` 保留。多义页的“看六子六经”定位 `六子六经` 的当前经名，时钟不变。月序页不提供按时辰进入的控件。
