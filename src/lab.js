import {lessons,stage} from './cases.js'
const $=id=>document.getElementById(id)
const pairs={heartSpleen:'heartCase',heartCase:'heartSpleen',fireCase:'reverse',reverse:'fireCase',stomachCase:'liverCase',liverCase:'yangCase',yangCase:'liverCase'}
export function labPanel(primary,compare,id,depth){
 const a=lessons[primary],b=lessons[compare]
 return `<section id="caseLab">
 <small>病机沙盘 · 双路径对照</small>
 <p>相同分镜进度，点击 A / B 切换三维图。两条路径各自独立。</p>
 <label>对照线<select id="otherCase">${Object.entries(lessons).filter(([k])=>k!==primary).map(([k,l])=>`<option value="${k}" ${k===compare?'selected':''}>${l.title}</option>`).join('')}</select></label>
 <div class="pair">${[a,b].map((item,i)=>`<button data-track="${i}" aria-pressed="${(i?compare:primary)===id}"><b>${i?'B':'A'}　${item.title}</b><span></span></button>`).join('')}</div>
 <label>推演进度<input id="labTime" type="range" min="0" max="100" value="0"></label>
 <label>常态对照<input id="depth" type="range" min="0" max="100" value="${depth}">推演图</label>
 <p>滑块调节箭头的示意程度，不代表严重程度、实际病程或治疗效果。查阅出处对应当前选中的路径。</p>
 <button id="leaveLab">回到单条推演</button></section>`
}
export function lab({run,seek,stop}){
 let state
 function open(id){
   state={primary:id,compare:pairs[id],depth:100,id,time:.5}
   display(id)
 }
 function display(id){
   state.id=id
   const time=state.time
   run(id)
   stop()
   seek(time)
 }
 function paint(){
   const s=state
   $('content').insertAdjacentHTML('afterbegin',labPanel(s.primary,s.compare,s.id,s.depth))
   $('otherCase').onchange=e=>{s.compare=e.target.value;display(s.compare)}
   document.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>display(+b.dataset.track?s.compare:s.primary))
   $('depth').oninput=e=>{stop();s.depth=+e.target.value;seek(s.time)}
   $('labTime').oninput=e=>{stop();seek(+e.target.value/100)}
   $('leaveLab').onclick=()=>{state=null;run(s.id)}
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
   }
 }
 return {open,paint,align,leave(){state=null},get active(){return !!state},get blend(){return (state?.depth??100)/100}}
}
