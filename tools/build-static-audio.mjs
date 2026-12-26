// Offline build-time synthesizer for core guide cues and classic excerpts.
// Outputs content-hashed mono 24kHz MP3 clips to speech/static-audio/ and a tiny
// lookup manifest to src/staticAudioManifest.json. Zero runtime external calls.
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, readdir, rm, stat, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { sourceEdition } from '../src/readingEdition.js'
import { splitSpeech } from '../src/voice.js'
import { scriptMaterials } from '../src/guideScript.js'
import { importGuide } from '../src/guideDelivery.js'
import { runGuide } from '../src/guideRunner.js'
import { guidedWalk } from '../src/guideLanguages.js'
import { cues as shotCues } from '../src/storyboard.js'
import {
  detectClassicalSegment,
  formatSpokenSegment,
  normalizeSpeechLanguage,
  staticClipKey
} from '../src/staticSpeech.js'

const execFileAsync = promisify(execFile)
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const AUDIO_DIR = join(ROOT, 'speech', 'static-audio')
const MANIFEST_PATH = join(ROOT, 'src', 'staticAudioManifest.json')
const FFMPEG = existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : 'ffmpeg'
const SAY = '/usr/bin/say'

const MAC_VOICE = {
  'zh-CN': 'Tingting',
  'zh-Hant': 'Meijia',
  en: 'Samantha'
}

function parseProvider(argv) {
  const idx = argv.indexOf('--provider')
  const value = idx >= 0 ? argv[idx + 1] : 'auto'
  if (!['auto', 'macos', 'kokoro'].includes(value)) {
    throw Error('Unsupported --provider: ' + value + ' (use auto, macos, or kokoro)')
  }
  return value
}

async function collectCoreCorpus() {
  const items = new Map()
  const addSentence = (language, sentence, isClassical = false) => {
    const clean = String(sentence || '').trim()
    if (!clean) return
    const normLang = normalizeSpeechLanguage(language)
    const key = staticClipKey(normLang, clean)
    const classical = Boolean(isClassical || detectClassicalSegment(clean) === 'classical')
    const prev = items.get(key)
    if (prev) {
      if (classical) prev.isClassical = true
      return
    }
    items.set(key, { key, language: normLang, text: clean, isClassical: classical })
  }
  const addText = (language, text, isClassical = false) => {
    for (const part of splitSpeech(String(text || ''))) {
      addSentence(language, part, isClassical)
    }
  }

  for (const lang of ['zh-CN', 'zh-Hant', 'en']) {
    for (const [topic, seconds] of [
      ['wrist', 20],
      ['wrist', 60],
      ['wrist', 90],
      ['digits', 20],
      ['digits', 40],
      ['breath', 20],
      ['breath', 60]
    ]) {
      for (const audience of ['visitor', 'child']) for (const side of topic === 'wrist' ? ['L', 'R'] : [undefined]) {
        let draft
        try {
          draft = await runGuide({ topic, lang, seconds, audience, side, explicit: true })
        } catch {
          continue
        }
        const rows = draft?.rows || []
        for (const row of rows) {
          for (const [, cue] of row.cues || []) addText(lang, cue, row.step?.kind === 'reading')
        }
        if (rows.length) {
          try {
            for (const m of scriptMaterials(draft)) {
              for (const x of [...(m.open || []), ...(m.fact || []), m.close].filter(Boolean)) {
                addText(lang, x)
              }
            }
          } catch { /* ignore unsupported combination */ }
        }
      }
    }

    for (const r of sourceEdition(lang)) {
      addText(lang === 'en' ? 'zh-Hant' : lang, r.quote, true)
      addText(lang, r.plain, false)
    }

    for (const step of guidedWalk[lang] || []) {
      addText(lang, step[1], false)
    }
  }

  // Default classic storyboard cues for the flagship Lung channel wrist tour.
  for (const step of [
    { kind: 'route', id: 'LU', side: 'L' },
    { kind: 'point', id: 'LU10', side: 'L' },
    { kind: 'point', id: 'LU11', side: 'L' },
    { kind: 'fork', id: 'LU', side: 'L', hands: true },
    { kind: 'fork', id: 'LU', side: 'L', hands: false }
  ]) {
    for (const [, cue] of shotCues(step)) addText('zh-CN', cue, false)
  }

  // Public s1 links combine phrases which are not all individual materials.
  const frozen = importGuide((await readFile(join(ROOT, 'tests/fixtures/guide-v1/flash-guide.url'), 'utf8')).trim())
  for (const row of frozen.rows) {
    for (const [, cue] of row.cues) addText(frozen.task.lang, cue)
  }
  return [...items.values()].sort((a, b) => a.key.localeCompare(b.key))
}

async function detectAvailableMacVoices() {
  const { stdout } = await execFileAsync(SAY, ['-v', '?'], { maxBuffer: 4 * 1024 * 1024 })
  const names = new Set()
  for (const rawLine of stdout.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line) continue
    const match = /^(.+?)\s+[a-z]{2}_[A-Z]{2}\b/.exec(line)
    if (match) names.add(match[1].trim().replace(/\s+\(.*\)$/, ''))
  }
  return names
}

function chooseMacVoice(language, available) {
  const preferred = MAC_VOICE[language] || 'Tingting'
  if (available.has(preferred)) return preferred
  if (language === 'zh-CN') {
    for (const alt of ['Tingting', 'Meijia', 'Sinji']) if (available.has(alt)) return alt
  }
  if (language === 'zh-Hant') {
    for (const alt of ['Meijia', 'Sinji', 'Tingting']) if (available.has(alt)) return alt
  }
  if (language === 'en') {
    for (const alt of ['Samantha', 'Daniel', 'Karen', 'Alex']) if (available.has(alt)) return alt
  }
  throw Error('Missing macOS voice for ' + language + ' (' + preferred + ') in [' + [...available].slice(0, 12).join(', ') + ']')
}

async function synthesizeWithMac(entry, voice, tempDir) {
  const spoken = formatSpokenSegment(entry.text, {
    language: entry.language,
    rate: 1,
    isClassical: entry.isClassical
  })
  const baseRate = entry.language === 'en' ? 172 : entry.isClassical ? 152 : 174
  const speechRate = Math.round(baseRate * (entry.isClassical ? 1 : Math.min(1.04, Math.max(0.92, spoken.rate))))
  const aiff = join(tempDir, entry.key + '.aiff')
  const mp3 = join(tempDir, entry.key + '.mp3')
  // English voices sometimes spell out Z-H-I. Keep the visible pinyin unchanged.
  const utterance = entry.language === 'en' ? spoken.text.replace(/\bda zhi\b/gi, 'dah jher') : spoken.text
  await execFileAsync(SAY, ['-v', voice, '-r', String(speechRate), '-o', aiff, utterance])
  await execFileAsync(FFMPEG, [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-i', aiff,
    '-af', 'highpass=f=70,silenceremove=start_periods=1:start_silence=0.03:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-50dB,areverse,afade=t=in:st=0:d=0.02',
    '-ac', '1',
    '-ar', '24000',
    '-c:a', 'libmp3lame',
    '-q:a', '7',
    mp3
  ])
  const bytes = await readFile(mp3)
  await Promise.allSettled([unlink(aiff), unlink(mp3)])
  return bytes
}

function findKokoroModel() {
  const candidates = [
    join(ROOT, '.work', 'kokoro-int8-multi-lang-v1_1', 'model.int8.onnx'),
    join(ROOT, '..', 'guanluo', '.work', 'kokoro-int8-multi-lang-v1_1', 'model.int8.onnx')
  ]
  return candidates.find(p => existsSync(p)) || null
}

async function runPool(items, concurrency, fn) {
  let cursor = 0
  const results = new Array(items.length)
  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++
      results[idx] = await fn(items[idx], idx)
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker))
  return results
}

async function main() {
  const providerArg = parseProvider(process.argv.slice(2))
  const kokoroModel = findKokoroModel()
  if (providerArg === 'kokoro' && !kokoroModel) {
    throw Error('Kokoro weights not found at .work/kokoro-int8-multi-lang-v1_1/model.int8.onnx')
  }
  // Use macOS say+ffmpeg offline by default when Kokoro weights are absent.
  const provider = providerArg === 'auto' ? (kokoroModel ? 'kokoro' : 'macos') : providerArg
  if (provider === 'kokoro') {
    throw Error('Kokoro batch export is reserved for when .work/kokoro-int8-multi-lang-v1_1 is installed; pass --provider macos for offline macOS synthesis.')
  }

  const langIndex = process.argv.indexOf('--language')
  const language = langIndex < 0 ? null : process.argv[langIndex + 1]
  if (langIndex >= 0 && !Object.hasOwn(MAC_VOICE, language)) throw Error('Invalid --language')
  const corpus = (await collectCoreCorpus()).filter(item => !language || item.language === language)
  const byLang = corpus.reduce((acc, item) => {
    acc[item.language] = (acc[item.language] || 0) + 1
    return acc
  }, {})
  console.log('Static audio corpus:', corpus.length, 'atomic sentences', byLang, 'provider=' + provider)

  const availableVoices = await detectAvailableMacVoices()
  await mkdir(AUDIO_DIR, { recursive: true })
  const tempDir = await mkdtemp(join(tmpdir(), 'guanluo-tts-'))

  if (language && !availableVoices.has(MAC_VOICE[language])) throw Error('Missing required voice: ' + MAC_VOICE[language])
  const previous = language || process.argv.includes('--missing-only')
    ? JSON.parse(await readFile(MANIFEST_PATH, 'utf8')) : {}
  const reuse = process.argv.includes('--missing-only') ? previous : {}
  const manifest = { ...previous }
  const keptFiles = new Set()
  let totalBytes = 0
  let started = Date.now()

  try {
    const out = await runPool(corpus, 4, async entry => {
      const existing = reuse[entry.key]
      if (/^[0-9a-f]{16}$/.test(existing)) {
        const fileName = 'tts-' + existing + '.mp3'
        const bytes = await readFile(join(AUDIO_DIR, fileName)).catch(() => null)
        if (bytes && createHash('sha256').update(bytes).digest('hex').slice(0, 16) === existing) {
          if (!keptFiles.has(fileName)) totalBytes += bytes.length
          keptFiles.add(fileName)
          return { key: entry.key, sha16: existing, fileName }
        }
      }
      const voice = chooseMacVoice(entry.language, availableVoices)
      const bytes = await synthesizeWithMac(entry, voice, tempDir)
      if (bytes.length < 256) throw Error('Generated empty MP3 for ' + entry.key + ': ' + entry.text)
      const sha16 = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
      const fileName = 'tts-' + sha16 + '.mp3'
      const dest = join(AUDIO_DIR, fileName)
      if (!keptFiles.has(fileName)) {
        keptFiles.add(fileName)
        await writeFile(dest, bytes)
        totalBytes += bytes.length
      }
      return { key: entry.key, sha16, fileName }
    })

    for (const row of out) manifest[row.key] = row.sha16
  } finally {
    await rm(tempDir, { recursive: true, force: true })
  }

  // A language-only refresh must preserve every clip used by another locale.
  for (const hash of Object.values(manifest)) {
    const name = 'tts-' + hash + '.mp3'
    if (!keptFiles.has(name)) totalBytes += (await stat(join(AUDIO_DIR, name))).size
    keptFiles.add(name)
  }
  const replaced = new Set(corpus.map(item => 'tts-' + previous[item.key] + '.mp3'))
  // Prune stale unreferenced MP3 files in speech/static-audio/.
  if (!process.argv.includes('--missing-only')) for (const existing of await readdir(AUDIO_DIR)) {
    if (language && !replaced.has(existing)) continue
    if (/^tts-[0-9a-f]{16}\.mp3$/.test(existing) && !keptFiles.has(existing)) {
      await unlink(join(AUDIO_DIR, existing))
    }
  }

  const sortedManifest = Object.fromEntries(
    Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))
  )
  await writeFile(MANIFEST_PATH, JSON.stringify(sortedManifest, null, 2) + '\n')
  const manifestBytes = (await stat(MANIFEST_PATH)).size
  console.log(
    'Generated',
    keptFiles.size,
    'unique MP3 clips (' + (totalBytes / 1048576).toFixed(2) + ' MiB),',
    'manifest=' + manifestBytes + ' B,',
    'elapsed=' + ((Date.now() - started) / 1000).toFixed(1) + 's'
  )
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main()
}
