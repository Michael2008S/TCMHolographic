import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { localVoices, splitSpeech, recordedLines } from '../src/voice.js'
import { sourceEdition } from '../src/readingEdition.js'
import {
  applyTcmPronunciation,
  detectClassicalSegment,
  formatSpokenSegment,
  lookupStaticClip,
  selectVoices,
  sha256Hex12,
  staticClipKey
} from '../src/staticSpeech.js'
import manifest from '../src/staticAudioManifest.json' with { type: 'json' }

test('sha256Hex12 matches node crypto SHA-256 prefix', () => {
  for (const input of ['zh-CN\n先从胸前看起。', 'zh-Hant\n循魚際，出大指之端', 'en\nStart at the chest.']) {
    const expected = createHash('sha256').update(input).digest('hex').slice(0, 12)
    assert.equal(sha256Hex12(input), expected)
  }
})

test('localVoices stays strictly offline while selectVoices unlocks browser neural voices when opted in', () => {
  const sample = [
    { name: 'Tingting', lang: 'zh-CN', localService: true, default: true },
    { name: 'Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)', lang: 'zh-CN', localService: false },
    { name: 'Microsoft HiuGaai Online (Natural) - Chinese (Cantonese)', lang: 'zh-HK', localService: false },
    { name: 'Meijia', lang: 'zh-TW', localService: true },
    { name: 'Google 普通话（中国大陆）', lang: 'zh-CN', localService: false },
    { name: 'Samantha', lang: 'en-US', localService: true },
    { name: 'Microsoft Jenny Online (Natural) - English (United States)', lang: 'en-US', localService: false },
    { name: 'Eddy (中文（中国大陆）)', lang: 'zh-CN', localService: true }
  ]

  assert.deepEqual(
    localVoices(sample, 'zh-CN').map(v => v.name),
    ['Tingting', 'Eddy (中文（中国大陆）)', 'Meijia']
  )
  assert.deepEqual(
    selectVoices(sample, 'zh-CN', { allowBrowserNeural: false }).map(v => v.name),
    localVoices(sample, 'zh-CN').map(v => v.name)
  )
  assert.equal(
    selectVoices(sample, 'zh-CN', { allowBrowserNeural: true })[0].name,
    'Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)'
  )
  assert.equal(
    selectVoices(sample, 'zh-Hant', { allowBrowserNeural: true })[0].name,
    'Microsoft HiuGaai Online (Natural) - Chinese (Cantonese)'
  )
  assert.equal(
    selectVoices(sample, 'en', { allowBrowserNeural: true })[0].name,
    'Microsoft Jenny Online (Natural) - English (United States)'
  )
})

test('applyTcmPronunciation fixes TCM polyphonic terms without mutating original captions', () => {
  const cases = [
    ['肺俞穴', '肺树穴'],
    ['肾俞、脾俞、督俞', '肾树、脾树、督树'],
    ['阴郄与郄门', '阴细与细门'],
    ['少商、少海、少泽', '哨商、哨海、哨泽'],
    ['膻中与大椎', '旦中与大追'],
    ['白术、桔梗、薄荷', '白竹、结梗、泊贺'],
    ['逍遥散和银翘散', '逍遥伞和银翘伞'],
    ['神阙、巨阙、龈交、攒竹', '神确、巨确、银交、篡竹'],
    ['起於目內眥，上循足跗', '起於目內字，上循足夫'],
    ['水冰地坼，被髮緩形，蕃秀', '水冰地彻，披发緩形，凡秀']
  ]
  for (const [raw, expected] of cases) {
    assert.equal(applyTcmPronunciation(raw, 'zh-CN'), expected)
  }
  const enRaw = 'Here 魚際 helps identify 大指 as the thumb at LU10 → LU11.'
  const enSpoken = applyTcmPronunciation(enRaw, 'en')
  assert.doesNotMatch(enSpoken, /\p{Script=Han}/u)
  assert.match(enSpoken, /yu ji/)
  assert.match(enSpoken, /da zhi/)
  assert.match(enSpoken, /L U 10 to L U 11/)
  // Original caption string remains untouched
  assert.equal(enRaw, 'Here 魚際 helps identify 大指 as the thumb at LU10 → LU11.')
})

test('detectClassicalSegment and formatSpokenSegment differentiate classical vs vernacular prosody', () => {
  assert.equal(detectClassicalSegment('循魚際，出大指之端'), 'classical')
  assert.equal(detectClassicalSegment('经文说“循魚際”。'), 'quoted')
  assert.equal(detectClassicalSegment('先从胸前看起。'), 'vernacular')

  const classical = formatSpokenSegment('循魚際，出大指之端', { language: 'zh-Hant', rate: 1 })
  const quoted = formatSpokenSegment('经文说“循魚際”。', { language: 'zh-CN', rate: 1 })
  const vernacular = formatSpokenSegment('先从胸前看起。', { language: 'zh-CN', rate: 1 })

  assert.equal(classical.style, 'classical')
  assert.equal(classical.pitch, 0.95)
  assert.ok(classical.rate < vernacular.rate, `expected classical rate ${classical.rate} < vernacular rate ${vernacular.rate}`)
  assert.ok(classical.pause > vernacular.pause, `expected classical pause ${classical.pause} > vernacular pause ${vernacular.pause}`)

  assert.equal(quoted.style, 'quoted')
  assert.match(quoted.text, /说，“循魚際”/)
  assert.ok(quoted.rate < vernacular.rate)
})

test('staticAudioManifest entries exist on disk with valid SHA-256 hashes and cover core classics', async () => {
  const keys = Object.keys(manifest)
  assert.ok(keys.length >= 100, `expected >= 100 static clips, got ${keys.length}`)

  const dir = new URL('../speech/static-audio/', import.meta.url)
  const verified = new Set()
  for (const [key, sha16] of Object.entries(manifest)) {
    assert.match(key, /^[0-9a-f]{12}$/)
    assert.match(sha16, /^[0-9a-f]{16}$/)
    if (verified.has(sha16)) continue
    verified.add(sha16)
    const filePath = new URL('tts-' + sha16 + '.mp3', dir)
    const bytes = await readFile(filePath)
    assert.ok(bytes.length > 256, `clip too small: ${filePath}`)
    const actual = createHash('sha256').update(bytes).digest('hex').slice(0, 16)
    assert.equal(actual, sha16, `SHA-256 mismatch for ${filePath}`)
  }

  // Core classic excerpts and flagship guide lines must resolve directly.
  assert.ok(lookupStaticClip('zh-CN', '先从胸前看起。'), 'expected static clip for wrist opening line')
  assert.ok(lookupStaticClip('zh-Hant', '循魚際，出大指之端'), 'expected static clip for Lung classic excerpt')
  assert.ok(lookupStaticClip('en', 'Start at the chest.'), 'expected static clip for English wrist opening line')
  // English UI reading a Chinese classic quote must fall back to zh-Hant clip.
  assert.ok(lookupStaticClip('en', '循魚際，出大指之端'), 'expected zh-Hant fallback clip for classic Han quote in en UI')
  assert.equal(lookupStaticClip('zh-CN', '这是一句不存在于预合成清单里的测试自由问答。'), null)

  // Every atomic classic quote sentence in sourceEdition resolves a static clip.
  for (const row of sourceEdition('zh-CN')) {
    for (const part of splitSpeech(row.quote)) {
      const url = lookupStaticClip('zh-CN', part)
      assert.ok(url, `missing static clip for classic ${row.id}: ${part}`)
      assert.ok(manifest[staticClipKey('zh-CN', part)], `missing manifest key for ${row.id}: ${part}`)
    }
  }
})

test('both wrist sides and the frozen English guide resolve every public sentence', async () => {
  const {runGuide} = await import('../src/guideRunner.js')
  const {importGuide} = await import('../src/guideDelivery.js')
  const missing = []
  function check(draft) {
    assert.ok(draft.rows.length)
    for (const row of draft.rows) for (const [, cue] of row.cues) {
      for (const line of splitSpeech(cue)) {
        if (!lookupStaticClip(draft.task.lang, line)) missing.push([draft.task.lang,draft.task.side,line])
      }
    }
  }
  for (const lang of ['zh-CN','zh-Hant','en']) for (const side of ['L','R']) {
    for (const audience of ['visitor','child']) check(await runGuide({ topic:'wrist', lang, seconds:60, audience, side, explicit:true }))
  }
  check(importGuide((await readFile('tests/fixtures/guide-v1/flash-guide.url','utf8')).trim()))
  assert.deepEqual(missing, [])
})

test('a failed public MP3 falls back only for that sentence and the next clip still plays', async t => {
  const {initVoice} = await import('../src/voice.js')
  const {runGuide} = await import('../src/guideRunner.js')
  const draft = await runGuide({topic:'wrist',side:'L',lang:'zh-CN',audience:'visitor',seconds:60,explicit:true})
  const lines = draft.rows.flatMap(row=>row.cues.flatMap(([,cue])=>splitSpeech(cue))).slice(0,2)
  const element = {dataset:{},value:'1',add(){},replaceChildren(){},setAttribute(){}}
  const events=[], calls=[]
  const context = class {
    async decodeAudioData(){return {}}
    createBufferSource(){
      return {playbackRate:{},connect(){},disconnect(){},start(){queueMicrotask(()=>this.onended?.())}}
    }
  }
  const globals = {
    document:{documentElement:{lang:'zh-CN'},body:element,getElementById:()=>element,addEventListener(){}},
    window:{AudioContext:context},
    location:{protocol:'https:'}, Option:class {},
    fetch:async url=>{calls.push(url);return new Response('test',{status:calls.length===1?404:200})}
  }
  for (const [key,value] of Object.entries(globals)) {
    const previous=Object.getOwnPropertyDescriptor(globalThis,key)
    t.after(()=>previous?Object.defineProperty(globalThis,key,previous):delete globalThis[key])
    Object.defineProperty(globalThis,key,{configurable:true,value})
  }
  const schedule=globalThis.setTimeout
  t.mock.method(globalThis,'setTimeout', callback=>schedule(callback,0))
  const voice=initVoice({})
  await new Promise(done=>voice.speak(lines.join('\n'),{done,publicText:true,onEvent:e=>events.push(e)}))
  assert.deepEqual(calls,lines.map(line=>lookupStaticClip('zh-CN',line)))
  assert.deepEqual(events.map(e=>[e.type,e.index]),[['no_voice',0],['caption_fallback',0],['start',1],['end',1]])
})

test('English compound cues use available recordings without splitting existing clips or unknown text',()=>{
 const lines=['The passage describes a path past the base of the thumb.', 'The LU10 marker is a visual reference.']
 assert.deepEqual(recordedLines(lines.join(' ')),lines)
 for(const s of lines)assert.ok(lookupStaticClip('en',s))
 for(const s of ['One channel, two fingers. Why?', 'Unlisted. Original text.', 'LU10 is 1.2 cm. Example.']){
   assert.deepEqual(recordedLines(s),[s])
 }
})

test('教师朗读只在五输术语中提示荥的读音，保留地名、单字与字幕', () => {
  const caption = '井、荥、输、经、合。以荥穴为例，先定荥位。'
  const phrase = formatSpokenSegment(caption, {language:'zh-CN'})
  assert.match(phrase.text, /井、盈、输、经、合/)
  assert.match(phrase.text, /盈穴.*盈位/)
  assert.equal(caption, '井、荥、输、经、合。以荥穴为例，先定荥位。')
  assert.equal(applyTcmPronunciation('井荥输，井木荥火输，井金荥水输。'), '井盈输，井木盈火输，井金盈水输。')
  assert.equal(applyTcmPronunciation('滎穴、井滎輸，滎陽。','zh-Hant'), '盈穴、井盈輸，滎陽。')
  assert.equal(applyTcmPronunciation('荥阳、荥经、荥。'), '荥阳、荥经、荥。')
})

test('穴名跟随课件语境，编号分读，普通短语不变', () => {
  const read = s => formatSpokenSegment(s,{language:'zh-CN'}).text
  assert.match(read('行间，LR2。'), /型间，L R 2/)
  assert.match(read('大都，SP2。'), /大督，S P 2/)
  assert.equal(applyTcmPronunciation('行间在阴经表，大都在阴经表。'), '型间在阴经表，大督在阴经表。')
  assert.equal(applyTcmPronunciation('字里行间，大都如此。'), '字里行间，大都如此。')
  assert.equal(applyTcmPronunciation('心包经配相火。'), '心包经配项火。')
  assert.equal(applyTcmPronunciation('候选 BL66、KI20，LU10，LI2。'), '候选 B L 66、K I 20，L U 10，L I 2。')
  assert.equal(applyTcmPronunciation('现有 LU10，编号 TE2。'), '现有 L U 10，编号 T、E、2。')
  assert.equal(applyTcmPronunciation('SPLU10，LI2A，LU123。'), 'SPLU10，LI2A，LU123。')
})

test('五行配属、表格行和君相在朗读时分别处理', () => {
  const say = s => applyTcmPronunciation(s)
  assert.equal(say('两重配行、经脉本行、五输配行'), '两重五行配属、经脉所配的五行、五输配五行')
  assert.equal(say('与本行不同的功能'), '与自身的五行归属不同的功能')
  assert.equal(say('行首经的五行、各行经名'), '每一杭开头那条经脉的五行、各杭经名')
  assert.equal(say('君相之火、君相和少壮'), '君项之火、君项和少壮')
  assert.equal(say('本行的五格、行首、各行各业、君相关的图'), '本行的五格、行首、各行各业、君相关的图')
  assert.equal(say('匹配行数、选中本行'), '匹配行数、选中本行')
})
