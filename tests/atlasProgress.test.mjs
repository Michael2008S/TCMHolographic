import test from 'node:test'
import assert from 'node:assert/strict'
import {channels} from '../src/routes.js'
import {regions} from '../src/explore.js'
import {passages} from '../src/passages.js'
import {interests} from '../src/trail.js'
import {themes} from '../src/themes.js'
import {progressOf,totals,pointIndex,tours} from '../src/atlasProgress.js'
import {dailyTopic,destination} from '../src/daily.js'
import {addVisit,cleanVisits,emptyVisits,recentLimit} from '../src/visits.js'

const point=(id,index,side='L')=>({
 kind:'route',path:{id,point:index,side:channels[id].midline?'M':side,time:.3,speed:1,follow:false,tour:false,loop:false},
 pose:{time:5,rate:1,breathing:true,beating:false},camera:{eye:[0,0,3],target:[0,0,0],zoom:2},
 layers:{labels:true,bones:true,stomach:false,particles:false,organs:true,skin:1,opacity:.24,xray:null,overlay:null}
})
const marked=(...scenes)=>progressOf({saved:[],recent:scenes.map(scene=>({scene}))})
test('进度按实际目录去重，双侧、正中线及补充编号可到达',()=>{
 assert.deepEqual(totals,{areas:regions.length,routes:Object.keys(channels).length,
   points:Object.values(channels).reduce((n,c)=>n+c.points.length,0),tours:themes.length+Object.keys(passages).length+2,topics:60,components:315,frames:9})
 const view=marked(point('LU',6),point('LU',6,'R'),point('LU',null),point('GV',null))
 assert.deepEqual([...view.points],['LU7'])
 assert.deepEqual([...view.routes],['LU','GV'])
 assert(pointIndex.has('GV24+'))
 for(const [key,v] of pointIndex){
   assert.equal(channels[v.id].points[v.index].id,key)
   assert(destination('point:'+key))
 }
 for(const key of tours.keys())assert(destination(key))
 assert.equal(destination('point:constructor'),undefined)
})
test('独立漫游不累计被盖住的对象，分镜只计当前一镜，泛览不算全部',()=>{
 const t=themes[0]
 const movie={kind:'projection',plan:{steps:t.steps,index:0}}
 const view=marked({kind:'home'},{kind:'all'},movie,{...point('HT',0),exhibit:{type:'tube',id:'left'}},
   {kind:'anatomy',anatomy:{selected:['heart','eyes','hands']}},{kind:'anatomy',anatomy:{selected:['lungs','heart']}})
 assert.deepEqual([...view.areas],['chest'])
 assert.deepEqual([...view.tours],['theme:'+t.id,'tube:left'])
 assert.deepEqual([...view.points],['LU1'])
 assert.deepEqual([...view.routes],['LU'])
 const partial=marked({kind:'projection',plan:{steps:[{kind:'point',id:'LU1'},{kind:'point',id:'LI1'}],index:0}})
 assert.deepEqual([...partial.points],['LU1'])
 assert.equal(partial.tours.size,0)
})
test('同经合并与自动足迹滚动只保留已看编号，手动删除可撤下，旧备份可直接读',()=>{
 let state=emptyVisits()
 assert.deepEqual(cleanVisits(state),state)
 state=addVisit(state,point('LU',6),true)
 assert.equal(state.archive,undefined)
 assert.equal(progressOf({...state,saved:[]}).points.size,0)
 for(let i=0;i<40;i++)state=addVisit(state,point('BL',i),false,i+10)
 assert.equal(state.recent.length,1)
 assert.equal(state.archive.points.length,39)
 assert.equal(progressOf(state).points.size,41)
 assert(!JSON.stringify(state.archive).includes('camera'))
 const last=progressOf({...state,recent:[]})
 assert(!last.points.has('BL40'))
 assert(last.routes.has('BL'))
 for(let i=0;i<32;i++)state=addVisit(state,point(i%2?'GB':'ST',i),false,i+100)
 assert.equal(state.recent.length,recentLimit)
 assert.equal(progressOf(state).points.size,73)
 state=addVisit(state,point('BL',0),false,200)
 assert(!state.archive.points.includes('BL1'))
 assert.equal(progressOf(state).points.size,73)
 assert.deepEqual(cleanVisits(JSON.parse(JSON.stringify(state))),state)
})
test('所有穴位可累计，备份的长期记录只接收已登记的编号',()=>{
 let state=emptyVisits()
 for(const {id,index} of pointIndex.values())state=addVisit(state,point(id,index))
 const restored=progressOf(cleanVisits(state))
 assert.equal(restored.points.size,totals.points)
 assert.equal(restored.routes.size,totals.routes)
 for(const archive of [null,[],{note:['text']},{points:['<img>']},{areas:['constructor']},{points:['GV999']},
   {routes:'LU'},{tours:['theme:private']},{points:['LU1',{}]},{areas:Array(7).fill('face')}]){
   assert.throws(()=>cleanVisits({...emptyVisits(),archive}))
 }
 assert.deepEqual(cleanVisits({...emptyVisits(),archive:{areas:['face','face']}}).archive,{areas:['face']})
})
test('按本机日历轮换，一天不漂移，跨年、跨月、兴趣重选及全年离线主题均可用',()=>{
 const eve=new Date(2026,11,31,23,59),day=new Date(2027,0,1,0,1)
 assert.equal(dailyTopic(eve).stamp,'12 月 31 日')
 assert.notEqual(dailyTopic(eve).key,dailyTopic(day).key)
 assert.equal(dailyTopic(day).stamp,'1 月 1 日')
 const noon=new Date(2027,0,1,12,59)
 assert.deepEqual(dailyTopic(day),dailyTopic(noon,['__proto__']))
 assert.deepEqual(dailyTopic(noon,['LU','LU']),dailyTopic(day,['LU']))
 for(const choice of [[],...interests.map(id=>[id]),['LU','HT','jgt']]){
   let last
   for(let i=0;i<370;i++){
     const item=dailyTopic(new Date(2028,0,1+i),choice)
     assert.notEqual(item.key,last)
     assert.equal(item.personal,!!choice.length)
     assert(destination(item.key))
     assert(!item.title.includes('undefined'))
     last=item.key
   }
 }
})
