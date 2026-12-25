import test from 'node:test'
import assert from 'node:assert/strict'
import { handleProxyRequest, resolveAllowedOrigin } from '../proxy/core.mjs'
import cfWorker from '../proxy/cloudflare/worker.mjs'
import { OPTIONS as vercelOptions, POST as vercelPost } from '../proxy/vercel/api/v1/chat/completions.mjs'

const SECRET = 'sk-proxy-test-never-echo-55555'

test('resolveAllowedOrigin enforces allowlist and loopback defaults', () => {
  assert.equal(resolveAllowedOrigin('https://app.example', 'https://app.example,https://other.example'), 'https://app.example')
  assert.equal(resolveAllowedOrigin('https://evil.example', 'https://app.example'), null)
  assert.equal(resolveAllowedOrigin('https://any.example', '*'), '*')
  assert.equal(resolveAllowedOrigin('http://127.0.0.1:4196', ''), 'http://127.0.0.1:4196')
  assert.equal(resolveAllowedOrigin('https://evil.example', ''), null)
})

test('handleProxyRequest handles CORS preflight, auth, origin, size, and field allowlisting', async () => {
  const env = { ALLOWED_ORIGINS: 'https://atlas.example', UPSTREAM_BASE_URL: 'https://upstream.example' }

  // Disallowed origin -> 403
  const badOrigin = await handleProxyRequest(
    new Request('https://proxy.example/v1/chat/completions', { method: 'OPTIONS', headers: { Origin: 'https://evil.example' } }),
    env
  )
  assert.equal(badOrigin.status, 403)

  // Allowed preflight -> 204
  const preflight = await handleProxyRequest(
    new Request('https://proxy.example/v1/chat/completions', { method: 'OPTIONS', headers: { Origin: 'https://atlas.example' } }),
    env
  )
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('access-control-allow-origin'), 'https://atlas.example')

  // Wrong path / method
  assert.equal((await handleProxyRequest(new Request('https://proxy.example/other', { method: 'POST', headers: { Origin: 'https://atlas.example' } }), env)).status, 404)
  assert.equal((await handleProxyRequest(new Request('https://proxy.example/v1/chat/completions', { method: 'GET', headers: { Origin: 'https://atlas.example' } }), env)).status, 405)

  // Missing bearer -> 401
  const noAuth = await handleProxyRequest(
    new Request('https://proxy.example/v1/chat/completions', {
      method: 'POST',
      headers: { Origin: 'https://atlas.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'm', messages: [{ role: 'user', content: 'hi' }] })
    }),
    env
  )
  assert.equal(noAuth.status, 401)

  // Oversized body -> 413
  const tooBig = await handleProxyRequest(
    new Request('https://proxy.example/v1/chat/completions', {
      method: 'POST',
      headers: { Origin: 'https://atlas.example', 'Content-Type': 'application/json', Authorization: `Bearer ${SECRET}` },
      body: JSON.stringify({ model: 'm', messages: [{ role: 'user', content: 'x'.repeat(40000) }] })
    }),
    env
  )
  assert.equal(tooBig.status, 413)

  // Valid forward sanitizes fields, caps max_tokens, disables stream, and never echoes key on error
  let forwarded = null
  const okRes = await handleProxyRequest(
    new Request('https://proxy.example/v1/chat/completions', {
      method: 'POST',
      headers: { Origin: 'https://atlas.example', 'Content-Type': 'application/json', Authorization: `Bearer ${SECRET}` },
      body: JSON.stringify({
        model: 'deepseek-flash',
        messages: [{ role: 'user', content: 'hi' }],
        stream: true,
        max_tokens: 99999,
        extraDangerous: 'drop-me'
      })
    }),
    env,
    async (url, init) => {
      forwarded = { url, headers: init.headers, body: JSON.parse(init.body) }
      return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }), { status: 200 })
    }
  )
  assert.equal(okRes.status, 200)
  assert.equal(forwarded.url, 'https://upstream.example/v1/chat/completions')
  assert.equal(forwarded.headers.Authorization, `Bearer ${SECRET}`)
  assert.equal(forwarded.body.stream, false)
  assert.equal(forwarded.body.max_tokens, 1024)
  assert.equal(forwarded.body.extraDangerous, undefined)

  const errRes = await handleProxyRequest(
    new Request('https://proxy.example/v1/chat/completions', {
      method: 'POST',
      headers: { Origin: 'https://atlas.example', 'Content-Type': 'application/json', Authorization: `Bearer ${SECRET}` },
      body: JSON.stringify({ model: 'm', messages: [{ role: 'user', content: 'hi' }] })
    }),
    env,
    async () => { throw new Error(`leak ${SECRET}`) }
  )
  assert.equal(errRes.status, 502)
  assert.equal((await errRes.text()).includes(SECRET), false)
})

test('Cloudflare Worker and Vercel Function adapters export valid handler signatures', async () => {
  const cfRes = await cfWorker.fetch(
    new Request('https://worker.example/v1/chat/completions', { method: 'OPTIONS', headers: { Origin: 'http://127.0.0.1:4196' } }),
    { ALLOWED_ORIGINS: 'http://127.0.0.1:4196' }
  )
  assert.equal(cfRes.status, 204)

  const vOpt = await vercelOptions(
    new Request('https://vercel.example/v1/chat/completions', { method: 'OPTIONS', headers: { Origin: 'http://127.0.0.1:4196' } })
  )
  assert.equal(vOpt.status, 204)

  const vPost = await vercelPost(
    new Request('https://vercel.example/v1/chat/completions', { method: 'POST', headers: { Origin: 'http://127.0.0.1:4196' } })
  )
  assert.equal(vPost.status, 401)
})
