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
