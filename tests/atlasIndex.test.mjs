import {studyTerms,studyText} from '../src/studyLanguages.js'
import {namePairs,resultLabel} from '../src/atlasNames.js'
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

test('三语精细观察目录、侧别和公开模型编号检索可往返，不混用外形和分支',()=>{
 const all=findEntries('','人体').matches.filter(row=>row.kind==='study')
 assert.equal(all.length,315)
 for(const [name,text] of namePairs)assert(text&&!text.includes('undefined'),name)
 for(const {id,i,name,side,english} of studyTerms){
   for(const word of new Set([name,studyText(name,'zh-Hant'),english])){
     const rows=findEntries(word).matches
     const row=rows.find(r=>r.kind==='study'&&r.key===id&&r.index===i&&r.side===(side==='右'?'R':'L'))
     assert(row,word)
     assert.equal(resultLabel(row,'en')[0],english)
     assert.equal(resultLabel(row,'zh-Hant')[0],studyText(name,'zh-Hant'))
     if(side)assert(!rows.some(r=>r.kind==='study'&&r.key===id&&r.index===i&&r.side!==row.side),word)
   }
 }
 assert.equal(first('右正中神經').side,'R')
 assert.equal(first('right median nerve').title,'右正中神经')
 assert.equal(first('right heel').title,'右跟骨')
 assert.equal(first('left upper lobe').title,'左肺上叶')
 assert.equal(first('Mitral valve').title,'二尖瓣')
 assert.equal(first('Lung channel').key,'LU')
 assert.equal(first('FJ3256').title,'左跟骨')
 assert.deepEqual(findEntries('FMA7333').matches.map(r=>r.index),[3,4,5,22])
 for(const query of ['right left median nerve','left mitral valve','FJ32560','FMA99999999','针刺右正中神经','<script>alert(1)</script>'])assert.equal(first(query),undefined,query)
})
