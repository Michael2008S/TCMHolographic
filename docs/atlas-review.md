# 本地复核记录

在项目根目录运行。生成器只写标准输出，输入文件与输出路径务必分开。默认底稿不读私有笔记。不要直接编辑自动生成的 Markdown。

```sh
mkdir -p .work
node tools/atlas-review.mjs --json > .work/current.json
( set -C; node tools/atlas-review.mjs --template > .work/records.json )
node tools/atlas-review.mjs --records .work/records.json --notes .work/notes.json > .work/个人复核.md
```

模板只创建一次。没有网页导出的复核笔记时去掉 `--notes .work/notes.json`。建议位置按原始三角面反算，偏差为两点直线距离。笔记不改变状态。请勿填写个人健康信息或公开本地报告。

在 records.json 的 events 数组末尾追加对象。key 和 digest 从 current.json 的 tasks 复制。下例的占位符必须替换。

```json
{"key":"LU1_L","digest":"替换为该任务的64位摘要","status":"复核中","reviewer":"填写代号","date":"YYYY-MM-DD","basis":"资料版本、条款或页码、解剖标志与体表定位依据","opinion":"核实侧别、偏差及复审意见"}
```

状态可填待复核、复核中、需修改、已修待审、依据不足、受阻、通过。每项取最后追加的记录。通过需有依据，口内占位不能通过。摘要变化自动标为需复审，保留旧意见，复审后另追加新摘要记录。遇到已移除的任务请先归档原文件，再在副本里移出对应事件。本地记录不验证人员身份，不会写入正式发布审批。

## 离线进度和版本对比

首次运行保存一份基线。资料或记录改变后，使用相同的记录选项生成对比结果，以免把遗漏记录误读为状态变化。

```sh
( set -C; node tools/atlas-review.mjs --json --records .work/records.json > .work/baseline.json )
node tools/atlas-review.mjs --html --records .work/records.json --baseline .work/baseline.json > .work/review.html
```

双击打开 review.html，按分类、状态、预警或变化筛选。展开查看摘要与历史。移除的任务列在顶部，未纳入当前进度。首次生成可以省略 --baseline。对比同模型、同格式的任务摘要与状态，不能识别全部渲染或设备差异。内容和状态变化可同时发生。修改记录后重新生成看板。

## 统一工作台

[专业复核中心](review-center.md)支持全身逐侧选点、路径编辑、修改前后对比和复审后的模型副本导出。
