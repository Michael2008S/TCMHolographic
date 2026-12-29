# 观络 · 跟图练习

医理研习的学生在一张关系图上完成两个选择，主动核对后可以分别改正。
只看到第一步就给答案，会让第二步变成抄写。换例后沿用旧标记也会误导学生。

**In short**

- 课程给出一道题，学生可以按任意顺序选择两处。
- 每处有 `3` 项。两处都选好，再按「核对两步」，才显示每处的对错。
- 未选完就核对，保留已选项。无效选项返回 `invalid_turn`。

![Inputs, outputs and dependencies of prompts/paired-practice](../.pdd/cards/paired-practice.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `turn` | `{ first, second, answers, action, value? }` | `{ first, second, phase, marks }` | `invalid_turn` | — |

</details>

## 学生先选，教师后讲

小宁先在五输练习里选了穴名，又选了配行。她看到「核对两步」，这时还没有对错提示。她按下核对，得到第一处对、第二处需要再想的反馈。她重选第二处，第一处的选择还在，两个标记都收起了。她再核对，然后换经，两处都重新留白。

### `turn`

学生做一次选择、核对或重来，取得两处的新选择和显示阶段。**两处选齐并主动核对后才显示对错。**

```mermaid
flowchart TD
  A["本次操作"] --> B{"输入有效"}
  B -->|否| C["拒绝"]
  B -->|是| D{"重来或换题"}
  D -->|是| E["两处留白"]
  D -->|否| F{"两处都选好"}
  F -->|否| G["保留选择"]
  F -->|是| H{"主动核对"}
  H -->|否| I["等待核对"]
  H -->|是| J["分别标记"]
```

两处选择 `first`、`second` 各取整数 `0`、`1`、`2`，留白记 `-1`。课程给的 `answers` 是依次表示这两处正确选项的二元数组，每项都是 `0`、`1`、`2` 之一。所有操作先检查输入。字段缺失、空值、类型或取值错误、未知操作 → `invalid_turn`。不转换数字字符串或布尔值。

- `action` 为 `first` 或 `second` 时，只改该处。必填的 `value` 是整数 `0`、`1` 或 `2`。
- `check` 保留两处选择。`reset` 用于重来、换对象或换题，把两处都清为 `-1`。这两个操作均不带 `value`。
- 操作后还有留白，`phase` 是 `picking`。已选齐时，只有本次操作是 `check` 才是 `review`，其余为 `ready`。
- `marks` 只在 `review` 逐项表示正确 `1` 或需改 `0`，其余一律为 `[-1,-1]`。例如选择 `[2,1]`，答案是 `[2,0]`，核对得 `[1,0]`。即使重选同一项也收起两个标记。只返回两个选择、阶段和标记。

练习仅处理课堂选项，随题重算，不读取个人记录，也不把作答发送给任何服务。
