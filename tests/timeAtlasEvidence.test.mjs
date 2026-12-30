import test from 'node:test'
import assert from 'node:assert/strict'
import {seminars} from '../src/timeAtlasSeminars.js'
import {materialIndex as c} from '../src/timeAtlasStudyContext.js'
import {bookSeminars,goDeeper,shelves} from '../src/timeAtlasLibrary.js'
import {studyTopic} from '../src/timeAtlasStudy.js'
import {resolveReading} from '../src/teacherBooks.js'

const course=v=>seminars.find(m=>m.version===v)
const open=(v,patch={})=>{
 const lesson=course(v),s={...lesson.initial,...patch}
 function read(){
   const view=lesson.render(Object.freeze({...s}),c)
   const [q,choices,a,why]=view.quiz
   assert(q&&why&&choices[a]&&new Set(choices).size===choices.length)
   assert(view.bids.length&&view.cards.length&&view.teachers.length)
   const taught=view.teachers.flatMap(r=>c.bookLessons.get(r.id).rows[r.index].bids)
   assert.deepEqual(view.bids,[...new Set([...view.basis,...taught])])
   for(const b of view.bids)assert.match(b,/^[AB]R[A-HJ-NP-Z2-9]{6}$/)
   assert.doesNotMatch(JSON.stringify(view),/\b(?:undefined|NaN)\b|<script|ISBN|[AB]\d{1,3}\.\d|\d+页|第[一二]册\d|\.pdf#page\b/i)
   if(view.waiting){
     assert(!view.scene?.mark)
     assert.doesNotMatch(view.plot,/data-verdict|选对了|待改/)
   }
   return view
 }
 function pick(key,n=0){
   const x=read()
   assert((x.plot+x.controls).includes('data-study="'+key+'" data-value="'+n+'"'),x.title+' '+key+' '+n)
   lesson.change(s,key,n,c)
   assert.deepEqual(Object.keys(s).sort(),Object.keys(lesson.initial).sort())
   return read()
 }
 return {s,read,pick}
}
const labels=(view,key)=>[...view.plot.matchAll(new RegExp('<button data-study="'+key+'"[^>]*>([^<]+)','g'))].map(m=>m[1])
function choose(trial,key,label){
 const options=labels(trial.read(),key)
 assert.equal(options.length,3)
 assert.equal(new Set(options).size,3)
 const index=options.indexOf(label)
 assert(index>=0,JSON.stringify({options,label}))
 return trial.pick(key,index)
}
const into=(from,state,v)=>goDeeper(from,state).find(o=>o.version===v&&o.practice)?.selection
const atRow=(id,k,v)=>bookSeminars(id,k).find(o=>o.version===v)?.selection
function solve(t,a,b){
 choose(t,'first',a)
 choose(t,'second',b)
 const out=t.pick('grade')
 assert.match(out.title,/两处都对/)
 return out
}
function retained(t,key){
 assert.equal(t.s.checked,0)
 assert.equal(t.s[key==='first'?'second':'first'],-1)
 assert(t.s[key]>=0)
}
test('辨据课只用公开别名，题前不标答案，换题和教师入口保持同一个课堂',()=>{
 for(const m of shelves.filter(l=>l.version>=151)){
   const v=m.version
   for(const q of [m.name,...Object.keys(m.words)]){
     const patch=studyTopic(q).selection
     for(const privateIndex of [null,{find:()=>[],pathFor:()=>undefined}]){
       const hit=resolveReading('查书 '+q,{privateIndex})
       assert.deepEqual(hit.targets.find(t=>t.version===v).selection,patch)
     }
     const t=open(v,patch),x=t.read()
     assert(x.waiting)
     assert.equal(x.basis.length,new Set(x.basis).size)
     for(const id of x.cards)assert.match(id,/^(P[AB]R[A-HJ-NP-Z2-9]{6}|[MC]\d\d)$/)
     for(const r of x.teachers)assert(atRow(r.id,r.index,v))
     t.pick('second',1);t.pick('first',2)
     const checked=t.pick('grade')
     assert.equal(checked.waiting,false)
     assert.deepEqual(checked.cards,x.cards)
     assert(t.pick('nextPair').waiting)
     assert.deepEqual([t.s.first,t.s.second],[-1,-1])
     assert.deepEqual(t.pick('restart'),open(v).read())
   }
   for(const row of m.rows){
     const [id,k]=row.split('.'),s=atRow(id,+k,v)
     const result=open(v,s).read()
     assert(result.teachers.some(t=>t.id===id&&t.index===+k),v+' '+row)
   }
 }
})

test('V5.151 复述共源，撤去丙不抹去甲，点线只换焦点',()=>{
 for(const k of [0,1]){
   const t=open(151,{caseNo:k})
   const x=solve(t,'两条','另作比喻')
   assert.equal(x.scene.lights.length,1)
   assert.deepEqual(into(136,x.links[0].selection,151),{caseNo:k})
   assert.equal(t.pick('edge',2).waiting,false)
   t.pick('record',1);retained(t,'second')
   assert.match(t.read().plot,/甲乙共用/)
   choose(t,'first','一条');t.pick('grade')
   const empty=t.pick('image',0);retained(t,'first')
   assert.match(empty.plot,/丙未接入/)
   assert.equal(empty.cards.length,4)
   choose(t,'second','暂放图外')
   assert.match(t.pick('grade').title,/两处都对/)
   if(!k)for(const i of [2,3,4]){
     t.pick('image',i)
     assert.match(solve(t,'一条','另作比喻').plot,/风|雷|火/)
   }
 }
})
