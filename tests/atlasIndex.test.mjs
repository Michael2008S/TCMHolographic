import {test} from 'node:test'
import assert from 'node:assert/strict'
import {findEntries,sections} from '../src/atlasIndex.js'
import {channels} from '../src/routes.js'
import {nodes} from '../src/graph.js'
const first=q=>findEntries(q).matches[0]
test('全图索引按原目录构建，逐个核对穴名、侧别和编号',()=>{
 const all=sections.slice(1).flatMap(s=>findEntries('',s).matches)
 assert.equal(all.filter(r=>r.kind==='point').length,362)
 assert.equal(all.filter(r=>r.kind==='land').length,20)
 assert.equal(all.filter(r=>r.kind==='reading').length,14)
 for(const c of Object.values(channels)){
   assert.equal(first(c.name).key,c.id)
   c.points.forEach((p,i)=>{
     const m=first('右侧'+p.name)
     assert.equal(m?.index,i,p.name)
     assert.equal(m?.route,c.id,p.name)
     assert.equal(m?.side,c.midline?'M':'R')
     assert.equal(first(p.id)?.key,p.id,p.id)
   })
 }
 for(const n of nodes.values()){
   if(['经穴','经脉'].includes(n.type))continue
   assert(findEntries(n.name).matches.some(row=>row.key===n.id),n.name)
 }
})
test('日常叫法、旧编码、繁体、全角与正中线不会误配',()=>{
 for(const [q,id] of Object.entries({'右手腕':'hand','心跳':'heart','心':'heart','肺':'lungs','肺經':'LU','左腳':'foot','水车':15,'ＬＵ－０７':'LU7','SJ-03':'TE3','REN6':'CV6',DU24:'GV24','印堂穴':'GV24+','GV24+':'GV24+','右侧列缺在哪里？':'LU7','大拇指':'hand'}))assert.equal(first(q)?.key,id,q)
 assert.equal(first('右侧印堂').side,'M')
 assert.equal(first('右侧手骨').side,'R')
 assert.equal(first('左脚').side,'L')
 assert.equal(first('我失眠吃什么药'),undefined)
 assert.equal(findEntries('针刺合谷').blocked,true)
 assert.equal(first('<img src=x>'),undefined)
 assert.equal(first('右侧'),undefined)
 assert.equal(first('LU999'),undefined)
})
