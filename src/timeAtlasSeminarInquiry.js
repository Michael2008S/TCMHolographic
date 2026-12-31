import {transfer} from './timeAtlasSeminarExamples.js'
import {workshop,original,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'
import {pick,text,path,figure} from './timeAtlasStudyKit.js'

// 所见段号和延伸阅读分开。扩读卡可能横跨几段，不能反过来为当前判断补证。
const words=s=>s.split(' ').filter(Boolean)
export function inquiry(version,initial,cards,teachers,pages,change){
 return studio(version,{...initial,proofStep:0},cards,teachers,[...pages,transfer(version)],(s,k,n,c)=>{
   if(k==='proofStep')s.proofStep=n
   else if(change)change(s,k,n,c)
   else s[k]=n
 })
}

// 共用教师行、比较材料和历史复原。新课的换例由课内条件控制。
export function studio(version,initial,cards,teachers,pages,change){
 const references=words(teachers).map(row=>row.split('.'))
 const lesson=workshop(version,initial,cards,pages,(s,k,n,c)=>{
   if(k==='restart'){Object.assign(s,lesson.initial);return}
   if(change)change(s,k,n,c)
   else s[k]=n
 })
 const render=lesson.render
 lesson.render=(s,c)=>{
   const view=render(s,c)
   const order=view.rows||references.map((_,i)=>i)
   view.teachers=order.map(i=>{
     const [id,k]=references[i],item=c.bookLessons.get(id),r=item.rows[+k]
     const shared=r.bids.some(b=>view.bids.includes(b))
     return original(id,+k,(shared?'同段':'旁读')+' · '+item.title+' · '+(+k+1))
   })
   for(const id of words(view.more||''))view.teachers.push(original(id,undefined,'另读 · '+c.bookLessons.get(id).title))
   const keys=view.bids.map(b=>'P'+b)
   view.cards.sort((a,b)=>(keys.includes(a)?keys.indexOf(a):Infinity)-(keys.includes(b)?keys.indexOf(b):Infinity))
   if(view.bids.length>1&&view.compareBids!==false)view.compareBids??=view.bids.slice(0,2)
   view.controls+='<div class="studyRestore"><small>改一处，重看依据</small>'+pick('restart',0,'本课复原')+'</div>'
   return view
 }
 return lesson
}

export const on=(mask,i)=>Boolean(mask&(1<<i))
export function sources(title,mask,labels,key='mask',states=['暂藏 · 恢复','已列 · 收起']){
 return '<div class="studyGroup" role="group" aria-label="'+title+'"><small>'+title+'</small><div class="studySources">'+
  labels.map((label,i)=>pick(key,mask^(1<<i),label+'<span>'+states[Number(on(mask,i))]+'</span>',on(mask,i))).join('')+'</div></div>'
}
export const present=(mask,ids)=>ids.filter((id,i)=>id&&on(mask,i)).join(' ')
export const ledger=(rows)=>'<div class="studyLedger">'+rows.filter(Boolean).map(([term,note,reason,ok=true])=>
 '<div'+(ok?'':' class="waiting"')+'><b>'+term+'</b><span>'+note+(reason?'<small>'+reason+'</small>':'')+'</span></div>').join('')+'</div>'
// Independent witnesses. Each route can be withheld without erasing its subject.
export function witnesses(entries){
 return ledger(entries.map(([subject,ids,yes='有据',no='本组待查'])=>[subject,ids||no,ids?yes:'',!!ids]))
}
export const arrow=(x,y,x2,y2,tone=mint)=>{
 const angle=Math.atan2(y2-y,x2-x)
 const end=a=>(x2-7*Math.cos(angle+a)).toFixed(2)+' '+(y2-7*Math.sin(angle+a)).toFixed(2)
 return path('M'+x+' '+y+'L'+x2+' '+y2+'M'+end(.55)+'L'+x2+' '+y2+'L'+end(-.55),tone,1.8)
}
export const tag=(x,y,name,tone=mint,w=88,size=14)=>'<rect x="'+(x-w/2)+'" y="'+(y-17)+'" width="'+w+'" height="34" rx="10" stroke="'+tone+'" fill="#0c2729"/>'+text(x,y,name,tone,size)
// 可逐列读的判断图。短标签标出条件，理由始终留在图外的文字栏。
export function fork(title,center,branches){
 const h=branches.length*58+12,mid=h/2
 let svg=tag(47,mid,center,gold,84)
 branches.forEach(([verb,name,visible=true],i)=>{
  const y=35+58*i,tone=visible?mint:blue
  svg+=path('M89 '+mid+'H103V'+y+'H111',visible?ink:blue,1.6,visible?'':'stroke-dasharray="3 5"')
  svg+=text(155,y,visible?verb:'待查',tone,13)
  svg+=visible?arrow(199,y,211,y):text(205,y,'…',blue)
  svg+=tag(265,y,name,tone,96,14)
 })
 return figure(title,h,svg)
}
