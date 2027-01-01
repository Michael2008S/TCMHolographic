// Prompt: prompts/six-windows.prompt.md

import {branches,hours,qi,setHour} from './timeAtlasCycles.js'
import {describe} from './timeAtlasYiLab.js'
import {hex,cycle,hourAt,kin,stamp,rankMate,checkedPairings,months} from './timeAtlasYiModel.js'
import {sixLessons,lessonButtons} from './timeAtlasSixEntries.js'
import {sixSlots,windowColumns} from './timeAtlasSixWindowsData.js'

// The three catalogues start at different branches. Use a branch as the key,
// not a column number, even for 子 (00:00 in the atlas).
const terms=Object.keys(sixSlots)
export const sixColumns=windowColumns.map(({branch,names})=>{
 const index=branches.indexOf(branch)
 const h=hourAt(index),hour=hours[h]
 const family=kin.find(([, , ,hand,foot])=>hour.id===hand||hour.id===foot)[0]
 return {branch,names,index,h,hour,gua:cycle[index],lines:stamp(index),match:names.includes(family)?family:null}
})
const find=branch=>sixColumns.find(c=>c.branch===branch)
export const outlineContext={find,kin,hours,qi,rankMate,checkedPairings,months,describe,hex}
export function takeSixTime(time,branch){
 const target=find(branch)
 return !target||time.h===target.h?time.ms:setHour(time,target.h)
}
export function compareSix(from,to){
 const a=find(from).names,b=find(to).names
 return {shared:a.filter(n=>b.includes(n)),enter:b.filter(n=>!a.includes(n)),leave:a.filter(n=>!b.includes(n))}
}
export function sixColumnLabel(c,masked){
 const label=c.hour.label+'，欲解时 '+c.names.join('、')+'，'+c.gua+'卦'
 return masked?label:label+'，配经 '+c.hour.name+(c.match?'，'+c.match+'同名':'')
}

const list=names=>names.join('、')||'无'
function column(c,i){
 const marks=terms.map((n,k)=>'<i class="'+(c.names.includes(n)?(k<3?'yin':'yang'):'')+'"></i>').join('')
 return '<button type="button" id="six'+i+'" data-column="'+i+'"><b>'+c.branch+'</b>'+marks+'<span>'+c.names.length+'</span></button>'
}
export function setupSixWindows($,take,scene){
 $('sixEntries').insertAdjacentHTML('beforeend',lessonButtons())
 const panel=$('sixPanel'),grid=$('sixGrid'),board=$('sixBoard'),outline=$('outlineView')
 const status=$('sixAnnounce')
 const labels=['时辰',...terms,'条数']
 grid.innerHTML='<div aria-hidden="true">'+labels.map(s=>'<span>'+s+'</span>').join('')+'</div>'+sixColumns.map(column).join('')
 const buttons=[...grid.querySelectorAll('button')]
 let selected,pin,masked,opener
 let reader,spatial,lesson,carried,fromGrid,gridScroll,gridEntry,maskScroll
 const trail=[]
 // The dialog's close event is queued. Clear the old reading before
 // handing off, even if another visit starts in the same turn.
 function discardLesson(){
   spatial?.()
   lesson=null
   trail.length=0
   outline.replaceChildren()
   status.textContent=''
 }
 function closeVisit(){
   clearArrival()
   discardLesson()
   panel.close()
 }
 // The host can also close the panel directly. Ignore a late close
 // after a new visit or an explicit handoff.
 panel.addEventListener('close',()=>{
   if(!panel.open&&lesson)discardLesson()
 })
 function clearArrival(){
   for(const [,key] of sixLessons)$(key+'Host')?.removeAttribute('id')
   $('sixArrival')?.remove()
 }
 function paint(){
   clearArrival()
   const c=selected
   for(const [i,b] of buttons.entries()){
     const slot=sixColumns[i]
     b.setAttribute('aria-pressed',String(slot===c))
     b.toggleAttribute('data-pinned',slot===pin)
     b.setAttribute('aria-label',sixColumnLabel(slot,masked)+(slot===pin?'，已固定':''))
     for(const [k,mark] of b.querySelectorAll('i').entries()){
       mark.classList.toggle('same',!masked&&slot.match===terms[k])
     }
   }
   $('sixWhen').textContent=c.hour.label+'　'+c.hour.span
   $('sixNames').textContent=list(c.names)
   $('sixRoute').textContent=masked?'已遮住':c.hour.name
   $('sixGua').textContent=c.gua
   // stamp stores the first line first. The figure reads from the top down.
   $('sixLines').innerHTML=Array.from(c.lines).reverse().map(bit=>bit==='1'?'<i></i>':'<i class="split"></i>').join('')
   $('sixPin').textContent=pin?'取消参照':'固定参照'
   $('sixPin').setAttribute('aria-pressed',String(!!pin))
   $('sixMask').textContent=masked?'显示配经':'遮住配经'
   $('sixLegend').textContent=masked?'配经已遮住。先试读这一列，再显示核对。':'◆ 配经也含该六经名　·　圆点标记当前列'
   $('sixCompare').hidden=!pin
   $('sixPair').textContent=pin?pin.hour.label+' → '+c.hour.label:''
   let diff=''
   if(pin){
     const {shared,enter,leave}=compareSix(pin.branch,c.branch)
     diff='共同 '+list(shared)+' · 加入 '+list(enter)+' · 退出 '+list(leave)
   }
   $('sixDiff').textContent=diff
   $('sixHint').textContent=pin===c?'参照已固定。再选一列，比较两列的组成。':
     c.branch==='丑'?'丑时是三阴的共同一列。寅时也有三行，组成一样吗？':
     c.branch==='寅'?'寅与丑都占三行。寅列有少阳，丑列有太阴。':
     pin?'虚线标出固定的参照，加入和退出都以参照列为准。':
     '固定一列，再选另一时辰，可比较共同、加入和退出的行。'
 }
 function showView(reading){
   clearArrival()
   status.textContent=''
   board.hidden=reading
   outline.hidden=!reading
   panel.setAttribute('aria-labelledby',reading?'olTitle':'sixTitle')
   panel.setAttribute('aria-describedby',reading?'olNotice':'sixNotice')
 }
 function readLine(id,animate=false){
   const previous=trail.at(-1)
   const parent=previous&&reader.lessonKey(previous.lesson)
   outline.innerHTML='<style>'+reader.readingStyle+'</style>'+reader.outlineHtml(lesson,outlineContext,masked,fromGrid,parent,animate)
   reader.lessonFeedback($,lesson,id,parent)
   spatial(lesson,id)
 }
 function displayLesson(s){
   lesson=s
   readLine()
   if(!panel.open)panel.showModal()
   panel.scrollTop=0
   $(reader.firstControl(lesson)).focus({preventScroll:true})
 }
 const routes={}
 $('sixReadLinks').innerHTML=sixLessons.map(([suffix,key,label],i)=>{
   const id=key==='ol'?'sixRead':'six'+suffix
   routes[id]=key
   return `<button id="${id}" type="button"${i<3?'':' class="phOpen"'}>${label}</button>`
 }).join('')
 async function startReading(name,entry){
   fromGrid=!!entry.id
   gridEntry=entry.id
   trail.length=0
   gridScroll=panel.scrollTop
   showView(true)
   if(!reader){
     // An import can outlive this visit. Only the current visit can replace
     // the loading view or focus a button, even if the user reopens it.
     const visit=lesson={}
     const label=sixLessons.find(([,key])=>key===entry.key)[2]
     outline.innerHTML='<div class="olHead"><h2 id="olTitle">'+label+'</h2><button type="button" id="olBack">返回</button></div><p id="olNotice" role="status">正在载入课件…</p>'
     if(!panel.open)panel.showModal()
     panel.scrollTop=0
     $('olBack').focus({preventScroll:true})
     try{
       const {sixOutlines}=await import('./timeAtlasSeminars.js')
       if(lesson!==visit||!panel.open)return
       if(!sixOutlines?.bindSpatial)throw Error('课件版本不一致')
       spatial=sixOutlines.bindSpatial($,scene)
       reader=sixOutlines
     }catch{
       if(lesson===visit&&panel.open)$('olNotice').textContent='课件未能载入，请返回并检查离线安装或网络连接后刷新页面。'
       return
     }
   }
   const initial=reader.startOutline(selected,name)
   displayLesson(entry.key==='ol'?initial:reader.enterLesson(entry.key,initial,outlineContext,entry.mode,null,entry.scope))
 }
 function showGrid(carry){
   const origin=lesson.kind
   if(carry){
     selected=find(lesson.branch)
     carried={column:selected,name:lesson.name}
     paint()
   }
   discardLesson()
   showView(false)
   if(origin)reader.lessonArrival($,origin)
   panel.scrollTop=carry?0:gridScroll
   const target=carry?buttons[sixColumns.indexOf(selected)]:$(gridEntry)
   target.focus({preventScroll:true})
 }
 // Use the same registry for day, study and Yi buttons.
 const lessonEntry=d=>sixLessons.find(([suffix])=>d['six'+suffix]!=null)
 function open(trigger,time){
   if(panel.open)return
   const d=trigger.dataset,target=lessonEntry(d)
   opener=trigger
   discardLesson()
   selected=find(d.phaseScale||d.sixOpen)||find(time.hour.label[0])
   carried=null
   pin=null
   masked=false
   if(d.sixContext!=null)return startReading(d.sixContext,
     {key:'cx',mode:+d.contextMode||0,scope:{part:+d.contextPart,other:+d.contextOther}})
   if(d.sixKeys!=null)return startReading(d.sixKeys,{key:'mk',mode:+d.keysMode||0,scope:+d.keysScope||0})
   if(d.sixPhases!=null)return startReading(d.sixPhases,{key:'ph',mode:d.phaseScale!=null?2:0})
   if(target)return startReading(d['six'+target[0]],{key:target[1],scope:d[target[0].toLowerCase()+'Figure']})
   showView(false)
   paint()
   panel.showModal()
   panel.scrollTop=0
   buttons[sixColumns.indexOf(selected)].focus({preventScroll:true})
 }
 function back(){
   if(lesson?.masked)return readAction('gtMask')
   if(trail.length){
     const previous=trail.pop()
     lesson=previous.lesson
     readLine(previous.id)
     panel.scrollTop=previous.scroll
     return
   }
   if(lesson&&fromGrid)return showGrid(false)
   const key=lesson?.kind
   closeVisit()
   if(key&&reader.fixedLesson(key))reader.lessonArrival($,key,$('studyOptions').contains(opener))
   opener?.focus({preventScroll:true})
 }
 function readAction(id){
   if(sixLessons.some(([,key])=>id===key+'Back'))return back()
   if(!reader||lesson.masked&&!/^gt(Mask|Guess[01])$/.test(id))return
   const key=reader.linkFor(lesson,id)
   if(key){
     const prior=trail[trail.length-1]?.lesson
     // Returning to the same reading keeps the answer, masks and scroll position.
     if(prior?.name===lesson.name&&prior.branch===lesson.branch&&reader.lessonKey(prior)===key&&
        !reader.targetPassage(lesson,key,id))return back()
     trail.push({lesson,id,scroll:panel.scrollTop})
     return displayLesson(reader.enterLesson(key,lesson,outlineContext,undefined,id))
   }
   if(reader.fixedLesson(lesson.kind)&&lesson.mode===3&&/^ol/.test(id))return
   if(id==='olGrid')return showGrid(true)
   const destinations={olTime:'time',olYi:'yi',olFamily:'family',gtMotion:'motion'}
   const study=id==='phMeasure'?[86,{tab:0,branch:+(lesson.branch==='子')}]:reader.studyLink(lesson,id)
   const figure=reader.figureDestination(lesson,id,outlineContext)
   if(study||figure||Object.hasOwn(destinations,id)){
     const {kind:origin,branch,name}=lesson
     const options=study||figure||(origin==='gt'?reader.gateDestination(lesson,masked):undefined)
     closeVisit()
     const ready=take(study?'study':figure?'figure':destinations[id],branch,name,options)
     if(study)Promise.resolve(ready).then(()=>{
       if(!panel.open&&$('screen').open&&!$('studyPlot').hidden&&$('studyChoose').value===String(study[0]))reader.lessonArrival($,origin,true)
     })
     else if(origin)reader.lessonArrival($,origin)
     return
   }
   if(masked&&id.startsWith('gtLimb'))return
   const next=reader.changeOutline(lesson,id,masked)
   if(lesson===next)return
   if(id==='gtMask'&&next.masked)maskScroll=panel.scrollTop
   lesson=next
   readLine(id,/^gt(Flow|Name|Mode|Answer)/.test(id))
   if(id==='gtMask')panel.scrollTop=lesson.masked?0:maskScroll
   if(id==='gtClose'||id==='gtAnswer0')panel.scrollTop=0
 }
 // Nested dialogs can receive a noncancelable native cancel on repeated
 // escapes. Handle the key while this panel still owns it, one level per press.
 panel.addEventListener('keydown',event=>{
   if(event.key!=='Escape'||event.isComposing||event.defaultPrevented)return
   event.preventDefault()
   event.stopPropagation()
   if(!event.repeat)back()
 })
 panel.addEventListener('cancel',event=>{
   event.preventDefault()
   back()
 })
 panel.addEventListener('click',event=>{
   event.stopPropagation()
   const b=event.target.closest('button')
   if(!b||!panel.open)return
   if(lesson)return outline.contains(b)&&readAction(b.id)
   if(Object.hasOwn(routes,b.id))return startReading(carried?.column===selected?carried.name:null,{key:routes[b.id],id:b.id})
   if(b.id==='sixClose')return back()
   if(b.id==='sixTime'||b.id==='sixYi'){
     closeVisit()
     take(b.id==='sixYi'?'yi':'time',selected.branch)
     return
   }
   if(b.id==='sixPin')pin=pin?null:selected
   else if(b.id==='sixMask')masked=!masked
   else if(b.dataset.column!=null)selected=sixColumns[+b.dataset.column]||selected
   else return
   paint()
 })
 grid.addEventListener('keydown',event=>{
   const delta={ArrowLeft:-1,ArrowRight:1}[event.key]
   if(!delta)return
   event.preventDefault()
   const i=buttons.indexOf(event.target)
   const next=buttons[(i+delta+buttons.length)%buttons.length]
   next.focus({preventScroll:true})
   next.click()
 })
 return {open,accepts:d=>d.sixOpen!=null||!!lessonEntry(d)}
}
