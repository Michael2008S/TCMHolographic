import {lectures} from './lectures.js'
import {bank,byCourse} from './quiz.js'

export const topics=Object.keys(lectures)
export const sectionCount=topics.reduce((n,id)=>n+lectures[id].slides.length,0)
export const groups=Object.fromEntries(topics.map(id=>{
 const {slides}=lectures[id],first=slides[0]
 const group=first.route?'十四经脉精读':first.kind!==undefined||id==='lungQi'?'中医基础理论':
   first.branch!==undefined?'症状对读':slides.some(s=>s.group!==undefined)?'方剂配伍':
   slides.some(s=>s.phase!==undefined)?'脏腑病机':'归经与经脉总览'
 return [id,group]
}))
export const options={
 focus:['全部专题',...new Set(Object.values(groups))],
 rate:['1','0.8','1.2','1.5'],delay:['3','5','8'],sensitivity:['标准','灵敏','抗干扰'],
 silence:['750','500','1100'],autoResume:[true,false],autoQuiz:[false,true],reviewOnPlay:[false,true],silent:[false,true]
}
export const storageKey='guanluo.learning.v1'
function preferences(raw){
 return Object.fromEntries(Object.entries(options).map(([k,values])=>[k,values.includes(raw?.[k])?raw[k]:values[0]]))
}
const valid=n=>Number.isSafeInteger(n)&&n>=0
function read(raw){
 const courses={},scores={}
 if(raw?.version===1){
   for(const id of topics){
     const r=raw.courses?.[id]
     const inRange=n=>valid(n)&&n<lectures[id].slides.length
     if(!inRange(r?.index)||!Array.isArray(r.done))continue
     courses[id]={index:r.index,line:valid(r.line)&&r.line<100?r.line:0,done:[...new Set(r.done.filter(inRange))],
       at:valid(r.at)?r.at:0,ended:r.ended===true}
   }
   for(const id of bank.keys()){
     const s=raw.scores?.[id]
     if(valid(s?.tries)&&s.tries>0&&s.tries<1e8&&valid(s.hits)&&s.hits<=s.tries){
       scores[id]={tries:s.tries,hits:s.hits,wrong:s.wrong===true&&s.hits<s.tries,at:valid(s.at)?s.at:0}
     }
   }
 }
 return {version:1,courses,scores,prefs:preferences(raw?.version===1?raw.prefs:null)}
}

// Only course indices, answer counts and explicit preferences cross page loads.
export function learning(getStore=()=>window.localStorage){
 let data=read(),persistent=true
 try{data=read(JSON.parse(getStore().getItem(storageKey)))}catch{persistent=false}
 function save(){
   try{getStore().setItem(storageKey,JSON.stringify(data));persistent=true}catch{persistent=false}
 }
 function visit(id,index,line){
   const r=data.courses[id]
   if(r?.index===index&&r.line===line&&!r.ended&&recent()===id)return
   data.courses[id]={index,line,at:Date.now(),done:r?.done||[],ended:false}
   save()
 }
 function complete(id,index){
   const r=data.courses[id]
   if(!r||r.index!==index)return
   if(!r.done.includes(index))r.done.push(index)
   r.ended=index===lectures[id].slides.length-1
   r.at=Date.now()
   save()
 }
 function record(id,correct){
   if(!bank.has(id))return
   const s=data.scores[id]??={tries:0,hits:0}
   s.tries++;s.hits+=Number(correct);s.wrong=!correct;s.at=Date.now()
   save()
 }
 function stats(course){
   let tries=0,hits=0,done=0,finished=0,wrong=0
   for(const id of course?[course]:topics){
     const n=data.courses[id]?.done.length||0
     done+=n
     if(n===lectures[id].slides.length)finished++
     for(const q of byCourse[id]){
       const s=data.scores[q.id]
       if(s){tries+=s.tries;hits+=s.hits;if(s.wrong)wrong++}
     }
   }
   return {done,finished,tries,hits,wrong,accuracy:tries?Math.round(hits/tries*100)+'%':'—'}
 }
 function recent(){
   return Object.keys(data.courses).sort((a,b)=>data.courses[b].at-data.courses[a].at)[0]
 }
 function position(id){
   const r=data.courses[id]
   if(r&&!r.ended)return {index:r.index,line:r.line}
   const index=lectures[id].slides.findIndex((s,i)=>!r?.done.includes(i))
   return {index:Math.max(0,index),line:0}
 }
 // Revisit unresolved mistakes, then unseen questions and less recent successes.
 function practice(course,index){
   const result=course?byCourse[course].slice():[...bank.values()].filter(q=>data.scores[q.id]?.wrong)
   const rank=q=>data.scores[q.id]?.wrong?0:!data.scores[q.id]?1:2
   const age=q=>data.scores[q.id]?.at||0
   return result.sort((a,b)=>rank(a)-rank(b)||Number(b.index===index)-Number(a.index===index)||age(a)-age(b))
 }
 function checkpoint(course,index){
   if(!data.prefs.reviewOnPlay)return
   return byCourse[course].find(q=>q.index===index&&data.scores[q.id]?.wrong)
 }
 function recommend(){
   const focus=data.prefs.focus
   const pool=topics.filter(id=>focus===options.focus[0]||focus===groups[id])
   const weak=practice().find(q=>pool.includes(q.course))
   if(weak)return {course:weak.course,index:weak.index,line:0,reason:'上次答错了这节的题，建议重听后再练。'}
   const unfinished=pool.filter(id=>data.courses[id]&&!stats(id).finished)
     .sort((a,b)=>data.courses[b].at-data.courses[a].at)[0]
   if(unfinished)return {course:unfinished,...position(unfinished),reason:'接着上次的进度，补完还没学完的小节。'}
   const next=pool.find(id=>!data.courses[id])
   if(next)return {course:next,index:0,line:0,reason:'按学习方向，下一课从'+groups[next]+'开始。'}
   const course=pool.sort((a,b)=>stats(a).tries-stats(b).tries)[0]
   return {course,index:0,line:0,reason:'这个方向已学完，建议回顾练习较少的专题。'}
 }
 return {visit,complete,record,stats,recent,position,practice,recommend,checkpoint,
   get persistent(){return persistent},get prefs(){return data.prefs},
   course:id=>data.courses[id],score:id=>data.scores[id],
   set(key,value){data.prefs=preferences({...data.prefs,[key]:value});save()},
   clear(){data=read();save()}
 }
}
