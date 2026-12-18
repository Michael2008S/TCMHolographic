# 动态人体与 AI 分镜

- 首页可暂停呼吸和心跳，点 1× 切换半速。动画节奏为示意。启用系统「减少动态效果」时默认暂停。
- 进入「胸腔」等部位，在信息面板点「局部剖面」，选择切面方向，拖动切入滑块。切缘以金色标记。模型只包含已建模表面，空白处不表示真实空腔。
- 经脉页可开启与脏腑的同色光带联动，拖动循行进度可逐帧看。只为资料中已有网格的十条经脉提供联动。心包经、三焦经、任督两脉保留循行。关联仅供传统理论对照。
- 打开「图谱问答」，输入「先看肺部，再看剖面，最后沿肺经漫游」，或问「中府属于哪条经」后追问「演示一下」。点击「播放三维演示」确认分镜，可暂停、跳步和退出。一次最多六个镜头。
- 默认使用本地词表、规则和图谱，可离线使用。可选模型仅为已识别主题编排镜头、视角和时长，问答和依据仍取自待审图谱。请勿输入个人病情或身份信息。

## 在本机服务中启用可选编排

在源码目录使用 Node.js 24 运行 `npm ci` 和 `npm run build`。然后按下文配置并启动。打开[本机页面](http://127.0.0.1:4176/)，在支持三维演示的答复里展开「可选模型编排」。直接打开 HTML 或使用静态 PWA 仅有本机规则。修改环境变量后请重启服务并刷新。

## DeepSeek

通过密钥管理工具向本机服务进程注入 `DEEPSEEK_API_KEY`。例如在 macOS 的 zsh 终端可用以下命令，密钥不回显，退出子 shell 后不保留在父 shell 中。

```zsh
(
  read -rs 'DEEPSEEK_API_KEY?请输入 DeepSeek API 密钥 '
  echo
  export DEEPSEEK_API_KEY
  npm start
)
```

默认 `deepseek-flash`，也可设置 `GUANLUO_DEEPSEEK_MODEL=deepseek-v4-pro`。见 [DeepSeek API](https://api-docs.deepseek.com/)。密钥只供本机服务使用，不要写入网页、源码、公开站点或截图。

每次点击「同意并用 DeepSeek 编排」才请求云端，可能计费。发送系统指令、候选镜头名称、编号、顺序和是否必选。名称会透露所选主题。不会发送问题原文、聊天历史、音频或学习记录。请求失败、超时或返回的分镜未通过校验时仍可使用原方案。恢复本机方案或关闭对话可停止等待，已经发出的请求可能产生费用。

## Ollama

先启动本机 Ollama，用 `ollama list` 确认已安装的 GGUF 模型名。建议先按 [Ollama 官方说明](https://docs.ollama.com/faq) 禁用云功能并重新启动 Ollama。以下示例请换成实际模型名。

```zsh
GUANLUO_OLLAMA_MODEL=qwen2.5:7b npm start
```

点击「用 Ollama 编排」。服务会检查本机 [模型列表](https://docs.ollama.com/api/tags)，再通过 [聊天接口](https://docs.ollama.com/api/chat) 发送候选镜头。仅连接 127.0.0.1 的 11434 端口，不拉取模型。拒绝标有 cloud 的名称、带远程标记或未匹配到已下载 GGUF 的条目。请使用可信的本地服务和模型。

两种配置可同时启用，分别按按钮请求，失败后不会改用另一服务。若 30 秒内未完成或输出不符合分镜格式，将保留本机规则方案。先确认服务地址、模型名称和模型的 JSON 输出能力。退出终端中的服务可按 Ctrl+C。

### 验证本机 Ollama 分镜

Ollama 请求使用[结构化输出](https://docs.ollama.com/capabilities/structured-outputs)。必选镜头及顺序由程序固定。模型按镜头类型选择时长、观察角度或切面，最多补充一个相关镜头。服务和浏览器都会校验。无法遵守格式时，可以直接播放离线分镜。

源码使用者安装好 Chrome、项目开发依赖、本机 Ollama 服务和 GGUF 模型后，可在仓库根目录运行以下命令。请把模型名换成 `ollama list` 显示的本机名称。

```sh
npm run build
GUANLUO_OLLAMA_MODEL=qwen3:0.6b node tests/ollama-real.mjs
```

这项测试在 4198 端口临时启动本机服务，通过手机尺寸的 Chrome 依次测试四组预设问题，核对候选编号、模型返回结果、进度和逐镜切换。测试子进程不接收 DeepSeek 密钥。不会拉取权重或请求麦克风。项目内已有的 GGUF 也可以按 [Ollama 导入说明](https://docs.ollama.com/import) 登记为本机模型。
