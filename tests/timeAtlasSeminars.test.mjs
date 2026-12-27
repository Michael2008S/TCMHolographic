import test from 'node:test'
import assert from 'node:assert/strict'
import {shelves,goDeeper,bookSeminars} from '../src/timeAtlasLibrary.js'
import {lessons,studyTopic} from '../src/timeAtlasStudy.js'
import {seminars} from '../src/timeAtlasSeminars.js'
import {materialIndex} from '../src/timeAtlasStudyContext.js'
import {studyPages} from '../src/teacherStudy.js'
import {at,read} from '../src/timeAtlasCycles.js'

const ctx={...materialIndex,clock:read(at('2026-09-25','04:00'))}
const moduleFor=v=>[...lessons,...seminars].find(m=>m.version===v)
const view=(v,s={})=>{
 const m=moduleFor(v)
 assert(m,'课次 '+v)
 return m.render({...m.initial,...s},ctx)
}
function check(v,s){
 const x=view(v,s)
 for(const k of ['title','plot','bodyText','contrast','refs','caption','controls']){
  assert.equal(typeof x[k],'string',k+' '+v)
  assert(x[k].length>1,k+' '+v)
  assert.doesNotMatch(x[k],/\b(?:undefined|NaN|Infinity|null)\b|<script|javascript:/i)
 }
 assert(studyPages(x.refs).length,x.title+' 页序')
 const [q,choices,correct,a]=x.quiz
 assert(q&&a&&choices[correct],x.title)
 assert.equal(new Set(choices).size,choices.length)
 const teacherNames=(x.teachers||[]).map(t=>t.label||ctx.bookLessons.get(t.id)?.title)
 assert.equal(new Set(teacherNames).size,teacherNames.length,'教师入口重名 '+x.title)
 for(const {id,index} of x.teachers||[]){
   const item=ctx.bookLessons.get(id)
   assert(item,id)
   if(index!==undefined)assert(item.rows[index],id+' '+index)
 }
 for(const link of x.links||[]){
  const dest=view(link.version,link.selection)
  assert(dest.title&&!dest.title.includes('undefined'),x.title)
 }
 return x
}
test('联读目录、精确问法、教师依据和旧课入口逐项对齐',()=>{
 assert.deepEqual(shelves.map(t=>t.version),seminars.map((m,i)=>i+25))
 assert.deepEqual(seminars.map(m=>m.version),shelves.map(m=>m.version))
 for(const {name,version,words} of shelves){
   for(const [word,selection] of [[name,{}],...Object.entries(words)]){
     assert.deepEqual(studyTopic('请问什么是'+word+'？'),{mode:7,version,selection},word)
     check(version,selection)
   }
 }
 for(const shelf of shelves)for(const id of Object.keys(shelf.teachers)){
   assert(ctx.bookLessons.has(id),id)
   const t=bookSeminars(id).find(t=>t.version===shelf.version)
   assert.equal(t.name,shelf.name)
   check(t.version,t.selection)
 }
 for(const l of lessons)for(const patch of [{},...Object.values(l.words)]){
   const s={...l.initial,...patch}
   for(const link of goDeeper(l.version,s))check(link.version,link.selection)
 }
 for(const q of ['我该服什么药','我的脉象正常吗','两册联读给我推荐穴位','constructor','<script>'])assert.equal(studyTopic(q),undefined)
})
test('V5.25 全部五输穴左右侧带入，腑经不直连同名五脏，心包三焦保留选择',()=>{
 let n=0
 for(const [channel,r] of ctx.shuRows.entries())for(const [shu,q] of r.points.entries())for(const side of [0,1]){
  const source={channel,shu,side,tab:1}
  const dest=goDeeper(19,source)[0]
  const {scene,teachers,links}=check(25,dest.selection)
  assert.deepEqual([scene.mark.id,scene.mark.side,teachers[0].id],[q.code,side,q.code])
  assert.deepEqual(links[0].selection,source)
  const comparison=check(25,{...dest.selection,layer:2})
  if(!r.yin||r.id==='PC')assert(!comparison.scene)
  if(['TE','PC'].includes(r.id))assert.equal(comparison.links.length,2)
  assert.equal(view(19,links[0].selection).scene.mark.id,q.code)
  n++
 }
 assert.equal(n,120)
 for(let organ=0;organ<5;organ++)for(let inner=0;inner<5;inner++){
   const x=check(25,{tab:1,organ,inner}),target=view(20,{organ,inner}).links[0]
   assert.deepEqual(x.links[0].selection,target.selection)
   if(organ===3&&inner===4)assert.equal(view(13,target.selection).title,'肺行水')
 }
 assert.match(check(25,{tab:2,volume:0}).title,/桂枝汤/)
 assert.match(check(25,{tab:2,volume:1}).title,/水液/)
})

test('V5.26　T54 九线索按步回查，古今表、互藏和五输相互独立',()=>{
 const bids=['B43.4','B45.6','B45.9','B46.3','B46.6','B47.9','B48.3','B49.5','B49.7']
 const limits=new Set()
 for(const [clue,bid] of bids.entries())for(let stage=0;stage<5;stage++){
   const x=check(26,{clue,stage})
   assert(x.refs.includes(bid))
   if(stage===4)limits.add(x.bodyText)
 }
 assert.equal(limits.size,9)
 for(let basis=0;basis<3;basis++){
   const x=check(26,{tab:1,basis})
   assert(x.title.includes(['古文配火','今文配金','金中之火'][basis]))
   assert.equal(x.teachers[0].index,[1,0,2][basis])
   assert.match(view(25,x.links.at(-1).selection).title,/LU10/)
 }
 for(let trait=0;trait<3;trait++)assert.equal(check(26,{tab:2,trait}).title.includes('撤回'),trait===1)
 for(let order=0;order<3;order++)for(let limit=0;limit<3;limit++)check(26,{tab:3,order,limit})
 assert.deepEqual(goDeeper(20,{organ:3,inner:1})[1].selection,{tab:1,basis:2})
})

test('V5.27　表 10 与续表对齐，转引缺项不跨行补齐，另四脏不套用三例',()=>{
 const m=moduleFor(27)
 const clocks=['2026-04-20','2026-12-18'].map(d=>read(at(d)))
 const s={...m.initial}
 for(const [i,expected] of [0,4].entries()){
   m.change(s,'useTime',i,{clocks})
   assert.equal(s.season,expected)
 }
 const classic=['起','愈','缺项','甚','持'],states=['旺','休','囚','死','相']
 for(let season=0;season<5;season++){
   for(const source of [0,1]){
     const x=check(27,{season,source})
     assert(x.title.includes(classic[season]+' / 休王 '+states[season]))
     assert.equal(x.teachers[0].index,source)
     assert.equal(x.links[0].selection.season,season)
     assert(x.refs.includes(source?'376–378':'377'))
   }
   for(let caseNo=0;caseNo<3;caseNo++){
     const trial=check(27,{tab:1,season,caseNo})
     assert.equal(trial.teachers[0].index,caseNo+1)
     if(season===2)assert.match(trial.plot,/未单列/)
   }
   for(let other=0;other<4;other++)assert.doesNotMatch(check(27,{tab:2,season,other}).plot,/上炎|郁结|寒凝/)
 }
 check(27,{tab:3})
})

test('V5.28　四格、四气三问与四组对读分别接教师原行',()=>{
 for(let term=0;term<6;term++)check(28,{term})
 for(const [form,label] of ['气化形','形化气','形化形','气化气'].entries()){
   const x=check(28,{tab:1,form})
   assert(x.title.startsWith(label))
   assert(x.refs.includes('267')&&x.contrast.includes('编者'))
 }
 for(let kind=0;kind<4;kind++)for(let ask=0;ask<3;ask++){
   const x=check(28,{tab:2,kind,ask})
   assert.equal(x.links[0].selection.qi,kind+10)
   if(ask===1&&kind>=2)assert(x.title.includes(kind===2?'脉内':'脉外'))
 }
 for(const [pair,n] of [3,4,2,2].entries())for(let readingNo=0;readingNo<n;readingNo++){
   const v=check(28,{tab:3,pair,readingNo})
   if(pair===1&&[0,2].includes(readingNo)){
     assert.equal(v.links[0].selection.job,readingNo===0?4:2)
     assert.equal(v.links[1].selection.role,readingNo===0?0:1)
   }
 }
})
