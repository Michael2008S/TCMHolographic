# 新增一个分镜专题

以下示例复用项目现有的经脉、标记、出处和讲解，不需要下载模型。先在源码目录执行 `npm ci`。使用 Node.js 22.12 及以上版本。可在 [data/themes.json](../data/themes.json) 对照现有的肺经两指专题。

## 生成草稿并核对出处

```sh
npm run theme -- new ST36 foot-route
npm run theme -- check .work/themes/foot-route.json
```

第一步会在 `.work/themes` 创建一个文件，遇到同名文件会停止。可将 ST36 换成图谱内的其他经穴编号，第二个参数用小写字母开头，后面只写小写字母、数字和短横线。示例生成的内容如下。

```json
{
  "id": "foot-route",
  "title": "足三里和足阳明胃经",
  "intro": "沿足阳明胃经图示看循行顺序，再单独观察足三里的标记。位置仅为图解示意。",
  "credit": "观络项目 · 用既有图谱关系编排的示例",
  "license": "Apache-2.0",
  "review": "pending",
  "scenes": [
    {"key": "route:ST", "seconds": 14, "refs": ["G138"]},
    {"key": "point:ST36", "seconds": 6, "refs": ["G138"]}
  ]
}
```

`G138` 是当前项目登记的归属关系。点击专题中的「逐镜出处与编排署名」，核对条目与定位。它支持两者在图谱里的关联。空间位置、镜头方向和动画仍须独立复核。请勿把演示作为操作定位。

在草稿中修改标题、介绍和编排署名。请按实际来源填写 `credit` 与 `license`，只对你有权许可的文案和编排选择 `Apache-2.0`、`CC-BY-4.0` 或 `CC0-1.0`。资料与模型的许可和署名沿用原登记。每个新主题从 `pending` 开始，贡献者不代签专业复核。工具不能验证作者身份、版权归属或诊疗正确性。

## 编排与绑定

| 镜头示例 | 绑定方式 |
| --- | --- |
| `route:ST` | 提供以该经脉为一端的适用图谱关系。 |
| `point:ST36` | 关系的起点须为当前标记，终点须为其归属经脉。 |
| `fork:LU` | 当前仅有腕后支脉特写，必须同时引用分出和到达关系。 |
| `organ:lungs` | 使用已有解剖参照，可设 `view` 为 `auto`、`front`、`rear` 或 `side`。传统关联仅用来切换主题。 |
| `slice:lungs` | 请选择与器官对应的关系，可设 `axis` 为 `x`、`y` 或 `z`，只在已建模的表面裁切。 |

每条分镜 4 到 20 整秒，一个专题包含 1 到 6 镜。可按 [摘句目录](../src/readings.js) 增加可选的 `reading` 字段，取值如 `ST-surface`。补读支脉使用 `LU-fork`。无深部空间依据的条目不能绑定位镜头。单个镜头不能包含脚本、坐标、模型文件或任意外链。

## 生成独立预览

```sh
npm run theme -- pack .work/themes/foot-route.json
```

双击 `.work/themes/foot-route.html`。这份待审 HTML 含应用与新增草稿，可断网打开，项目的主题目录和常规构建输出保持原样。在「主题漫游 → 分镜专题」找到足三里专题，确认前一镜为胃经，后一镜为足三里，验证暂停、拖动、退出、重新打开和逐镜出处。用手机尺寸和桌面尺寸各看一次。

## 登记并打包

确认保留草稿后再执行下面的命令。第一条会更改 `data/themes.json`，先确认没有正在编辑的同名专题。

```sh
npm run theme -- add .work/themes/foot-route.json
npm run theme -- check
npm test
npm run build
node tests/themes.mjs
npm run build:site
npm run review
```

`dist/index.html` 是单文件版本，`release/site` 为静态 PWA 构建目录。重新打包不会自动发布。在合并请求附上主题 ID、署名依据、出处、界面截图和验证结果。保留待审标记，正式发布还要走[复核流程](review.md)。
