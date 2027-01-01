# 观络 · 六经时相对读

在天人时序里按地支查六条欲解时，与当日的时辰配经和十二消息卦并读。让读者先比较再决定是否带走选择，避免浏览时覆盖原来的时刻和课堂。

**In short**
- 从时序藏象、十二消息的一日图或六经名称与辨机的引号内外打开 `六经时相对读`。
- 同屏 `6` 行、`12` 支，固定一列可与另一列比较。只有明确带走时才同步到目标视图。
- `返回原处` 或 `Escape` 放弃试选。遮住配经时也撤去同名提示。

## Appearance

Fidelity: Relational. A responsive modal in one existing time atlas. Use the control names and the live column from the input. Fit the matrix at phone width. Let the panel scroll vertically on short screens.

![丑时对读](views/six-windows__board.ui.svg)

![Inputs, outputs and dependencies of prompts/six-windows](../.pdd/cards/six-windows.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 六经时相对读 | `button#sixOpen` | `click` | `state.open`, `state.branch` | — |
| 亥至戌 | `button#six0` .. `button#six11` | `click` | `state.branch` | — |
| 固定参照 / 取消参照 | `button#sixPin` | `click` | `state.pin` | — |
| 遮住配经 / 显示配经 | `button#sixMask` | `click` | `state.mask` | — |
| 返回原处 | `button#sixClose` | `click` | `state.open` | — |
| 带到天人时序 | `button#sixTime` | `click` | `state.view`, `state.clock`, `state.open` | — |
| 带到医易同观 | `button#sixYi` | `click` | `state.view`, `state.clock`, `state.open` | — |

Display-only: `h2#sixTitle` is 六经时相对读. `span#sixNames` lists the matching names delimited with `、`. `span#sixRoute` is the channel or `已遮住`, `span#sixGua` the single hexagram name. `p#sixDiff` is the comparison while pinned. The host outside the panel has `span#sixHost` with the current view name and `span#sixClock` with time.

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.open` | `true` | 已从当前时辰进入的对读板 |
| `state.view` | `时序藏象` | 来源或返回目标，可为 `十二消息`、`引号内外` |
| `state.clock` | `02:00` | 宿主输入的当日时刻，UTC+8，24 小时制 |
| `state.branch` | `丑` | 试选的地支。初次按输入钟点，课程入口取所读一行的第一支 |
| `state.pin` | `null` | 未固定，固定后为地支 |
| `state.mask` | `false` | 配经可见 |

</details>

## 从一列换到另一列

小林从丑时进入，固定丑，选寅。两列都含少阴与厥阴，寅列多了少阳，少了太阴。他遮住配经查看还剩哪些依据。返回时原来的课和时间未动。

**选中地支只改变试读，固定后始终用原参照与当前列比较。**

横轴按钮值依次是 `six0` 到 `six11`，对应 `亥子丑寅卯辰巳午未申酉戌`，其余按钮值同各自的标识。每个按钮优先用收到的动作值，缺值时用目标。选中列用形状与颜色双重标记。六行按以下顺序排列，分别点亮三格。

| 行名 | 地支 |
|---|---|
| 太阴 | 亥子丑 |
| 少阴 | 子丑寅 |
| 厥阴 | 丑寅卯 |
| 少阳 | 寅卯辰 |
| 太阳 | 巳午未 |
| 阳明 | 申酉戌 |

列下显示各列条数。所选列列出全部行名，例如丑是 `太阴、少阴、厥阴`，寅是 `少阴、厥阴、少阳`。按 `固定参照` 记下当前地支，改为 `取消参照`。比较栏按行序分别列共同、加入、退出，空项写无。丑对寅显示 `共同 少阴、厥阴 · 加入 少阳 · 退出 太阴`。取消后移除参照及其比较。

## 同一支，三种问法

**配经名中的六经名与当前列同名时才标菱形，图中的时段表示文献范围。**

| 地支 | 时辰配经 | 消息卦 | 当日中心 |
|---|---|---|---|
| 亥 | 手少阳三焦经 | 坤 | 22:00 |
| 子 | 足少阳胆经 | 复 | 00:00 |
| 丑 | 足厥阴肝经 | 临 | 02:00 |
| 寅 | 手太阴肺经 | 泰 | 04:00 |
| 卯 | 手阳明大肠经 | 大壮 | 06:00 |
| 辰 | 足阳明胃经 | 夬 | 08:00 |
| 巳 | 足太阴脾经 | 乾 | 10:00 |
| 午 | 手少阴心经 | 姤 | 12:00 |
| 未 | 手太阳小肠经 | 遯 | 14:00 |
| 申 | 足太阳膀胱经 | 否 | 16:00 |
| 酉 | 足少阴肾经 | 观 | 18:00 |
| 戌 | 手厥阴心包经 | 剥 | 20:00 |

每支覆盖中心前一小时起至后一小时前，子跨午夜。丑的厥阴、未的太阳有同名。按 `遮住配经` 后名称变为 `已遮住`，所有同名标记与有关提示包括无障碍文本一并消失。选其他列仍遮住。按 `显示配经` 才恢复。卦象按初爻在下显示。只读内置资料，不使用档案、外部研读包，不作个人病程判断或用药建议。

## 带走与返回

**只有 `带到天人时序` 和 `带到医易同观` 改变宿主时刻。**

带走时关闭面板，转到 `时序藏象` 的配时经或 `十二消息` 的一日时辰图，沿用同一公历日。换支取表内中心，同支保留分钟。换支结束旧的时间对照。天人时序和医易同观的后续选时共用该时刻。年图隐藏此入口。

`返回原处` 或 `Escape` 只关闭面板，恢复原入口焦点、原时间、课堂和对照。关闭时只看到宿主的视图名、时间与 `六经时相对读` 入口。再次打开按此刻所在支重新选列，清空参照并显示配经。
