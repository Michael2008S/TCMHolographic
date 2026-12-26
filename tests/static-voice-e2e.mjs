// Pure-static browser verification for Layer 1 (browser neural voice opt-in +
// TCM pronunciation + prosody) and Layer 2 (lazy on-demand pre-baked MP3 clips
// with Service Worker offline cache & instant Layer 1 fallback).
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { serve } from '../tools/pwa-server.mjs'
import {chromium} from './chrome.mjs'
import { lookupStaticClip } from '../src/staticSpeech.js'

await mkdir('.work', { recursive: true })
const profileDir = await mkdtemp('.work/static-voice-')
const loopback = serve(new URL('../release/pwa/', import.meta.url), 0)
let context

try {
  await once(loopback, 'listening')
  const base = 'http://127.0.0.1:' + loopback.address().port + '/'
  context = await chromium.launchPersistentContext(profileDir, {
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--disable-background-networking']
  })
  await context.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.fallback() : r.abort())

  const page = context.pages()[0]
  const pageErrors = []
  const audioRequests = []
  page.on('pageerror', e => pageErrors.push(e.message))
  page.on('response', res => {
    const url = res.url()
    if (/\/tts-[0-9a-f]{16}\.mp3$/.test(url)) {
      audioRequests.push({
        path: new URL(url).pathname,
        status: res.status(),
        contentType: res.headers()['content-type'] || '',
        fromSW: res.fromServiceWorker()
      })
    }
  })

  // Inject an observer wrapper on AudioContext so headless playback finishes deterministically
  // while STILL exercising real fetch() + real MP3 decodeAudioData()!
  await page.addInitScript(() => {
    window.__GUANLUO_FORCE_STATIC_SPEECH__ = true
    window.__spokenLog = []
    window.__decodedClips = 0
    const OrigAudioCtx = window.AudioContext || window.webkitAudioContext
    if (OrigAudioCtx) {
      const origDecode = OrigAudioCtx.prototype.decodeAudioData
      OrigAudioCtx.prototype.decodeAudioData = async function (...args) {
        const buf = await origDecode.apply(this, args)
        window.__decodedClips++
        return buf
      }
      const origCreate = OrigAudioCtx.prototype.createBufferSource
      OrigAudioCtx.prototype.createBufferSource = function () {
        const node = origCreate.call(this)
        node.start = function () {
          setTimeout(() => { if (typeof node.onended === 'function') node.onended() }, 120)
        }
        node.stop = function () {}
        return node
      }
    }
    const synth = new EventTarget()
    Object.assign(synth, {
      speaking: false,
      pending: false,
      getVoices: () => [],
      cancel() { this.speaking = false; window.__spokenLog.push('cancel') },
      speak(u) { window.__spokenLog.push({ text: u.text, rate: u.rate, pitch: u.pitch, lang: u.lang }) }
    })
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; this.rate = 1; this.pitch = 1 } }
  })

  // 1. First paint must issue ZERO /tts-*.mp3 requests.
  await page.goto(base)
  await page.waitForSelector('#loading', { state: 'hidden', timeout: 30000 })
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 })
  assert.equal(audioRequests.length, 0, 'first screen should not fetch any static TTS clips')

  // 2. Agent-First mode: toggle natural voice, open classics drawer, speak pre-baked clip even with 0 system voices!
  await page.click('#agentModeToggle')
  await page.waitForSelector('#agentFirstRoot', { state: 'visible' })
  assert.equal(await page.getAttribute('#agentNeuralVoiceBtn', 'aria-pressed'), 'false')
  await page.click('#agentNeuralVoiceBtn')
  assert.equal(await page.getAttribute('#agentNeuralVoiceBtn', 'aria-pressed'), 'true')
  assert.equal(await page.evaluate(() => localStorage.getItem('guanluo.voice.browserNeural.v1')), '1')

  await page.fill('#agentIntentInput', '查原文')
  await page.click('#agentIntentSend')
  await page.waitForSelector('#agentEvidenceDrawer', { state: 'visible' })
  await page.click('#agentSpeakBtn')
  await page.waitForFunction(() => window.__decodedClips >= 1, null, { timeout: 15000 })
  assert.ok(audioRequests.length >= 1, 'expected lazy static MP3 request from #agentSpeakBtn')
  assert.equal(audioRequests[0].status, 200)
  assert.match(audioRequests[0].contentType, /audio\/mpeg/)

  // Wait for Service Worker audio cache to populate
  await page.waitForTimeout(400)
  const audioCacheKeys = await page.evaluate(async () => {
    const keys = await caches.keys()
    const audioKey = keys.find(k => k.startsWith('guanluo-audio:'))
    if (!audioKey) return []
    const cache = await caches.open(audioKey)
    return (await cache.keys()).map(r => new URL(r.url).pathname)
  })
  assert.ok(audioCacheKeys.length >= 1, 'expected Service Worker guanluo-audio cache to store played MP3')
  const cachedClipPath = audioCacheKeys[0]

  // 3. Offline replay of the cached static MP3 must succeed from Service Worker.
  await context.setOffline(true)
  const offlineStatus = await page.evaluate(async path => {
    const res = await fetch('.' + path)
    const buf = await res.arrayBuffer()
    return { status: res.status, bytes: buf.byteLength, type: res.headers.get('content-type') || '' }
  }, cachedClipPath)
  assert.equal(offlineStatus.status, 200)
  assert.ok(offlineStatus.bytes > 256)
  assert.match(offlineStatus.type, /audio\/mpeg/)
  await context.setOffline(false)

  // 4a. Privacy gate: non-public statusLine must NOT use remote neural voice when no local voice exists.
  await page.evaluate(() => {
    window.speechSynthesis.getVoices = () => [
      { name: 'Microsoft Xiaoxiao Online (Natural)', lang: 'zh-CN', localService: false, voiceURI: 'ms-xx' }
    ]
    document.getElementById('agentEvidenceDrawer').hidden = true
    document.getElementById('agentStatusLine').textContent = '请对照肺俞、阴郄、少商、白术和膻中。'
  })
  // Stop previous playback if still active before starting new utterance
  if (await page.getAttribute('#agentSpeakBtn', 'aria-pressed') === 'true') await page.click('#agentSpeakBtn')
  await page.click('#agentSpeakBtn')
  await page.waitForTimeout(200)
  const remoteOnPrivate = await page.evaluate(() => window.__spokenLog.filter(x => x && typeof x === 'object'))
  assert.equal(remoteOnPrivate.length, 0, 'private statusLine must never use remote neural voice')

  // 4b. Layer 1 fallback with a local voice applies TCM pronunciation without mutating caption text.
  await page.evaluate(() => {
    window.__spokenLog = []
    window.speechSynthesis.getVoices = () => [
      { name: 'Tingting', lang: 'zh-CN', localService: true, default: true, voiceURI: 'local-tt' }
    ]
    document.getElementById('agentStatusLine').textContent = '请对照肺俞、阴郄、少商、白术和膻中。'
  })
  await page.click('#agentSpeakBtn')
  await page.waitForFunction(() => window.__spokenLog.some(x => x && typeof x === 'object'), null, { timeout: 10000 })
  const fallbackEntry = await page.evaluate(() => window.__spokenLog.find(x => x && typeof x === 'object'))
  assert.equal(fallbackEntry.text, '请对照肺树、阴细、哨商、白竹和旦中。')
  assert.equal(await page.innerText('#agentStatusLine'), '正在朗读当前内容…')

  // 4c. Display-vs-spoken separation on a public drawer quote containing polyphonic TCM terms.
  await page.evaluate(() => {
    window.__spokenLog = []
    window.speechSynthesis.getVoices = () => [
      { name: 'Microsoft Xiaoxiao Online (Natural)', lang: 'zh-CN', localService: false, voiceURI: 'ms-xx' }
    ]
    const drawer = document.getElementById('agentEvidenceDrawer')
    const item = drawer.querySelector('.agentEvidenceItem')
    const bq = item.querySelector('blockquote')
    bq.textContent = '肺俞与少商同察，膻中配白术。'
    drawer.hidden = false
  })
  if (await page.getAttribute('#agentSpeakBtn', 'aria-pressed') === 'true') await page.click('#agentSpeakBtn')
  await page.click('#agentSpeakBtn')
  await page.waitForFunction(() => window.__spokenLog.some(x => x && typeof x === 'object'), null, { timeout: 10000 })
  const publicNeuralEntry = await page.evaluate(() => window.__spokenLog.find(x => x && typeof x === 'object'))
  assert.equal(publicNeuralEntry.text, '肺树与哨商同察，旦中配白竹。')
  assert.equal(await page.innerText('#agentEvidenceDrawer .agentEvidenceItem blockquote'), '肺俞与少商同察，膻中配白术。')

  // Stop speech cleanly and check manifest contains Lung classic quote
  const classicClip = lookupStaticClip('zh-Hant', '循魚際，出大指之端')
  assert.ok(classicClip, 'manifest must contain Lung classic quote')
  await page.click('#agentExitMode')
  assert.deepEqual(pageErrors, [], 'unexpected page errors: ' + pageErrors.join('; '))

  console.log('static-voice-e2e: PASS', JSON.stringify({
    audioRequests: audioRequests.length,
    decodedClips: await page.evaluate(() => window.__decodedClips),
    cachedClips: audioCacheKeys.length
  }))
} finally {
  await context?.close()
  loopback.close()
  loopback.closeAllConnections?.()
  await rm(profileDir, { recursive: true, force: true })
}
