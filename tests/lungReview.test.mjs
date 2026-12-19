import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {files} from '../tools/atlas-anchors.mjs'
const generate=(...args)=>execFileSync(process.execPath,['tools/review.mjs',...args],{encoding:'utf8'})
const md=generate()
test('肺经清单匹配生成器、左右锚点及当前解剖资源',()=>{
 assert.ok(md===readFileSync('肺经课复核清单.md','utf8'))
 assert.equal(md.match(/^\| LU\d+_[LR] \|/gm).length,22)
 for(const k of ['anatomy.bin','atlas.bin','atlas.json','anatomy.json'])assert.ok(md.includes(files[k]))
})
