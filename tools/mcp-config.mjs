#!/usr/bin/env node
// Generate external MCP client configuration snippets for GuanLuo.
// NEVER reads or embeds any real bridge token or API key.
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const defaultRoot = fileURLToPath(new URL('..', import.meta.url))

export function generateClientConfig({ client = 'claude', port = 4176, projectRoot = defaultRoot } = {}) {
  const numPort = Number(port)
  if (!Number.isInteger(numPort) || numPort < 1 || numPort > 65535) {
    throw new Error('端口号须为 1 至 65535 的整数。')
  }
  const baseUrl = `http://127.0.0.1:${numPort}`
  if (client === 'http') {
    return {
      transport: 'streamable-http',
      url: `${baseUrl}/mcp`,
      headers: {
        Authorization: 'Bearer ${GUANLUO_BRIDGE_TOKEN}'
      },
      startCommand: `GUANLUO_PORT=${numPort} node ${resolve(projectRoot, 'tools/serve.mjs')} --enable-agent-bridge`,
      tokenFile: resolve(projectRoot, '.work/agent-bridge.token'),
      note: '启动服务后，请从本机 0600 令牌文件读取 GUANLUO_BRIDGE_TOKEN，勿写入代码库或公开日志。'
    }
  }
  if (client === 'claude' || client === 'cursor') {
    return {
      mcpServers: {
        guanluo: {
          command: 'node',
          args: [resolve(projectRoot, 'tools/mcp-server.mjs')],
          env: {
            GUANLUO_BRIDGE_URL: baseUrl,
            GUANLUO_BRIDGE_TOKEN: '<paste from .work/agent-bridge.token>'
          }
        }
      }
    }
  }
  throw new Error(`不支持的客户端类型: ${client}（可选: claude | cursor | http）`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2)
  const ci = args.indexOf('--client')
  const pi = args.indexOf('--port')
  const client = ci >= 0 ? args[ci + 1] : 'claude'
  const port = pi >= 0 ? Number(args[pi + 1]) : 4176
  console.log(JSON.stringify(generateClientConfig({ client, port }), null, 2))
}
