import {lectures,command} from './lectures.js'
import {splitSpeech} from './voice.js'

const $=id=>document.getElementById(id)
export function lecturePlayer({voice,generate,display,freeze,evidence,prepare,questions}){
 const list=$('lectureList'),page=$('lecturePage'),log=$('transcript')
 for(const [key,course] of Object.entries(lectures))list.add(new Option(course.title,key))
 const course=()=>lectures[list.value]
 const slide=()=>course().slides[index]
 let index=0,cursor=0,state='idle',request,cache=new Map()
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
     b.className=i<index?'covered':''
     b.onclick=()=>play(i)
     return b
   }))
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
   cursor=voice.index
   cancel();freeze();state='paused';controls()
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
 async function play(next,at=0){
   if(!course().slides[next])return
   cancel()
   prepare()
   cursor=at;index=next
   const item=slide()
   log.hidden=true;page.hidden=false
   page.scrollTop=0
   $('lectureTitle').textContent=item.title
   display(item)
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
   $('lectureText').replaceChildren(...parts)
   state='playing';controls()
   voice.speak(text,{
     start:cursor,muted:$('silent').checked,
     caption(line,i,silent){
       $('lectureMode').textContent=(reply?.mode==='generated'?'本机 Qwen3':'课程讲稿')+(silent?' · 字幕':' · 朗读')
       parts.forEach((el,j)=>el.classList.toggle('current',i===j))
       const rect=parts[i].getBoundingClientRect(),box=page.getBoundingClientRect()
       if(rect.bottom>box.bottom||rect.top<box.top)page.scrollTop+=rect.top-box.top-8
     },
     done(){
       if(index+1<course().slides.length)return play(index+1)
       state='ended';freeze();controls()
       parts.forEach(el=>el.classList.remove('current'))
       questions()
     }
   })
 }
 function resume(){
   if(!running())play(state==='paused'?index:0,state==='paused'?cursor:0)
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
 list.onchange=stop
 $('lecturePlay').onclick=()=>running()?pause():resume()
 $('lecturePrev').onclick=()=>play(index-1)
 $('lectureNext').onclick=()=>play(index+1)
 $('lectureStop').onclick=stop
 $('lectureRepeat').onclick=()=>play(index)
 $('silent').onchange=()=>{if(running()){pause();resume()}}
 $('lectureSource').onclick=()=>{pause();evidence(slide())}
 $('interrupt').onclick=()=>{conversation();$('query').focus()}
 controls()
 return {pause,stop,conversation,handle,select(id){list.value=id;controls()}}
}
