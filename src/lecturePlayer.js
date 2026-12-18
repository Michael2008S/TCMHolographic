import {lectures,command} from './lectures.js'
import {groups as categories} from './learning.js'
import {splitSpeech} from './voice.js'

const $=id=>document.getElementById(id)
export function lecturePlayer({voice,generate,display,freeze,evidence,prepare,questions,learning,onEnd,onReview}){
 const list=$('lectureList'),page=$('lecturePage'),log=$('transcript')
 const groups=new Map()
 for(const [key,item] of Object.entries(lectures)){
   const label=categories[key]
   if(!groups.has(label)){
     const group=document.createElement('optgroup')
     group.label=label;list.append(group);groups.set(label,group)
   }
   groups.get(label).append(new Option(item.title,key))
 }
 const course=()=>lectures[list.value]
 const slide=()=>course().slides[index]
 let index=0,cursor=0,position=null,state='idle',request,cache=new Map()
 const running=()=>state==='playing'||state==='loading'
 function controls(){
   const slides=course().slides
   $('lecturePlay').textContent=running()?'暂停':state==='paused'?'继续讲课':state==='ended'?'重新讲课':'开始讲课'
   $('lectureDeck').hidden=state==='idle'
   $('lectureCount').textContent=(index+1)+' / '+slides.length
   $('lecturePrev').disabled=!index
   $('lectureNext').disabled=index===slides.length-1
   $('lectureSteps').replaceChildren(...slides.map((s,i)=>{
     const b=document.createElement('button')
     b.title=(i+1)+' · '+s.title
     b.setAttribute('aria-label',b.title)
     b.setAttribute('aria-current',String(i===index))
     b.className=learning.course(list.value)?.done.includes(i)?'covered':''
     b.onclick=()=>play(i)
     return b
   }))
   $('bookmark').hidden=state!=='paused'
   if(state==='paused')$('bookmark').textContent='暂停在「'+slide().title+'」第 '+(cursor+1)+' 句'
   $('lectureRepeat').disabled=state==='loading'
   $('lectureMode').textContent=({loading:'本机教师正在备课…',paused:'已暂停',ended:'本课结束',playing:'正在讲解'})[state]||''
 }
 function cancel(){
   request?.abort();request=null
   voice.stop();voice.stopMic()
 }
 function pause(){
   if(!running())return
   if(state==='loading')$('lectureText').textContent=slide().text
   if(state==='playing')cursor=voice.index
   cancel();position=freeze();state='paused';controls()
 }
 function conversation(){
   pause()
   page.hidden=true;log.hidden=false
   log.scrollTop=log.scrollHeight
   questions()
 }
 function stop(){
   if(state!=='idle')freeze()
   cancel()
   state='idle';index=cursor=0;cache.clear()
   controls();conversation()
 }
 async function play(next,at=0,restore=null){
   if(!course().slides[next])return
   cancel()
   prepare()
   cursor=at;index=next
   learning.visit(list.value,index,cursor)
   const item=slide()
   log.hidden=true;page.hidden=false
   page.scrollTop=0
   $('lectureTitle').textContent=item.title
   display(item,restore)
   let reply=cache.get(index)
   if(!reply&&item.question&&generate){
     state='loading';controls()
     $('lectureText').textContent='正在核对本节图谱关系…'
     const job=request=new AbortController()
     reply=await generate(item.question,[],job)
     if(request!==job)return
     request=null
     cache.set(index,reply)
   }
   const text=reply?.text||item.text
   const parts=splitSpeech(text).map(line=>{
     const span=document.createElement('span')
     span.textContent=line
     return span
   })
   if(cursor>=parts.length)cursor=0
   $('lectureText').replaceChildren(...parts)
   state='playing';controls()
   voice.speak(text,{
     start:cursor,muted:$('silent').checked,
     caption(line,i,silent){
       cursor=i;learning.visit(list.value,index,i)
       $('lectureMode').textContent=(reply?.mode==='generated'?'本机 Qwen3':'课程讲稿')+(silent?' · 字幕':' · 朗读')
       parts.forEach((el,j)=>el.classList.toggle('current',i===j))
       const rect=parts[i].getBoundingClientRect(),box=page.getBoundingClientRect()
       if(rect.bottom>box.bottom||rect.top<box.top)page.scrollTop+=rect.top-box.top-8
     },
     done(){
       learning.complete(list.value,index)
       const review=learning.checkpoint(list.value,index)
       if(index+1<course().slides.length){
         if(!review)return play(index+1)
         // Save the following section before opening a short remedial quiz.
         freeze();state='paused';position=null;cursor=0;index++
         learning.visit(list.value,index,cursor)
         controls()
         return onReview(review)
       }
       state='ended';freeze();controls()
       parts.forEach(el=>el.classList.remove('current'))
       questions()
       if(review&&!learning.prefs.autoQuiz)onReview(review)
       else onEnd(list.value)
     }
   })
 }
 function resume(){
   if(state==='paused')play(index,cursor,position)
   else if(!running())play(0)
 }
 function jump(id,section,line=0){
   if(!lectures[id]?.slides[section])return
   stop();list.value=id
   play(section,line)
 }
 function handle(raw){
   const action=command(raw)
   if(action==='silence'){pause();voice.stop();return true}
   if(action==='start'){play(0);return true}
   if(state==='idle'||!action)return false
   if(action==='pause')pause()
   if(action==='stop')stop()
   if(action==='resume')resume()
   if(action==='prev')play(index-1)
   if(action==='next')play(index+1)
   if(action==='repeat')play(index)
   return true
 }
 list.onchange=()=>{prepare();stop()}
 $('lecturePlay').onclick=()=>running()?pause():resume()
 $('lecturePrev').onclick=()=>play(index-1)
 $('lectureNext').onclick=()=>play(index+1)
 $('lectureStop').onclick=()=>{prepare();stop()}
 $('lectureRepeat').onclick=()=>play(index)
 $('silent').onchange=()=>{if(running()){pause();resume()}}
 $('lectureSource').onclick=()=>{pause();evidence(slide())}
 $('interrupt').onclick=()=>{conversation();$('query').focus()}
 controls()
 return {pause,stop,conversation,handle,resume,jump,get course(){return list.value},get section(){return state==='idle'?undefined:index},get running(){return running()},get paused(){return state==='paused'},select(id){if(!this.paused)list.value=id;controls()}}
}
