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

import {pathTasks} from '../tools/lung-tasks.mjs'
import {book} from '../src/knowledge.js'
test('主线严格校验顺序和长度，支脉与交接分开',()=>{
 const paths=[0,1].map(i=>book.model.points.map(p=>p.nodes[i]))
 assert.equal(pathTasks(paths).length,8)
 assert.throws(()=>pathTasks([paths[0],paths[1].slice(1)]))
 assert.throws(()=>pathTasks(paths.reverse()))
})
test('底稿包含双侧支脉',()=>assert.match(md,/path\/branch-R/))
