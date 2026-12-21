import assert from 'node:assert/strict'
import test from 'node:test'
import {channels} from '../src/routes.js'
import {findEntries} from '../src/atlasIndex.js'
import {resultLabel} from '../src/atlasNames.js'
import {traditionalText} from '../src/chineseScript.js'
import {pathBetween} from '../src/graph.js'

test('全图搜索以中文名、繁体和两枚编号直达 696 个方向，逐条核对依据',()=>{
 let count=0
 for(const route of Object.values(channels))for(let i=1;i<route.points.length;i++){
   for(const [a,b] of [[i-1,i],[i,i-1]]){
     const x=route.points[a],y=route.points[b]
     const via=pathBetween(x.id,y.id).map(e=>e.id)
     for(const text of [x.name+'和'+y.name,traditionalText(x.name+'与'+y.name),x.id+' '+y.id]){
       const {matches}=findEntries(text)
       assert.equal(matches.length,1,text)
       const [m]=matches
       assert.deepEqual([m.kind,m.key,m.end,m.via,m.course],['network',x.id,y.id,via,true],text)
       assert.match(resultLabel(m,'en')[0],route.midline?/Midline/:/Left/)
       assert.equal(resultLabel(m,'zh-Hant')[0],traditionalText(m.title))
     }
     count++
   }
 }
 assert.equal(count,696)
})
test('双概念只用完整目录条目，按类别筛选，保留跨侧、正中、来源与限制',()=>{
 const visit=(text,group)=>findEntries(text,group).matches[0]
 for(const text of ['ＬＵ－０７ ＬＵ０８','lu7 AND lu8','列缺→经渠','列缺穴与经渠穴','列缺和经渠有什么关系']){
   assert.equal(visit(text,'穴位').key,'LU7',text)
   assert.equal(visit(text,'知识').end,'LU8',text)
   assert(!visit(text,'方药'))
 }
 assert.equal(visit('右侧口禾髎和迎香').title,'右侧口禾髎 ↔ 左侧迎香')
 assert.equal(visit('口禾髎和右迎香').title,'左侧口禾髎 ↔ 右侧迎香')
 assert.equal(visit('右列缺和肺').side,'R')
 assert.equal(visit('耳和髎').key,'TE22')
 assert.equal(visit('胃失和降').key,'gastricDown')
 assert.equal(visit('肺和大肠').via[0],'G31')
 assert.equal(visit('列缺与合谷').course,false)
 assert.equal(visit('DU21 DU20').title,'正中前顶 ↔ 正中百会')
 for(const q of ['LU7 LU7','LU7 LU999','列缺和经','LU7 LU8 LU9','右侧百会与前顶','左列缺和右经渠','右LI19与右LI20','我的列缺怎么治','<列缺和经渠>','失眠和桔梗','逍遥散与失眠','针刺合谷和列缺','看列缺和经渠的药方']){
   assert(!visit(q),q)
 }
 for(const q of ['失眠和桔梗','GB1 5g','GV1 1mg','GB1 GB2 5g','GV1 GV2 怎么针刺'])assert(findEntries(q).blocked,q)
})
