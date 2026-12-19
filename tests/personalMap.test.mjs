import {test} from 'node:test'
import assert from 'node:assert/strict'
import {addVisit,cleanVisits,emptyVisits} from '../src/visits.js'
import {topicBook,seriesKeys} from '../src/topicBook.js'
import {progressOf} from '../src/atlasProgress.js'
import {dailyTopic,destination,forYou} from '../src/daily.js'
import {cleanPins} from '../src/trail.js'

const scene=t=>({
 pose:{time:2,rate:1,breathing:true,beating:false},camera:{eye:[0,0,3],target:[0,0,0],zoom:2},
 layers:{labels:true,bones:true,stomach:false,particles:false,organs:true,skin:1,opacity:.24,xray:null,overlay:null},
 ...(t.kind==='clock'?{kind:'clock',minute:t.minute,path:{id:['LU','LI','ST','SP','HT','SI','BL','KI','PC','TE','GB','LR'][t.index],point:null,side:'L',time:.2,speed:1,follow:false,tour:false,loop:false}}:
 {kind:'anatomy',topic:{...t,answer:'private'},anatomy:{selected:t.ids,closeup:'',closeSide:'L',mix:false}})
})
test('专题编号与视图一致，合并、备份和恢复后覆盖六十个观察画面',()=>{
 let state=emptyVisits()
 for(const [key,t] of topicBook){
   assert(destination('topic:'+key))
   state=addVisit(state,scene(t))
 }
 const saved=JSON.stringify(state)
 assert(!saved.includes('private'))
 const progress=progressOf(cleanVisits(JSON.parse(saved)))
 assert.equal(state.recent.length,24)
 assert.equal(progress.topics.size,60)
 assert.deepEqual([...progress.topics].sort(),[...topicBook.keys()].sort())
 const item=scene(topicBook.get('life/0/1'))
 item.anatomy.selected=['liver']
 assert.throws(()=>addVisit(state,item))
 assert.throws(()=>cleanVisits({...state,archive:{topics:['life/0/9']}}))
})
test('每日轮换与兴趣目录可复现，地图换一个会跳过已记录的专题',()=>{
 const date=new Date(2026,11,21)
 for(const group of ['clock','term','season','life']){
   const chosen=cleanPins([group])
   const first=dailyTopic(date,chosen)
   assert(first.key.startsWith('topic:'+group+'/'))
   const known=progressOf(emptyVisits())
   for(const key of seriesKeys(group).filter(k=>'topic:'+k!==first.key))known.topics.add(key)
   assert.equal(forYou(date,chosen,known).next,null)
   const key=[...known.topics][0]
   known.topics.delete(key)
   assert.equal(forYou(date,chosen,known).next.key,'topic:'+key)
 }
 assert.throws(()=>cleanPins(['__proto__']))
 assert.throws(()=>cleanPins(['constructor']))
})
