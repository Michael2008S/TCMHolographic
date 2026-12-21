import test from 'node:test'
import assert from 'node:assert/strict'
import {creatorSequence} from '../src/pathSequence.js'
import {creatorClip} from '../src/creatorClip.js'
import {channels} from '../src/routes.js'
import {edges} from '../src/graph.js'
import {readingPath,readingPlan,spacedExamples,neighborSides} from '../src/relationPath.js'
import {pointLessons} from '../src/pointLessons.js'
import {channelLessons} from '../src/channelLessons.js'
import {storySteps,fromStep,validatePack} from '../src/extensionPacks.js'
import {describeShare} from '../src/shareLink.js'

const link=(root,end,side='L',mode='2d')=>describeShare({kind:'network',root,end,side,mode,query:'PRIVATE',note:'PRIVATE'})?.hash
function check(path,side,lang='zh-CN'){
 const {from,to}=path
 const hash=link(from,to,side,side==='R'?'2d':'3d')
 const q=creatorSequence(hash,lang)
 assert(q,from+' / '+to)
 assert.deepEqual(q.ids,path.edges.map(e=>e.id))
 assert.deepEqual(q.scenes,readingPlan(path,side).map(s=>fromStep({...s,seconds:10})))
 assert(!JSON.stringify(q).includes('PRIVATE'))
 assert(q.ids.every(id=>q.source.includes(id)))
 assert(q.route.split(' / ').every(Boolean))
 const pack=validatePack({format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'path-test',version:'1.0.0',
   title:q.title,author:'本机作者',license:'CC-BY-4.0',source:q.source,data:{scenes:q.scenes}})
 assert.deepEqual(storySteps(pack),q.steps)
 return q
}
test('704 个双点方向的两侧和正中可完整重建，位置与归属箭头不反转',()=>{
 const routes=Object.values(channels).flatMap(r=>r.points.slice(1).map((p,i)=>[r.points[i].id,p.id]))
 let n=0
 for(const [x,y] of routes.concat(spacedExamples()))for(const [a,b] of [[x,y],[y,x]]){
   const path=readingPath(a,b)
   n++
   for(const side of ['L','R']){
     const q=check(path,side)
     const places=neighborSides(path,side)
     assert.deepEqual(q.steps.filter(s=>s.kind==='point').map(s=>[s.id,s.side]),[[a,places[0]],[b,places[1]]])
     assert.deepEqual(q.steps.filter(s=>s.kind==='belongs').map(s=>s.id),q.ids)
     if(path.between)assert(q.note.includes(path.between))
   }
 }
 assert.equal(n,704)
})
test('已收录的单条、双步、经脉与腕后分镜均可创作，其他路径和外部文字不能带入',()=>{
 const seen=new Set()
 for(const edge of edges)for(const [a,b] of [[edge.from,edge.to],[edge.to,edge.from]]){
   const path=readingPath(a,b)
   if(path){
     seen.add(path.kind)
     for(const lang of ['zh-CN','en','zh-Hant'])check(path,'R',lang)
   }
 }
 let count=0
 for(const m of pointLessons.values()){
   const c=[...channelLessons.values()].find(c=>c.channel===m.channel)
   if(!c)continue
   for(const [a,b] of [[m.point,c.to],[c.to,m.point]])for(const side of ['L','R']){
     check(readingPath(a,b),side);count++
   }
 }
 assert.equal(count,1236)
 for(const kind of ['member','concepts','channel','paired','wrist'])assert(seen.has(kind))
 assert(!creatorClip(link('LU7','LU9')))
 for(const hash of [null,link('LU7','LU10'),link('LU7','LI4'),link('LU7'),link('LU7','LU9')+'?note=secret','#scene/1/route/LU/LU7/R','__proto__'])assert(!creatorSequence(hash))
})
