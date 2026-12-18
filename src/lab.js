import {lessons,stage,caseInfo} from './cases.js'
const $=id=>document.getElementById(id)
const pairs={heartSpleen:'heartCase',heartCase:'heartSpleen',fireCase:'reverse',reverse:'fireCase',stomachCase:'liverCase',liverCase:'yangCase',yangCase:'liverCase'}
export function labPanel(primary,compare,id,depth){
 const a=lessons[primary],b=lessons[compare]
 return `<section id="caseLab">
 <small>病机沙盘 · 双路径对照</small>
 <p>左右同时演示。旋转、缩放或拖动进度时，两图一起变化。点 A 或 B 可切换当前解读。</p>
 <label>对照线<select id="otherCase">${Object.entries(lessons).filter(([k])=>k!==primary).map(([k,l])=>`<option value="${k}" ${k===compare?'selected':''}>${l.title}</option>`).join('')}</select></label>
 <div class="pair">${[a,b].map((item,i)=>`<button data-track="${i}" aria-pressed="${(i?compare:primary)===id}"><b>${i?'B':'A'}　${item.title}</b><span></span></button>`).join('')}</div>
 <div class="labSources"><button data-reference="0">A 线出处 ↗</button><button data-reference="1">B 线出处 ↗</button></div>
 <label>推演进度<input id="labTime" type="range" min="0" max="100" value="0"></label>
 <label>常态对照<input id="depth" type="range" min="0" max="100" value="${depth}">推演图</label>
 <p>滑块调节箭头的示意程度，不代表严重程度、实际病程或治疗效果。查阅出处对应当前选中的路径。</p>
 <button id="leaveLab">回到单条推演</button></section>`
}
export function lab({run,seek,stop,select,dialog}){
 let state
 function open(id){
   state={primary:id,compare:pairs[id],depth:100,id,time:.5}
   document.body.classList.add('comparing')
   $('labViews').hidden=false
   display(id,true)
 }
 function display(id,first=false){
   state.id=id
   const time=state.time
   if(first)run(id)
   else select(id)
   stop()
   seek(time)
 }
 function paint(){
   const s=state
   $('content').insertAdjacentHTML('afterbegin',labPanel(s.primary,s.compare,s.id,s.depth))
   const ids=[s.primary,s.compare]
   $('labViews').innerHTML=ids.map((key,i)=>`<button data-viewcase="${i}" aria-pressed="${s.id===key}"><b>${i?'B':'A'}　${lessons[key].title}</b><span></span></button>`).join('')
   $('labViews').onclick=e=>{
     const button=e.target.closest('[data-viewcase]')
     if(button)display(ids[+button.dataset.viewcase])
   }
   document.querySelectorAll('#caseLab [data-reference]').forEach(b=>b.onclick=()=>{
     const key=ids[+b.dataset.reference]
     dialog(lessons[key].title+' · 理论与资料',caseInfo(key))
   })
   $('otherCase').onchange=e=>{s.compare=e.target.value;display(s.compare)}
   document.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>display(+b.dataset.track?s.compare:s.primary))
   $('depth').oninput=e=>{stop();s.depth=+e.target.value;seek(s.time)}
   $('labTime').oninput=e=>{stop();seek(+e.target.value/100)}
   $('leaveLab').onclick=()=>{leave();run(s.id)}
 }
 function align(time){
   if(!state||!$('labTime'))return
   state.time=time
   $('labTime').value=Math.round(time*100)
   for(const [i,id] of [state.primary,state.compare].entries()){
     const [name,detail]=stage(id,time,state.depth===0)
     const span=document.querySelector('[data-track="'+i+'"] span')
     const text=name+' · '+detail
     if(span.textContent!==text)span.textContent=text
     const key=$('labViews').children[i].lastElementChild
     if(key.textContent!==name)key.textContent=name
   }
 }
 function leave(){
   state=null
   document.body.classList.remove('comparing')
   $('labViews').hidden=true
 }
 return {open,paint,align,leave,
   get diagrams(){
     return state?[state.primary,state.compare].map(caseId=>({caseId,relation:lessons[caseId],blend:state.depth/100})):null
   },
   get active(){return !!state},get blend(){return (state?.depth??100)/100}}
}
