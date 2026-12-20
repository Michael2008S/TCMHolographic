import {topics as observations} from './observationTopics.js'
import {channels} from './routes.js'
import {terms} from './solarTerms.js'
import {tours} from './seasonTours.js'
import {stages} from './lifeStages.js'
import {passages} from './passageCatalog.js'
import {stops} from './inscriptions.js'
import {studies,studyPieces,studySide} from './detailAtlas.js'
import {nodes,pathBetween} from './graph.js'
import {formulas,pathways} from './study.js'
import {herbs} from './herbs.js'
import {symbols} from './theory.js'
import {relation} from './relations.js'
import {course} from './knowledge.js'
import {lessons} from './cases.js'

// Shared between scene links, the local reading list and the daily card.
// Only catalog coordinates are persisted. Never include quiz answers or text.
export function topicAt({kind,index,step=0}={}){
 if(!Number.isInteger(index)||!Number.isInteger(step)||index<0||step<0)return null
 const entry=kind==='term'?terms[index]:kind==='season'?tours[index]:kind==='life'?stages[index]:null
 if(!entry)return null
 const page=kind==='season'?entry.stops[step]:kind==='life'&&step===1?entry.other:step===0?entry:null
 if(!page)return null
 const label=kind==='term'?entry.name+' · '+page.title:kind==='season'?entry.label+' · '+entry.poem+' · '+page.label:entry.stage+' · '+entry.topic
 return {kind,index,step,label,ids:page.ids}
}
export const topicKey=t=>[t.kind,t.index,t.step||0].join('/')
const digit=(s,max)=>/^(0|[1-9]\d{0,3})$/.test(s)&&+s<=max
const flag=s=>s==='0'||s==='1'
const side=s=>s==='L'||s==='R'
const hex=id=>Array.from(new TextEncoder().encode(id),v=>v.toString(16).padStart(2,'0')).join('')
const nodeFor=token=>{
 if(!/^(?:[a-f0-9]{2}){1,90}$/.test(token))return null
 const id=new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(token.match(/../g).map(p=>parseInt(p,16))))
 return nodes.get(id)
}
export function publicPart(s){
 if(s.kind==='observe')return observations.some(t=>t.id===s.id)?'observe/'+s.id:''
 if(s.exhibit){
   const {type,id,time,outside}=s.exhibit
   if(type==='hand'&&Number.isFinite(time)&&time>=0&&time<=30)return 'hand/'+Math.round(time*100)
   if(type==='land'&&Number.isInteger(id))return 'land/'+id
   if((type==='tube'||type==='flight')&&Number.isFinite(time)&&time>=0&&time<=1&&typeof outside==='boolean')return [type,id,Math.round(time*1000),+outside].join('/')
   return ''
 }
 if(s.topic){
   const t=topicAt(s.topic)
   return t?topicKey(t):''
 }
 const p=s.anatomy?.plate
 if(p?.study)return ['study',p.study,s.anatomy.closeSide,p.focus,p.family?2:+(p.solo>=0)].join('/')
 if(s.kind==='formula'){
   const {id,group,focus,compare}=s.lesson
   return ['formula',id,group,formulas[id].groups[group].ids.indexOf(focus),compare||'-'].join('/')
 }
 if(s.kind==='pathways')return ['pathways',s.lesson.id,s.lesson.branch,s.lesson.step].join('/')
 if(s.kind==='herb')return ['herb',hex(s.id),Math.round(s.time*1000),+s.unison].join('/')
 if(s.kind==='case')return ['case',s.id,+s.normal,Math.round(s.time*1000)].join('/')
 if(s.kind==='pair')return ['pair',s.mode,s.index].join('/')
 if(s.kind==='image')return 'image/'+s.symbol
 if(s.kind==='lesson')return 'lesson/'+s.id
 if(s.kind==='network')return ['net',hex(s.root),s.end?hex(s.end):'-',s.mode,s.side].join('/')
 if(s.kind==='lab'&&s.lab){
   const a=s.lab
   return ['lab',a.primary,a.compare,+a.same,a.enabled.map(Number).join(''),a.depth,a.side,Math.round(a.time*1000)].join('/')
 }
 return null
}
export function publicTarget(parts){
 const [kind,key,a,b,c,d,e,f]=parts
 const count=parts.length
 if(kind==='observe'&&count===2){
   const t=observations.find(item=>item.id===key)
   if(t)return {kind,id:t.id,label:'今日观察 · '+t.name,linkOnly:true}
 }
 if(kind==='hand'&&count===2&&digit(key,3000))return {kind,time:+key/100,label:'肺经手部特写 · '+(+key/100).toFixed(1)+' 秒'}
 if(kind==='land'&&count===2&&digit(key,stops.length))return {kind,index:+key,label:'内经图 · '+(+key?stops[+key-1][0]:'全卷')}
 if(kind==='flight'&&count===4&&(Object.hasOwn(channels,key)||['left','right'].includes(key))&&digit(a,1000)&&flag(b)){
   return {kind,id:key,time:+a/1000,outside:b==='1',label:'沉浸漫游 · '+(channels[key]?.name||passages[key].title)+' · '+Math.round(+a/10)+'%'}
 }
 if(kind==='tube'&&count===4&&Object.hasOwn(passages,key)&&digit(a,1000)&&flag(b)){
   const item=passages[key]
   return {kind,id:key,time:+a/1000,outside:b==='1',label:item.title+' · '+Math.round(+a/10)+'% · '+(+b?'外侧':'内部')}
 }
 if(count===3&&digit(key,23)&&digit(a,2))return topicAt({kind,index:+key,step:+a})
 if(kind==='study'&&count===5&&Object.hasOwn(studies,key)&&side(a)&&digit(b,999)&&(flag(c)||c==='2')){
   const piece=studyPieces(key,a)[+b]
   if(c==='2')return piece?.family?{kind,id:key,side:a,focus:+b,solo:false,family:true,label:studySide(key,a)+piece.family+' · '+piece.label}:null
   if(piece)return {kind,id:key,side:a,focus:+b,solo:!!+c,label:studySide(key,a)+studies[key].title+' · '+piece.label}
 }
 if(kind==='formula'&&count===5&&Object.hasOwn(formulas,key)&&digit(a,99)&&digit(b,99)&&(c==='-'||c!==key&&Object.hasOwn(formulas,c))){
   const item=formulas[key],focus=item.groups[+a]?.ids[+b]
   if(focus)return {kind,label:'方剂配伍 · '+item.name,lesson:{id:key,group:+a,focus,compare:c==='-'?null:c},linkOnly:true}
 }
 if(kind==='pathways'&&count===4&&Object.hasOwn(pathways,key)&&digit(a,pathways[key].branches.length-1)&&digit(b,3))
   return {kind,label:'多路径对读 · '+pathways[key].name,lesson:{id:key,branch:+a,step:+b},linkOnly:true}
 if(kind==='herb'&&count===4&&digit(a,1000)&&flag(b)){
   const id=Object.keys(herbs).find(id=>hex(id)===key)
   if(id)return {kind,id,time:+a/1000,unison:!!+b,label:'传统归经 · '+herbs[id].name}
 }
 if(kind==='case'&&count===4&&Object.hasOwn(lessons,key)&&flag(a)&&digit(b,1000))return {kind,id:key,normal:!!+a,time:+b/1000,label:lessons[key].title}
 if(kind==='pair'&&count===3&&digit(key,2)&&digit(a,+key===2?5:4)){
   const item=relation(+key,+a)
   return {kind,mode:+key,index:+a,label:item.first+' · '+item.last}
 }
 if(kind==='image'&&count===2&&Object.hasOwn(symbols,key)&&key!=='off')return {kind,symbol:key,label:symbols[key]}
 if(kind==='lesson'&&count===2&&Object.hasOwn(course.cards,key)&&['inner','branch','cough','sink','spread','reverse','asthma','reflux','cold'].includes(key))
   return {kind,id:key,label:course.cards[key].title}
 if(kind==='net'&&count===5&&['2d','3d'].includes(b)&&side(c)){
   const start=nodeFor(key),end=a==='-'?null:nodeFor(a)
   if(!start||a!=='-'&&(!end||!pathBetween(start.id,end.id).length))return null
   return {kind,root:start.id,end:end?.id||null,mode:b,side:c,label:'知识网络 · '+start.name+(end?' → '+end.name:''),linkOnly:true}
 }
 if(kind==='lab'&&count===8&&Object.hasOwn(lessons,key)&&Object.hasOwn(lessons,a)&&key!==a&&flag(b)&&/^[01]{3}$/.test(c)&&digit(d,100)&&flag(e)&&digit(f,1000)){
   return {kind,label:'病机沙盘 · '+lessons[key].title,linkOnly:true,lab:{primary:key,compare:a,same:!!+b,enabled:[...c].map(v=>v==='1'),depth:+d,side:+e,time:+f/1000}}
 }
 return null
}
