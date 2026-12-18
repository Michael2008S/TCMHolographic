// Exercise the Mac-only voice path using a local synthetic question and a fake input device.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const sample=resolve('.work/class-question.wav')
execFileSync('say',['-v','Tingting','-o','.work/teacher-sample.aiff','讲讲胃气上逆。'])
execFileSync('afconvert',['-f','WAVE','-d','LEI16@16000','-c','1','.work/teacher-sample.aiff','.work/teacher-sample.wav'])
const wav=readFileSync('.work/teacher-sample.wav')
const pos=wav.indexOf('data')
assert.ok(pos>0&&wav.readUInt32LE(pos+4)>3200,'没有生成音频样本')
const samples=wav.subarray(pos+8,pos+8+wav.readUInt32LE(pos+4))
// Lead-in and trailing silence imitate a pause before and after a spoken question.
const pcm=Buffer.concat([Buffer.alloc(25600),samples,Buffer.alloc(80000)])
const header=wav.subarray(0,pos+8)
header.writeUInt32LE(pcm.length,pos+4)
header.writeUInt32LE(header.length+pcm.length-8,4)
writeFileSync(sample,Buffer.concat([header,pcm]))
process.env.GUANLUO_SPEECH_TEST=sample
process.env.GUANLUO_TEACHER='1'
await import('./semantic.mjs')
