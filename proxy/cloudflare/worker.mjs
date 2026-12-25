// Stateless Cloudflare Worker CORS relay for GuanLuo public BYOK.
import { handleProxyRequest } from '../core.mjs'

export default {
  async fetch(request, env) {
    return handleProxyRequest(request, env)
  }
}
