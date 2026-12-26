import {mobileCache,matches} from './mobileCache.js'
import staticAudioManifest from './staticAudioManifest.json' with { type: 'json' }

export const BROWSER_NEURAL_VOICE_KEY = 'guanluo.voice.browserNeural.v1'
export const STATIC_CLIPS_PREF_KEY = 'guanluo.voice.staticClips.v1'
export const STATIC_AUDIO_FILE_RE = /^tts-([0-9a-f]{16})\.mp3$/

// Pure JS SHA-256 so static clip lookup is synchronous and byte-identical in
// Node build scripts and every browser without requiring async crypto.subtle.
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
])
const UTF8 = new TextEncoder()

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n))
}

export function sha256Hex12(input) {
  const bytes = UTF8.encode(String(input))
  const bitLen = bytes.length * 8
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(bytes)
  padded[bytes.length] = 0x80
  const view = new DataView(padded.buffer)
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false)
  view.setUint32(paddedLen - 4, bitLen >>> 0, false)

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19
  const w = new Uint32Array(64)

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) >>> 0
      h = g; g = f; f = e; e = (d + temp1) >>> 0
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0
  }
  const hex = n => n.toString(16).padStart(8, '0')
  return (hex(h0) + hex(h1)).slice(0, 12)
}

export function normalizeSpeechLanguage(language = 'zh-CN') {
  if (language === 'en' || /^en(?:[-_]|$)/i.test(language)) return 'en'
  if (language === 'zh-Hant' || /(?:Hant|TW|HK|MO|yue)/i.test(language)) return 'zh-Hant'
  return 'zh-CN'
}

export function staticClipKey(language, atomicSentence) {
  const normLang = normalizeSpeechLanguage(language)
  const clean = String(atomicSentence || '').trim()
  return sha256Hex12(normLang + '\n' + clean)
}

export function lookupStaticClip(language, atomicSentence, manifest = staticAudioManifest) {
  const clean = String(atomicSentence || '').trim()
  if (!clean || !manifest || typeof manifest !== 'object') return null
  const primary = normalizeSpeechLanguage(language)
  const candidates = [primary]
  if (/\p{Script=Han}/u.test(clean)) {
    if (!candidates.includes('zh-Hant')) candidates.push('zh-Hant')
    if (!candidates.includes('zh-CN')) candidates.push('zh-CN')
  }
  for (const lang of candidates) {
    const hash = manifest[staticClipKey(lang, clean)]
    if (typeof hash === 'string' && /^[0-9a-f]{16}$/.test(hash)) {
      return './tts-' + hash + '.mp3'
    }
  }
  return null
}

function getStorage(storage) {
  if (storage !== undefined) return storage
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

export function isBrowserNeuralVoiceEnabled(storage) {
  try {
    const store = getStorage(storage)
    return store?.getItem(BROWSER_NEURAL_VOICE_KEY) === '1'
  } catch {
    return false
  }
}

export function setBrowserNeuralVoiceEnabled(on, storage) {
  const enabled = Boolean(on)
  try {
    const store = getStorage(storage)
    if (store) {
      if (enabled) store.setItem(BROWSER_NEURAL_VOICE_KEY, '1')
      else store.removeItem(BROWSER_NEURAL_VOICE_KEY)
    }
  } catch { /* ignore storage errors */ }
  if (typeof document !== 'undefined' && typeof CustomEvent === 'function') {
    document.dispatchEvent(new CustomEvent('guanluo:voice-prefs', { detail: { browserNeural: enabled } }))
  }
  return enabled
}

export function isStaticClipsEnabled(storage) {
  try {
    const store = getStorage(storage)
    return store?.getItem(STATIC_CLIPS_PREF_KEY) !== '0'
  } catch {
    return true
  }
}

// Detect real browser SpeechSynthesis versus unit/E2E mocked constructors.
export function isNativeSpeechSynthesis() {
  if (typeof window === 'undefined') return false
  if (window.__GUANLUO_FORCE_STATIC_SPEECH__ === true) return true
  if (window.__GUANLUO_FORCE_STATIC_SPEECH__ === false) return false
  if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return false
  try {
    return /\[native code\]/.test(Function.prototype.toString.call(window.SpeechSynthesisUtterance))
  } catch {
    return false
  }
}

const NEURAL_NAME_RE = /Online \(Natural\)|\bNatural\b|Xiaoxiao|Yunxi|Yunjian|Xiaoyi|HsiaoChen|HsiaoYu|HiuGaai|HiuMaan|WanLung|Aria|Jenny|Guy/i
const PREMIUM_NAME_RE = /Siri|Premium|Enhanced|Neural|高品质|增强|自然|神经/i
const GOOGLE_NAME_RE = /^Google\s/i
const NOVELTY_NAME_RE = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i

function staticVoiceRank(v, language, allowBrowserNeural) {
  const name = v.name || ''
  const regional = language === 'en'
    ? /^(?:en-US|en-GB)$/i
    : language === 'zh-Hant'
      ? /TW|HK|MO|Hant|yue/i
      : /CN|Hans/i
  if (!allowBrowserNeural) {
    const quality = /premium|enhanced|neural|natural|高品质|增强|自然|神经/i.test(name)
    const character = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i.test(name)
    return (regional.test(v.lang) ? 100 : 0) + (quality ? 30 : 0) + (character ? -20 : 0) + (v.default ? 5 : 0)
  }
  return (
    (regional.test(v.lang) ? 100 : 0) +
    (NEURAL_NAME_RE.test(name) ? 65 : 0) +
    (PREMIUM_NAME_RE.test(name) ? 45 : 0) +
    (GOOGLE_NAME_RE.test(name) ? 35 : 0) +
    (v.localService ? 5 : 0) +
    (v.default ? 3 : 0) +
    (NOVELTY_NAME_RE.test(name) ? -40 : 0)
  )
}

export function selectVoices(list, language = 'zh-CN', { allowBrowserNeural = false } = {}) {
  if (!Array.isArray(list)) return []
  const normLang = normalizeSpeechLanguage(language)
  const supported = normLang === 'en' ? /^en(?:[-_]|$)/i : /^zh(?:[-_]|$)/i
  return list
    .filter(v => v && supported.test(v.lang) && (allowBrowserNeural || v.localService))
    .sort((a, b) => staticVoiceRank(b, normLang, allowBrowserNeural) - staticVoiceRank(a, normLang, allowBrowserNeural))
}

const ZH_PRONUNCIATION_RULES = [
  [/(肺|心|肝|脾|肾|腎|胃|胆|膽|膀胱|三焦|大肠|大腸|小肠|小腸|厥阴|厥陰|督|膈|关元|關元|气海|氣海|中膂|白环|白環|腰|肩外|肩中|膏肓|背)俞(穴?)/g, '$1树$2'],
  [/(阴|陰|浮|温|溫|委|梁|孔)郄/g, '$1细'],
  [/郄(门|門|穴|上)/g, '细$1'],
  [/少(商|海|府|冲|衝|泽|澤)/g, '哨$1'],
  [/膻中/g, '旦中'],
  [/(白|苍|蒼|莪)术/g, '$1竹'],
  [/大椎/g, '大追'],
  [/(神|巨)(阙|闕)/g, '$1确'],
  [/(龈|齦)交/g, '银交'],
  [/(攒|攢)竹/g, '篡竹'],
  [/桔梗/g, '结梗'],
  [/薄荷/g, '泊贺'],
  [/(逍遥|逍遙|银翘|銀翹|四逆|玉屏风|玉屏風|五苓|平胃)散/g, '$1伞'],
  [/(目内|目內|目锐|目銳)(眦|眥)/g, '$1字'],
  [/足跗/g, '足夫'],
  [/地坼/g, '地彻'],
  [/蕃秀/g, '凡秀'],
  [/被(髮|发)/g, '披发']
]

const EN_HAN_TERMS = [
  ['起於大指之端', ' qi yu da zhi zhi duan '],
  ['循魚際，出大指之端', ' xun yu ji, chu da zhi zhi duan '],
  ['魚際', ' yu ji '],
  ['鱼际', ' yu ji '],
  ['大指', ' da zhi '],
  ['小指', ' xiao zhi '],
  ['蕃秀', ' fan xiu '],
  ['華實', ' hua shi '],
  ['容平', ' rong ping '],
  ['發', ' fa '],
  ['生', ' sheng '],
  ['榮', ' rong '],
  ['急', ' ji '],
  ['明', ' ming '],
  ['藏', ' cang '],
  ['冰', ' bing '],
  ['坼', ' che '],
  ['俱', ' ju '],
  ['形', ' xing '],
  ['神', ' shen '],
  ['緩', ' huan '],
  ['足', ' zu '],
  ['手', ' shou ']
]

// Display-vs-spoken separation: feed the returned string ONLY to speech
// synthesis engines, never mutate rendered captions or transcripts.
export function applyTcmPronunciation(text, language = 'zh-CN') {
  let out = String(text || '')
  const normLang = normalizeSpeechLanguage(language)
  if (normLang === 'en') {
    for (const [han, pinyin] of EN_HAN_TERMS) out = out.replaceAll(han, pinyin)
    out = out
      .replace(/\bLU(\d+)\b/g, 'L U $1')
      .replace(/\bLI(\d+)\b/g, 'L I $1')
      .replace(/\s*→\s*/g, ' to ')
      .replace(/\s*·\s*/g, ', ')
      .replace(/\s{2,}/g, ' ')
      .trim()
    return out
  }
  for (const [re, repl] of ZH_PRONUNCIATION_RULES) out = out.replace(re, repl)
  return out
}

const CLASSICAL_MARKER_RE = /《(?:灵枢|靈樞|素问|素問|黄帝内经|黃帝內經)|此謂(?:發陳|蕃秀|容平|閉藏)|(?:手|足)(?:太陰|少陰|厥陰|陽明|太陽|少陽)之脈|循魚際|出大指之端|從腕後|起於(?:大指|小指|目)|出合谷兩骨之間|上循足跗|下循鼻外|斜走足心|被髮緩形|形與神俱|天地俱生|天地氣交|天氣以急|地氣以明|水冰地坼|無擾乎陽/u
const VERNACULAR_QUOTE_RE = /(?:经文|經文|原文|原句|这段|這段|这里|這裡|提到|请对照|請對照|说|說|读|讀)[^。！？]*[“「][^”」]+[”」]/u

export function detectClassicalSegment(text, { isClassical = false } = {}) {
  const s = String(text || '').trim()
  if (isClassical) return 'classical'
  if (!s) return 'vernacular'
  if (CLASSICAL_MARKER_RE.test(s)) {
    if (VERNACULAR_QUOTE_RE.test(s) || /^(?:先|请|請|这里|這裡|段名|这一|這一|我们|我們|对照|對照|经文|經文)/u.test(s)) {
      return 'quoted'
    }
    return 'classical'
  }
  if (VERNACULAR_QUOTE_RE.test(s)) return 'quoted'
  return 'vernacular'
}

function baseVernacularPhrasing(line, rate = 1, sectionEnd = false) {
  const text = String(line || '')
    .replace(/^先看图谱中的记录。$/, '我们先来看看图谱。')
    .replace(/^观察方向，(.+)走向(.+)。$/, '先看方向，从$1走向$2。')
    .replace(/^这一课从(.+)出发。$/, '这节课，我们从$1说起。')
    .replace(/^(按图中编号依次读作|最后两穴依次为)/, '$1，')
    .replace(/的组成栏列有/, '的组成栏里，列有')
    .replace(/(厦大方论|北中医)/g, s => s === '厦大方论' ? '厦门大学的方论' : '北京中医药大学')
    .replace(/\s*→\s*/g, '，再到')
    .replace(/\s*·\s*/g, '，')
    .replace(/([一-龥])（([^（）]+)）/g, '$1，$2，')
    .replace(/，([，。！？])/g, '$1')
  const question = /[？?]$/.test(text)
  const list = (text.match(/、/g) || []).length >= 2
  const tempo = list ? 0.89 : question ? 0.93 : text.length > 22 ? 0.95 : 0.98
  const gap = question ? 510 : sectionEnd ? 350 : list ? 260 : text.length > 16 ? 195 : 125
  return { text, rate: Math.round(rate * tempo * 100) / 100, pause: Math.round(gap / rate) }
}

const clampPause = ms => Math.min(650, Math.max(120, Math.round(ms)))
const clampRate = r => Math.round(Math.max(0.68, Math.min(1.5, r)) * 100) / 100

export function formatSpokenSegment(line, { language = 'zh-CN', rate = 1, sectionEnd = false, isClassical = false } = {}) {
  const safeRate = Number.isFinite(Number(rate)) && Number(rate) > 0 ? Number(rate) : 1
  const normLang = normalizeSpeechLanguage(language)
  const raw = String(line || '').trim()
  if (normLang === 'en') {
    const question = /\?$/.test(raw)
    const text = applyTcmPronunciation(raw, 'en')
    return {
      text,
      rate: clampRate(safeRate * (question ? 0.96 : 1)),
      pitch: 1.0,
      pause: clampPause((question ? 360 : sectionEnd ? 340 : 240) / safeRate),
      style: 'en'
    }
  }
  const style = detectClassicalSegment(raw, { isClassical })
  if (style === 'classical') {
    const clean = raw
      .replace(/\s*·\s*/g, '，')
      .replace(/\s*→\s*/g, '，')
      .replace(/，([，。！？])/g, '$1')
    return {
      text: applyTcmPronunciation(clean, normLang),
      rate: clampRate(safeRate * 0.88),
      pitch: 0.95,
      pause: clampPause(420 / safeRate),
      style
    }
  }
  if (style === 'quoted') {
    const withBreath = raw
      .replace(/(说|說|读|讀|原句|提到)([“「])/g, '$1，$2')
      .replace(/([”」])([^，。！？；：、\s])/g, '$1，$2')
      .replace(/\s*·\s*/g, '，')
      .replace(/\s*→\s*/g, '，再到')
      .replace(/，([，。！？])/g, '$1')
    return {
      text: applyTcmPronunciation(withBreath, normLang),
      rate: clampRate(safeRate * 0.93),
      pitch: 0.98,
      pause: clampPause(310 / safeRate),
      style
    }
  }
  const phrased = baseVernacularPhrasing(raw, safeRate, sectionEnd)
  return {
    text: applyTcmPronunciation(phrased.text, normLang),
    rate: clampRate(phrased.rate),
    pitch: 1.0,
    pause: clampPause(phrased.pause),
    style
  }
}

const audio=mobileCache('speech',6*1024*1024)
async function readMobileClip(url,signal){
 const digest=STATIC_AUDIO_FILE_RE.exec(url.slice(2))?.[1]
 if(!digest)throw Error('Invalid recording')
 const hit=await audio.read(url,digest)
 signal.throwIfAborted()
 if(hit)return hit
 const bytes=await downloadClip(url,signal,digest)
 // decodeAudioData may detach the buffer. Retain a distinct copy for storage.
 void audio.write(url,bytes.slice(0))
 return bytes
}
// Bound both response headers and body. A stalled cache lookup or decoder is
// bounded separately by the player.
async function downloadClip(url,signal,digest){
 for(let attempt=0;attempt<2;attempt++){
   signal.throwIfAborted()
   const request=new AbortController()
   const cancel=()=>request.abort()
   signal.addEventListener('abort',cancel,{once:true})
   const timer=setTimeout(cancel,2400)
   try{
     const response=await fetch(url,{signal:request.signal,redirect:'error',
       cache:attempt?'reload':'default'})
     if(!response.ok)throw Error('Audio '+response.status)
     const bytes=await response.arrayBuffer()
     if(!await matches(bytes,digest))throw Error('Audio integrity')
     signal.throwIfAborted()
     return bytes
   }catch(error){
     if(attempt||signal.aborted)throw error
   }finally{
     clearTimeout(timer)
     signal.removeEventListener('abort',cancel)
   }
 }
}

async function fetchRecording(url, signal) {
  if (globalThis.document?.documentElement?.hasAttribute?.('data-guide-popup')) return readMobileClip(url,signal)
  const res = await fetch(url, { signal })
  if (!res.ok) throw Error('static audio ' + res.status)
  return res.arrayBuffer()
}

export function createStaticClipPlayer({readClip = fetchRecording} = {}) {
  let context = null
  let source = null
  let controller = null
  const cache = new Map()
  const inflight = new Map()

  function supported() {
    if (typeof window === 'undefined' || typeof fetch !== 'function') return false
    if (!isStaticClipsEnabled()) return false
    const proto = typeof location !== 'undefined' ? location.protocol : ''
    if (proto !== 'http:' && proto !== 'https:') return false
    return typeof (window.AudioContext || window.webkitAudioContext) === 'function'
  }

  function ensureContext() {
    if (!context) {
      const Ctx = window.AudioContext || window.webkitAudioContext
      context = new Ctx()
    }
    return context
  }

  function stop() {
    if (controller) {
      controller.abort()
      controller = null
    }
    if (source) {
      try {
        source.onended = null
        source.stop()
        source.disconnect()
      } catch { /* ignore already stopped source */ }
      source = null
    }
  }

  async function loadBuffer(url, signal) {
    if (cache.has(url)) {
      const buf = cache.get(url)
      cache.delete(url)
      cache.set(url, buf)
      return buf
    }
    const ctx = ensureContext()
    let pending = inflight.get(url)
    if (!pending) {
      pending = (async () => {
        const bytes = await readClip(url, signal)
        const decoded = await ctx.decodeAudioData(bytes)
        if (cache.size >= 24) cache.delete(cache.keys().next().value)
        cache.set(url, decoded)
        return decoded
      })().finally(() => inflight.delete(url))
      inflight.set(url, pending)
    }
    const buf = await pending
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    return buf
  }

  function prefetch(url) {
    if (!url || !supported() || cache.has(url) || inflight.has(url)) return
    const bg = new AbortController()
    loadBuffer(url, bg.signal).catch(() => {})
  }

  async function playClip(url, { rate = 1, nextUrl = null, onStart, onEnd } = {}) {
    if (!supported() || !url) throw Error('static audio unavailable')
    stop()
    const current = controller = new AbortController()
    const signal = current.signal
    const ctx = ensureContext()
    const resume = ctx.state === 'suspended'
      ? Promise.race([
          ctx.resume(),
          new Promise((_, reject) => setTimeout(() => reject(Error('audio context suspended')), 1500))
        ])
      : Promise.resolve()
    let buffer,timer
    try {
      const pending=Promise.all([loadBuffer(url,signal),resume])
      const result=globalThis.document?.documentElement?.hasAttribute?.('data-guide-popup')
        ? await Promise.race([pending,new Promise((_,reject)=>{
            timer=setTimeout(()=>{reject(Error('audio timeout'));current.abort()},5700)
          })])
        : await pending
      buffer=result[0]
    } finally {clearTimeout(timer)}
    if (signal.aborted || controller !== current) throw new DOMException('Aborted', 'AbortError')
    if (nextUrl) prefetch(nextUrl)
    await new Promise((resolve, reject) => {
      const node = ctx.createBufferSource()
      node.buffer = buffer
      node.playbackRate.value = Math.max(0.65, Math.min(1.6, Number(rate) || 1))
      node.connect(ctx.destination)
      source = node
      let settled = false
      const cleanup = () => {
        node.onended = null
        signal.removeEventListener('abort', onAbort)
        if (source === node) source = null
        try { node.disconnect() } catch { /* ignore */ }
      }
      const onAbort = () => {
        if (settled) return
        settled = true
        cleanup()
        try { node.stop() } catch { /* ignore */ }
        reject(new DOMException('Aborted', 'AbortError'))
      }
      signal.addEventListener('abort', onAbort, { once: true })
      node.onended = () => {
        if (settled) return
        settled = true
        cleanup()
        onEnd?.()
        resolve()
      }
      try {
        node.start(0)
        onStart?.()
      } catch (err) {
        settled = true
        cleanup()
        reject(err)
      }
    })
  }

  function unlock() {
    if (!supported()) return
    try {
      const ctx = ensureContext()
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch { /* playClip reports failure through the normal fallback path */ }
  }
  return { supported, playClip, prefetch, stop, unlock }
}
