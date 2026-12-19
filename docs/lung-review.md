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

## 离线三维工作台

安装项目锁定依赖后运行以下命令。生成后的单个 HTML 可以离线打开。外部文献链接需联网。

```sh
mkdir -p .work
node tools/review.mjs --html > .work/lung.html
```

1. 展开任务，点击「进入复核」。选择 LU7_R 等标记会自动聚焦。先旋转到合适角度，再点「标记候选」在同侧体表点选或拖动。橙点和青点分别表示原始位置和候选位置。偏差为原网格上的两点直线距离。
2. 主线为锚点插值预览，腕后支脉、宣发、肃降、上逆复用项目动画。其他动作和实际课程切换请返回应用验证。无法启用 WebGL 时仍可填写意见。
3. 逐项追加意见。关闭页面前分别点击「导出意见 JSON」与「导出位置 JSON」，妥善保存到本机。页面不自动保存，顶部通过数为导入时的快照。意见和位置独立记录，选点不会修改模型。
4. 用下载的两个文件重新生成工作台、Markdown 或 JSON。文件名按实际下载位置调整，保留上次备份。

```sh
node tools/review.mjs --records .work/lung-records.json --notes .work/lung-notes.json --html > .work/lung-next.html
node tools/review.mjs --records .work/lung-records.json --notes .work/lung-notes.json > .work/lung-next.md
```

本机已安装 Chrome 时可在生成 .work/lung.html 后运行 `node tests/lungWorkbench.mjs`。脚本使用隔离的离线浏览器，模拟记录不写入正式清单。

## 统一工作台

[专业复核中心](review-center.md)支持全身逐侧选点、路径编辑、修改前后对比和复审后的模型副本导出。
