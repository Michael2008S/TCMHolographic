# 授权范围与第三方材料

[Apache-2.0](./LICENSE) 适用于本仓库有权授权的原创软件代码，包括显示、检索、构建逻辑和测试。许可不改变第三方材料的权利。文字、图谱条目、模型、截图、题库和整理的课程资料（包括嵌在代码中的内容）不随代码统一授权。内容贡献者请分开提交来源与授权依据。公开分发前应逐项确认授权，无法确认的材料先排除。

| 组件 | 来源、许可及改动 |
| --- | --- |
| 体表网格 | [MakeHuman base.obj](https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj) 文件头标注 CC0。项目对模型进行适配并叠加经络。保留来源记录，核对所用版本 |
| 解剖 | BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. [署名要求](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。从 PART-OF、IS-A 4.0 网格选取结构，经简化、配准、变形、合并及法线重算。肺轮廓为估算示意 |
| Three.js、ws | [Three.js](https://github.com/mrdoob/three.js/blob/r170/LICENSE) 和 [ws](https://github.com/websockets/ws/blob/master/LICENSE) 使用 MIT 许可。Three.js 声明嵌在离线页中 |
| 桌面版 | [Electron](https://github.com/electron/electron) 及 Chromium 许可随运行时提供。另附应用依赖许可清单 |
| 本机中文语音 | [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) 与 [Kokoro-82M v1.1 中文模型](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) 标注 Apache-2.0，模型由用户选择下载 [sherpa-onnx INT8 版本](https://k2-fsa.github.io/sherpa/onnx/tts/pretrained_models/kokoro.html)。仅解压模型、中文词典、数字规则、音色、词元表及随包说明和许可。未将权重放入源码或安装包。原生组件包含 [ONNX Runtime](https://github.com/microsoft/onnxruntime)，公开发行前仍需复核随附依赖和声明。 |
| 本机推理 | [node-llama-cpp](https://github.com/withcatai/node-llama-cpp) 与 [llama.cpp](https://github.com/ggml-org/llama.cpp) 保留各自的许可与声明。可选 [Qwen3-0.6B-GGUF](https://huggingface.co/Qwen/Qwen3-0.6B-GGUF) 模型卡标注 Apache-2.0，安装包不内置权重。外部模型的使用受各自条款约束 |
| 课程与图谱 | [讲稿与题库](./课堂讲稿复核清单.md)和[病机与图谱](./病机与图谱复核清单.md)中列有引用出处。来源引用、分发许可、医学复核及三维位置审核须分别记录 |

请勿从经络示意、动画、关联路径或模型输出推断个人诊断、药物体内分布、处方、针刺或定位。
