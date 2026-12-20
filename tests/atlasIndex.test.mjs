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

test('跟我漫游中的原话和离线口语定位同一个腕后讲解，适用侧别和分区筛选',()=>{
 for(const q of ['腕后两条线','手腕两条线','主线和支脉','肺经分叉','肺經分叉','腕後兩條線','Two paths','Two lines at the wrist']){
   const item=first(q)
   assert.equal(item.kind,'fork',q)
   assert.equal(item.key,'lung-two-fingers')
   assert(!findEntries(q,'人体').matches.some(v=>v.kind==='fork'))
   assert.equal(findEntries(q,'漫游').matches.filter(v=>v.key===item.key).length,1)
 }
 assert.equal(first('看看右侧手腕这两条线').side,'R')
 assert.equal(first('左腕後兩條線').side,'L')
 assert.equal(first('肺经短片').kind,'hand')
 for(const q of ['主线和支脉怎么治病','手腕两条线疼','不要播放腕后两条线','左边右腕后两条线','右脚踝疼','<b>足踝</b>'])assert(!first(q),q)
})
test('足踝别名提供两侧入口，选择一侧后不列出对侧',()=>{
 for(const q of ['脚踝','足踝','腳踝','ankle']){
   const rows=findEntries(q).matches.filter(r=>r.key==='ankle')
   assert.deepEqual(rows.map(v=>v.side),['L','R'],q)
   assert.equal(first(q).key,'ankle')
   assert(rows.every(r=>r.index===0&&resultLabel(r,'en')[0].includes('ankle')))
 }
 for(const q of ['右脚踝','右側足踝','Right ankle']){
   const rows=findEntries(q).matches
   assert.equal(rows[0].side,'R')
   assert(!rows.some(v=>v.side==='L'),q)
 }
 assert.equal(first('left wrist').side,'L')
 assert.equal(first('右手腕').key,'hand')
})
