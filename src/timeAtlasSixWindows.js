// Prompt: prompts/six-windows.prompt.md

import {branches,hours,qi,setHour} from './timeAtlasCycles.js'
import {cycle,hourAt,kin,stamp} from './timeAtlasYiModel.js'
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
export const outlineContext={find,kin,hours,qi}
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
 let reader,lesson,carried,fromGrid,gridScroll,gridEntry
 const trail=[]
 function paint(){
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
   status.textContent=''
   board.hidden=reading
   outline.hidden=!reading
   panel.setAttribute('aria-labelledby',reading?'olTitle':'sixTitle')
   panel.setAttribute('aria-describedby',reading?'olNotice':'sixNotice')
 }
 function readLine(id){
   outline.innerHTML=reader.outlineHtml(lesson,outlineContext,masked,fromGrid,trail.length>0)
   // Keep one stable live region. Replace old feedback even on mask changes.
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
   $(lesson.topic==null?'olName'+terms.indexOf(lesson.name):'evTopic'+lesson.topic).focus({preventScroll:true})
 }
 async function startReading(name,viaGrid,evidence=false){
   fromGrid=viaGrid
   gridEntry=evidence?'sixEvidence':'sixRead'
   trail.length=0
   gridScroll=panel.scrollTop
   showView(true)
   if(!reader){
     // An import can outlive this visit. Only the current visit can replace
     // the loading view or focus a button, even if the user reopens it.
     const visit=lesson={}
     outline.innerHTML='<div class="olHead"><h2 id="olTitle">'+(evidence?'同症异机对读':'六经提纲')+'</h2><button type="button" id="olBack">返回</button></div><p id="olNotice" role="status">正在载入课件…</p>'
     if(!panel.open)panel.showModal()
     panel.scrollTop=0
     $('olBack').focus({preventScroll:true})
     try{
       const {sixOutlines}=await import('./timeAtlasSeminars.js')
       if(lesson!==visit||!panel.open)return
       if(!sixOutlines?.startEvidence)throw Error('课件版本不一致')
       reader=sixOutlines
     }catch{
       if(lesson===visit&&panel.open)$('olNotice').textContent='课件未能载入，请返回并检查离线安装或网络连接后刷新页面。'
       return
     }
   }
   const entry=reader.startOutline(selected,name)
   displayLesson(evidence?reader.startEvidence(entry):entry)
 }
 function showGrid(carry){
   if(carry){
     selected=find(lesson.branch)
     carried={column:selected,name:lesson.name}
     paint()
   }
   lesson=null
   trail.length=0
   outline.replaceChildren()
   showView(false)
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
   if(trigger.dataset.sixEvidence!=null)return startReading(trigger.dataset.sixEvidence,false,true)
   if(trigger.dataset.sixOutline!=null)return startReading(trigger.dataset.sixOutline,false)
   showView(false)
   paint()
   panel.showModal()
   panel.scrollTop=0
   buttons[sixColumns.indexOf(selected)].focus({preventScroll:true})
 }
 function back(){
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
   if(id==='olBack'||id==='evBack')return back()
   if(!reader)return
   if(id==='olEvidence'||id==='evOutline'){
     const prior=trail[trail.length-1]?.lesson
     // Returning to the same reading keeps the answer, masks and scroll position.
     if(prior?.name===lesson.name&&prior.branch===lesson.branch)return back()
     trail.push({lesson,id,scroll:panel.scrollTop})
     return displayLesson(id==='olEvidence'?reader.startEvidence(lesson):reader.startOutline(find(lesson.branch),lesson.name))
   }
   if(id==='olGrid')return showGrid(true)
   if(id==='olTime'||id==='olYi'||id==='olFamily'){
     panel.close()
     return take(id==='olTime'?'time':id==='olYi'?'yi':'family',lesson.branch,lesson.name)
   }
   const next=reader.changeOutline(lesson,id)
   if(lesson===next)return
   lesson=next
   readLine(id)
 }
 panel.addEventListener('cancel',event=>{
   event.preventDefault()
   back()
 })
 panel.addEventListener('click',event=>{
   event.stopPropagation()
   const b=event.target.closest('button')
   if(!b||!panel.open)return
   if(lesson)return readAction(b.id)
   if(b.id==='sixRead'||b.id==='sixEvidence')return startReading(carried?.column===selected?carried.name:null,true,b.id==='sixEvidence')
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
