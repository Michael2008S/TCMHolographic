import test from 'node:test'
import assert from 'node:assert/strict'
import {channels} from '../src/routes.js'
import {nodes,sources} from '../src/graph.js'
import {findEntries} from '../src/atlasIndex.js'
import {lecturePlan} from '../src/lecture.js'
import {sceneWords} from '../src/sceneLanguages.js'
import {readingPath,readingPlan} from '../src/relationPath.js'
import {comparisonNote,pathReading,courseText} from '../src/relationLanguage.js'
import {publicPart} from '../src/publicScene.js'
import {cardPath,relationCard} from '../src/relationCard.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {shotKey,checkedLocalPlan} from '../src/shotOptions.js'

const sample=[
 ['LU7','LU9','LU8','G78','G80','LU'],
 ['LI18','LI20','LI19','G100','G102','LI'],
 ['GV20','GV22','GV21','G424','G426','GV'],
 ['CV12','CV14','CV13','G392','G394','CV']
]
test('同经 6222 组逐对核查，保留 348 组相邻及四组指定非相邻对读',()=>{
 let total=0,adjacent=0,extra=0
 for(const {points} of Object.values(channels))for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){
   total++
   const from=points[i].id,to=points[j].id
   const pilot=sample.find(([a,b])=>a===from&&b===to)
   const kind=j===i+1?'neighbors':pilot?'spaced':undefined
   if(kind==='neighbors')adjacent++
   if(kind==='spaced')extra++
   assert.equal(readingPath(from,to)?.kind,kind,from+' '+to)
   assert.equal(readingPath(to,from)?.kind,kind,to+' '+from)
 }
 assert.deepEqual([total,adjacent,extra],[6222,348,4])
 for(const q of ['非相邻对读','非相鄰對讀','non-adjacent points']){
   for(const group of ['全部','知识','穴位']){
     const {matches}=findEntries(q,group)
     assert.deepEqual(matches.map(r=>[r.key,r.end,...r.via,r.course]),sample.map(([a,b,,x,y])=>[a,b,x,y,true]))
   }
   assert.deepEqual(findEntries(q,'方药').matches,[])
 }
})
test('正反向保留两条原始归属和目录中间项，核对讲解、三语卡片和导入镜头',()=>{
 for(const [a,b,between,x,y,channel] of sample)for(const [from,to,first,last] of [[a,b,x,y],[b,a,y,x]])for(const side of ['L','R']){
   const mid=['CV','GV'].includes(channel)
   const places=mid?['M','M']:[side,channel==='LI'?(side==='R'?'L':'R'):side]
   const hash='#scene/1/'+publicPart({kind:'network',root:from,end:to,side,mode:'2d'})
   const path=cardPath(hash)
   assert.equal(path.kind,'spaced')
   assert.equal(path.between,between)
   assert.deepEqual(path.edges.map(e=>[e.id,e.from,e.to,e.relation,e.source]),[[first,from,channel,'归属','STD'],[last,to,channel,'归属','STD']])
   const name=id=>nodes.get(id).name
   const query=(mid?'':side==='R'?'右侧':'左侧')+name(from)+'和'+name(to)
   const item=findEntries(query).matches[0]
   assert(item.course)
   assert.deepEqual(item.via,[first,last])
   const english=sceneWords('Explain the link between '+(mid?'':side==='R'?'right ':'left ')+from+' and '+to)
   for(const q of ['讲解'+query+'的关系',english.cn])assert.deepEqual(lecturePlan(q).map(shotKey),readingPlan(path,side).map(shotKey),q)
   for(const n of [4,5,6]){
     const plan=readingPlan(path,side,n)
     assert.equal(plan.length,n)
     assert.deepEqual(plan.filter(s=>s.kind==='point').map(s=>[s.id,s.side]),[[from,places[0]],[to,places[1]]])
     const rows=plan.filter(s=>s.kind==='belongs')
     assert.deepEqual(rows.map(s=>[s.id,s.side]),[[first,places[0]],[last,places[1]]])
     for(const row of rows)assert(shotEvidence(row).some(e=>e.key==='graph/'+row.id&&e.url===sources.STD.url))
     for(const route of plan.filter(s=>s.kind==='route'))assert.equal(route.side,from==='LI20'?places[1]:places[0])
     assert.deepEqual(checkedLocalPlan(plan.map(shotKey),plan.map((_,index)=>({index,seconds:10}))).map(shotKey),plan.map(shotKey))
   }
   const html=relationCard(hash,'zh-CN',undefined,()=>null)
   assert(html.includes('4.6')&&html.includes('不能推断两点直接相连'))
   for(const lang of ['zh-CN','zh-Hant','en']){
     const note=comparisonNote(path,lang)
     assert(note.includes(between)&&html.includes(note))
     assert.match(courseText(path,lang),/非相邻|非相鄰|non-adjacent/)
     for(const [i,edge] of path.edges.entries()){
       const row=pathReading(path,edge,side,lang)
       for(const value of [row.id,row.a,row.b,row.locator,row.url])assert(html.includes(value),value)
       if(lang==='en')assert.equal(row.a,({L:'Left',R:'Right',M:'Midline'})[places[i]]+' · '+edge.from)
     }
   }
 }
})
test('未选对读、跨经、侧别冲突以及诊疗与用药请求不转为讲稿',()=>{
 for(const text of ['LU8和LU10','列缺与鱼际','列缺和合谷','右列缺和左太渊','右侧迎香与右侧扶突','左百会和囟会','巨阙和右中脘','失眠和桔梗','逍遥散和失眠','列缺和太渊怎么针刺','列缺和太渊缓解我的头痛']){
   assert.deepEqual(lecturePlan('讲解'+text+'的关系'),[],text)
   assert(!findEntries(text).matches.some(m=>m.course),text)
 }
})
