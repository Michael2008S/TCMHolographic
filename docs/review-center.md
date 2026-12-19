# 观络专业复核中心

在安装了项目依赖的仓库根目录运行。页面内嵌原始网格，可断网使用。外部文献需要联网。请勿在记录中填写个人健康信息或发布内部记录。

## 建立草案

```sh
mkdir -p .work
node tools/review-center.mjs > .work/center.html
node tools/review-center.mjs --json > .work/center-base.json
```

用浏览器打开工作台。逐穴、经脉路径、肺经专题共用同一组 LU 标记。搜索 LI20_R 等编号并展开任务进入三维预览。转动模型后点击「标记候选」，在同侧体表拖动或点选。正中线取原网格中线边，缺模的龈交不接受候选位置。橙色标记表示原体表位置，青色表示候选。显示位置继续使用原显示偏移。

选择「经脉路径」，进入对应经脉，在轨迹和采样点列表选择未绑定穴位的点。已绑定的点请在逐穴任务修改。支线独立展示，预览动画仅用于观察几何，不代表完整课程时序。对照开关可固定镜头查看原始、修订或叠加结果。重点检查急弯、跨侧、穿模与悬空，程序无法自动确认医学定位。

页面不会自动保存。关闭前点击「导出修改草案」保存为 .work/center-draft.json。需要保留一般意见时另导出意见。仅导出位置 JSON 不含路径采样点。

## 锁定复审

```sh
node tools/review-center.mjs --draft .work/center-draft.json --baseline .work/center-base.json > .work/verify.html
```

筛选「修改复审」，逐项核对坐标与相邻路径，填写代号、日期、依据和意见。页面内追加后导出意见到 .work/center-records.json。重新生成页面时加 `--records .work/center-records.json` 可查看进度。原始任务通过不代替修改复审。

若需退回修改，用下列命令重新编辑并另存草案。坐标变化会使整批修改复审结论失效。移除的任务请按[记录指南](atlas-review.md)先归档。模型指纹不一致时请重新选点。

```sh
node tools/review-center.mjs --draft .work/center-draft.json --edit > .work/edit.html
```

## 复审后生成模型副本

```sh
node tools/review-center.mjs --draft .work/center-draft.json --records .work/center-records.json --export .work/model-v1
```

当前草案每一处修改都要有对应的通过记录。目标目录必须不存在。输出 lung-meridian.glb、paths.json 和 review-manifest.json。原文件、正式签核和线上版本保持不变。肺经主线沿用原始时间采样，平移旋转相关管线截面，腕后示意支脉仍由应用运行时生成。其他经脉按轨迹索引更新。导出只校验本地记录与版本，不验证身份，不授予发布许可。集成前须复测动画、管线和所有受影响的标记。

[肺经课复核指南](lung-review.md) · [十四经脉复核指南](atlas-review.md)
