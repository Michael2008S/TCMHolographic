import {mountStop} from './courseStop.js'
import {word} from './timeWords.js'
import {courseLook} from './coursePrompts.js'
export {courseLook,lookTitles} from './coursePrompts.js'

export function mountCourseLook(root,lesson,{jump,pause,refs,companion,compareWrist}){
 const w=(cn,en)=>word(cn,en,lesson.lang)
 let current,next=companion,navigating=false
 const history=[]
 function add(tag,text,id,handler){
   const el=document.createElement(tag)
   if(id)el.id=id
   el.textContent=text
   if(handler)el.onclick=handler
   root.append(el)
   return el
 }
 function openAt(index){
   jump(index)
   root.open=true
   root.querySelector('summary').focus()
 }
 function render(i,moving){
   // Do not leave a hold question visible during interpolation.
   const slot=i+'/'+moving
   if(current===slot)return
   current=slot
   root.replaceChildren()
   root.open=false
   const from=next
   next=undefined
   if(!navigating)history.length=0
   navigating=false
   const label=n=>w('第 '+(n+1)+' 幅','Step '+(n+1))+' · '+lesson.steps[n].label
   add('summary',w('看图答一问 · 来回对照','Look and compare'))
   render.companion=undefined
   if(moving){
     add('p',w('两幅之间只看变化。到定格后再答。','Watch the transition. Answer at a stop.'))
     add('button',label(i),'lookStop',()=>openAt(i))
     add('button',label(i+1),'lookNextStop',()=>openAt(i+1))
     add('small',w('选择一个定格后才能交给同伴。','Choose a stop before sharing.'))
     return
   }
   const {question,choices,answer,hint,to}=courseLook(lesson,i)
   const step=lesson.steps[i]
   add('small',w('编者提问 · 不计分，不保存','Editorial prompt · No score or record'))
   add('h4',question,'lookQuestion')
   for(const [k,choice] of choices.entries()){
     const b=add('button',choice,'lookChoice'+k,()=>{
       pause()
       root.querySelectorAll('[aria-pressed]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
       reply.textContent=(k===answer?w('和本幅一致。','Matches the view. '):w('再看一眼。','Look again. '))+step.text
     })
     b.setAttribute('aria-pressed','false')
   }
   const reply=add('p','','lookReply')
   reply.setAttribute('role','status')
   add('p',hint,'lookHint')
   if(step.arrows)add('small',step.arrows.join('\n'),'lookDirection')
   const other=from??to
   if(lesson.kind==='motion'||from!=null)render.companion=other
   function go(target,peer,back=false){
     if(!back){
       history.push({i,from})
       if(history.length>24)history.shift()
     }
     navigating=true
     next=peer
     openAt(target)
   }
   const pair=add('button',(from==null?w('对照 ','Compare '):w('回到 ','Back to '))+label(other),'lookPair',()=>{
     if(compareWrist)return compareWrist({at:other,peer:i,panel:'look'})
     go(other,i)
   })
   pair.setAttribute('aria-controls','courseModel')
   add('button',w('查本幅依据','Check sources'),'lookSource',()=>{
     pause()
     refs.open=true;refs.querySelector('summary').focus()
   })
   if(lesson.kind==='motion')mountStop(root,lesson,i,other,pause,()=>pair.click(),action=>{
     if(action==='next'&&i+1<lesson.steps.length){go(i+1);return true}
     if(action==='back'&&history.length){
       const previous=history.pop()
       go(previous.i,previous.from,true)
       return true
     }
     return false
   })
 }
 return render
}
