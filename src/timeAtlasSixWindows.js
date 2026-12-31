// Prompt: prompts/six-windows.prompt.md

import {branches,hours,qi,setHour} from './timeAtlasCycles.js'
import {cycle,hourAt,kin,stamp,rankMate,checkedPairings} from './timeAtlasYiModel.js'
import {sixSlots} from './timeAtlasSixWindowsData.js'

// The three catalogues start at different branches. Use a branch as the key,
// not a column number, even for 子 (00:00 in the atlas).
const terms=Object.keys(sixSlots)
export const sixColumns=Array.from('亥子丑寅卯辰巳午未申酉戌',branch=>{
 const index=branches.indexOf(branch)
 const h=hourAt(index),hour=hours[h]
 const names=terms.filter(name=>sixSlots[name].includes(branch))
 const family=kin.find(([, , ,hand,foot])=>hour.id===hand||hour.id===foot)[0]
 return {branch,names,h,hour,gua:cycle[index],lines:stamp(index),match:names.includes(family)?family:null}
})
const find=branch=>sixColumns.find(c=>c.branch===branch)
export const outlineContext={find,kin,hours,qi,rankMate,checkedPairings}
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
export function setupSixWindows($,take){
 const panel=$('sixPanel'),grid=$('sixGrid'),board=$('sixBoard'),outline=$('outlineView')
 const status=$('sixAnnounce')
 const labels=['时辰',...terms,'条数']
 grid.innerHTML='<div aria-hidden="true">'+labels.map(s=>'<span>'+s+'</span>').join('')+'</div>'+sixColumns.map(column).join('')
 const buttons=[...grid.querySelectorAll('button')]
 let selected,pin,masked,opener
 let reader,lesson,carried,fromGrid,gridScroll,gridEntry,maskScroll
 const trail=[]
 function clearArrival(){
   $('gtHost')?.removeAttribute('id')
   $('gtArrival')?.remove()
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
   const parent=trail.at(-1)
   outline.innerHTML=reader.outlineHtml(lesson,outlineContext,masked,fromGrid,
     parent&&reader.lessonKey(parent.lesson),animate)
   if(lesson.kind==='gt')return reader.gateFeedback($,lesson,id)
   if(parent?.lesson.kind==='gt'||id==='olGates'||id==='evGates')reader.gateArrival($)
   status.textContent=lesson.topic==null?'':id?.startsWith('evAnswer')?
    $('evMark').textContent+'。'+$('evReason').textContent:
    id==='evNext'?$('evClaim').textContent:
    '主读'+lesson.name+'，'+$('evSupport').textContent+'。参照'+lesson.peer+'，'+$('evPeerSupport').textContent+'。'
   if(id)$(id)?.focus({preventScroll:true})
 }
 function displayLesson(s){
   lesson=s
   readLine()
   if(!panel.open)panel.showModal()
   panel.scrollTop=0
   $(lesson.kind==='gt'?'gtMode0':lesson.topic==null?'olName'+terms.indexOf(lesson.name):'evTopic'+lesson.topic).focus({preventScroll:true})
 }
 const routes={sixRead:'ol',sixEvidence:'ev',sixGates:'gt'}
 const links={olEvidence:'ev',olGates:'gt',evOutline:'ol',evGates:'gt',gtOutline:'ol',gtEvidence:'ev'}
 function enter(key,entry){
   return key==='gt'?reader.startGates(entry):key==='ev'?reader.startEvidence(entry):
     reader.startOutline(find(entry.branch),entry.name)
 }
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
     const label={ol:'六经提纲',ev:'同症异机对读',gt:'三阴三阳开合枢'}[entry.key]
     outline.innerHTML='<div class="olHead"><h2 id="olTitle">'+label+'</h2><button type="button" id="olBack">返回</button></div><p id="olNotice" role="status">正在载入课件…</p>'
     if(!panel.open)panel.showModal()
     panel.scrollTop=0
     $('olBack').focus({preventScroll:true})
     try{
       const {sixOutlines}=await import('./timeAtlasSeminars.js')
       if(lesson!==visit||!panel.open)return
       if(!sixOutlines?.startGates)throw Error('课件版本不一致')
       reader=sixOutlines
     }catch{
       if(lesson===visit&&panel.open)$('olNotice').textContent='课件未能载入，请返回并检查离线安装或网络连接后刷新页面。'
       return
     }
   }
   const initial=reader.startOutline(selected,name)
   displayLesson(entry.key==='ol'?initial:enter(entry.key,initial))
 }
 function showGrid(carry){
   const gates=lesson.kind==='gt'
   if(carry){
     selected=find(lesson.branch)
     carried={column:selected,name:lesson.name}
     paint()
   }
   lesson=null
   trail.length=0
   outline.replaceChildren()
   showView(false)
   if(gates)reader.gateArrival($)
   panel.scrollTop=carry?0:gridScroll
   const target=carry?buttons[sixColumns.indexOf(selected)]:$(gridEntry)
   target.focus({preventScroll:true})
 }
 function open(trigger,time){
   if(panel.open)return
   opener=trigger
   status.textContent=''
   selected=find(trigger.dataset.sixOpen)||find(time.hour.label[0])
   carried=null
   pin=null
   masked=false
   lesson=null
   trail.length=0
   outline.replaceChildren()
   if(trigger.dataset.sixGates!=null)return startReading(trigger.dataset.sixGates,{key:'gt'})
   if(trigger.dataset.sixEvidence!=null)return startReading(trigger.dataset.sixEvidence,{key:'ev'})
   if(trigger.dataset.sixOutline!=null)return startReading(trigger.dataset.sixOutline,{key:'ol'})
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
   panel.close()
   opener?.focus({preventScroll:true})
 }
 function readAction(id){
   if(id==='olBack'||id==='evBack'||id==='gtBack')return back()
   if(!reader||lesson.masked&&!/^gt(Mask|Guess[01])$/.test(id))return
   if(Object.hasOwn(links,id)){
     const prior=trail[trail.length-1]?.lesson
     // Returning to the same reading keeps the answer, masks and scroll position.
     if(prior?.name===lesson.name&&prior.branch===lesson.branch&&reader.lessonKey(prior)===links[id])return back()
     trail.push({lesson,id,scroll:panel.scrollTop})
     return displayLesson(enter(links[id],lesson))
   }
   if(id==='olGrid')return showGrid(true)
   const destinations={olTime:'time',olYi:'yi',olFamily:'family',gtMotion:'motion'}
   if(Object.hasOwn(destinations,id)){
     panel.close()
     const gates=lesson.kind==='gt'
     take(destinations[id],lesson.branch,lesson.name,gates?reader.gateDestination(lesson,masked):undefined)
     if(gates)reader.gateArrival($)
     return
   }
   if(masked&&id.startsWith('gtLimb'))return
   const next=reader.changeOutline(lesson,id)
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
   if(lesson)return readAction(b.id)
   if(Object.hasOwn(routes,b.id))return startReading(carried?.column===selected?carried.name:null,{key:routes[b.id],id:b.id})
   if(b.id==='sixClose')return back()
   if(b.id==='sixTime'||b.id==='sixYi'){
     panel.close()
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
 return {open}
}
