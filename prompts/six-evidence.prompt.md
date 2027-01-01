# 观络 · 同症异机对读

在同一张表里比较几段谈进食或口渴的材料，遮去一项，再问能否保留原来的解释。只读选段，不给人归经。没有交代、明确否定、暂时遮住是三件事。

**In short**
- 从六经提纲、时相表、时序藏象、十二消息日图或六子六经带入经名和地支。
- 三段饮食有 `4` 项，六经辨渴有 `5` 项。对读 `2` 行，逐列收放材料，选 `3` 种回答之一。
- 证据被撤掉就收回对应解释。答错可重选，试读不改时钟。

## Appearance

Fidelity: Relational. A single dark jade reading board. A compact evidence table, two side-by-side readings with their sources, one practice question, then the hour strip. Wrap text in cells and stack readings on narrow screens. Use labels and shapes as well as colour.

![比较三段饮食](views/six-evidence__board.ui.svg)

![Inputs, outputs and dependencies of prompts/six-evidence](../.pdd/cards/six-evidence.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Controls

| Control | Tag#id | Takes | Returns | Calls |
|---|---|---|---|---|
| 三段饮食、六经辨渴 | `button#evTopic0` .. `button#evTopic1` | `click` | `state.topic`, `state.name`, `state.cover` | — |
| 太阴、少阴、厥阴、少阳、太阳、阳明 | `button#evRow0` .. `button#evRow5` | `click` | `state.name`, `state.peer`, `state.branch` | — |
| 换参照 | `button#evPeer` | `click` | `state.peer` | — |
| 提纲、另段、比较限定 | `button#evSource0` .. `button#evSource2` | `click` | `state.source` | — |
| 各列标题 | `button#evCol0` .. `button#evCol4` | `click` | `state.cover` | — |
| 全部遮住 / 全部揭示 | `button#evAll` | `click` | `state.cover` | — |
| 支持、相反、依据不足 | `button#evAnswer0` .. `button#evAnswer2` | `click` | `state.choice` | — |
| 下一问 | `button#evNext` | `click` | `state.field`, `state.choice` | — |
| 试读三支 | `button#olHour0` .. `button#olHour2` | `click` | `state.branch` | — |
| 查本经提纲、看时相对读 | `button#evOutline`, `button#olGrid` | `click` | `state.view` | — |
| 带到天人时序、带到医易同观 | `button#olTime`, `button#olYi` | `click` | `state.view`, `state.clock` | — |
| 看六子六经、返回 | `button#olFamily`, `button#evBack` | `click` | `state.view` | — |

Display-only: `span#evName` 经名，`span#evPeerName` 参照经名，`span#evBranch` 地支，`span#evGua` 消息卦名。每格为 `span#evCellR_C`，R 是经名按钮编号，C 是本题材从零起的列号，例如 `span#evCell3_0` 为少阳第一项。`span#evSource` 主读材料名，`span#evSupport` 主读解释状态，`span#evMark` 判语，`p#evReason` 理由。转出后以 `span#evHost` 和 `span#evClock` 表示宿主页和时钟。

## Screen state

| Field | First value | What the person sees |
|---|---|---|
| `state.view` | `同症异机对读` | 当前页 |
| `state.origin` | `六经提纲` | 返回入口 |
| `state.clock` | `02:00` | 宿主时钟 |
| `state.start` | `丑` | 入口原支 |
| `state.branch` | `丑` | 当前试选 |
| `state.name` | `太阴` | 主读 |
| `state.peer` | `厥阴` | 参照 |
| `state.topic` | `0` | 饮食为 0，辨渴为 1 |
| `state.source` | `0` | 太阴辨渴的材料序号 |
| `state.cover` | `0000` | 从左到右每项用一位字符，0 显示、1 遮住 |
| `state.field` | `0` | 本轮练习列，左起从零编号 |
| `state.choice` | `null` | 尚未作答，选后为选项序号 |

</details>

## 在同一处比较两段

小岑从丑时的太阴提纲进入，先见 `三段饮食`，点厥阴，与少阳比较。两段都写到不愿吃，只看意愿就分不开。她遮住饥感，再试着判断。点一下列名可收起或恢复整列，点经名换主读。按钮动作取按钮值，缺值再用目标名。

下表各行的先后也是参照轮换顺序。行按钮编号始终按控件表，换题材也不变。饮食只列三行。每格只说这一小段，`未述` 保持未知。

| 主读 | 饥感 | 想吃 | 能吃下 | 食后 | 材料名 | 解释需见的列与课堂读法 |
|---|---|---|---|---|---|---|
| 少阳 | 未述 | 不想吃 | 未述 | 未述 | 另段举例 | 想吃。此例从意愿谈，别移入少阳提纲 |
| 太阴 | 未述 | 未述 | 吃不下 | 未述 | 提纲 | 能吃下。将腹满与呕吐放在一起，问能否容纳 |
| 厥阴 | 有饥感 | 不想吃 | 未述 | 有前提 | 提纲 | 饥感、想吃。把饥与意愿分开。进食后才叙述吐蛔，保留条件 |

`六经辨渴` 的太阴只放当前一段，可换 `提纲`、`另段`、`比较限定`。提纲没有给渴的答案。另段把自利与不渴并读。比较限定只假设有渴，不能反填为实际发生。阳明想多喝没有给实饮量。厥阴能饮和想饮也要分开。

| 主读 | 渴感 | 想饮 | 饮量 | 饮后 | 兼见 | 材料名 | 解释需见的列与课堂读法 |
|---|---|---|---|---|---|---|---|
| 太阳 | 口渴 | 未述 | 未述 | 未述 | 排尿不畅 | 腑证举例 | 渴感、兼见。另见脉浮和热，联系气化 |
| 阳明 | 口渴 | 想饮 | 欲多饮 | 未述 | 热汗脉 | 另段举例 | 渴感、兼见。并读热、汗、烦和脉势，联系热盛与津液 |
| 少阳 | 口渴 | 未述 | 未述 | 未述 | 寒热胸胁 | 跨段举例 | 渴感、兼见。比较寒热往来、胸胁满与口咽目，联系枢转和三焦 |
| 太阴 | 未述 | 未述 | 未述 | 未述 | 自利 | 提纲 | 没有足够材料谈渴 |
| 太阴 | 不渴 | 未述 | 未述 | 未述 | 自利 | 另段 | 渴感、兼见。讨论下利时特意交代有无渴感 |
| 太阴 | 若渴 | 不想饮 | 未述 | 未述 | 未述 | 比较限定 | 渴感、想饮。区分假设与饮水意愿 |
| 少阴 | 口渴 | 未述 | 未述 | 未述 | 小便色白 | 另段 | 渴感、兼见。结合自利的前情，从水液约束解释色与渴 |
| 厥阴 | 口渴 | 未述 | 未述 | 又渴 | 未述 | 提纲释义 | 渴感、饮后。能饮，饮后又渴。润养的取象是解释，不能排除其他行后自动归入 |

主读与参照各显示材料来处、可见线索、解释。选主读后，饮食中厥阴对少阳，其余对厥阴。辨渴中太阳和阳明互比、少阳对太阳、太阴和少阴互比、厥阴对阳明。`换参照` 循环到下一行，跳过主读，不改时间或题目。两段同说一事时指出共同点，再指出还需辨别哪项。时段重合和文字依据分开。

## 遮住以后还知道什么

初始全显。全显时 `全部遮住`，有任一遮挡时 `全部揭示`。遮住的格只显示 `已遮`，读屏、两行解释及判语都不能给出隐藏答案。逐行按本行所需材料判断，足够时显示 `可对读` 和课堂解释，否则 `缺依据` 并指出待核项目。其余项照常保留。明确区分陈述、假设和传统解释，不输出诊断、用药或病程预测。

练习只问主读，起初问有无饥感或是否有渴感。`下一问` 按列从左到右循环。饮食依次判断有饥感、想吃、能吃下、写了有前提的食后变化。辨渴依次判断确有渴感、想饮、给了实际饮量、饮后又渴、另有兼见。比较限定的意愿只问假设之下，条件被遮时也要选依据不足。明说符合选 `支持`，明确否定选 `相反`，未述、遮住或只有假设而问事实选 `依据不足`。欲多饮不能证明实饮量。判语依次为 `尚未作答`、答对显示 `答对了`、答错显示 `再读一遍`，另给理由，允许改答。

换主读或题材从第一问开始。换题材全部揭示、太阴切回提纲。换材料、遮挡变化、换主读、换题材或换题都清掉旧判语。单换试读时辰或参照保留作答。

## 从哪来，回哪去

带入经名属于饮食三行时先读饮食，其他先读辨渴。无经名按太阴、少阴、厥阴、少阳、太阳、阳明取首个包含该支的行。换题材优先保留经名，否则取饮食中含该支的首行，再无则用少阳。换经保留共有支，否则选新行第一支。太阴亥子丑，少阴子丑寅，厥阴丑寅卯，少阳寅卯辰，太阳巳午未，阳明申酉戌。子至亥的消息卦依次为复、临、泰、大壮、夬、乾、姤、遯、否、观、剥、坤。

返回或 Escape 还原原支、焦点、提纲题目与作答。查本经提纲转至 `六经提纲` 所选经名。看时相对读转至 `六经时相对读` 试读列，保留原固定列和配经遮挡。仅带到天人时序或医易同观会把时钟送至 `时序藏象` 或 `十二消息` 日图，同支留分，换支取当日时辰中心并结束旧对照，子取 `00:00`，申取 `16:00`。看六子六经到 `六子六经` 的当前经名，不动时钟。月序无时辰入口。
