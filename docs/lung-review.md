# 肺经课本地复核

在项目根目录执行。保存意见到独立文件，输入与输出路径分开。不要在自动生成的清单填写私有资料。

```sh
mkdir -p .work
( set -C; node tools/review.mjs --template > .work/lung-records.json )
node tools/review.mjs --json > .work/lung-current.json
( set -C; node tools/review.mjs --json --records .work/lung-records.json > .work/lung-base.json )
node tools/review.mjs --records .work/lung-records.json --baseline .work/lung-base.json > .work/lung-local.md
```

模板和基线各创建一次。按[复核事件格式](atlas-review.md)从 lung-current.json 的 tasks 复制 key 和 digest，逐条追加至 lung-records.json。只使用肺经任务，穴位键和摘要与十四经脉共用。可加 `--notes 路径` 导入网页全部笔记中的 LU 项，其他经脉忽略。候选坐标不会写回模型。请勿记录健康信息。

本地状态只跟踪编号任务。摘要变化要求重新核对。解剖图层变化时整组配准重新检查。基线分别列出新增 added、内容变化 changed、移除 removed 和状态变化 statusChanged。不要把基线或网页笔记当作记录导入。专业审核、发布授权和设备实测分别进行。
