import {lessons,caseInfo} from './cases.js'
import {labState,labIds,conditions,changes,diagrams,explain,labHistory} from './variations.js'
const $=id=>document.getElementById(id)
const names={spleen:'脾',liver:'肝',lungs:'肺轮廓',heart:'心脏',kidneys:'双肾',digestive:'食管与胃',airway:'气道'}
function differences(state){
 const diff=changes(state)
 if(state.same){
   if(!diff.length)return '条件一致。两幅图使用相同的原案动画。'
   return `<b>B 保留常态的环节</b>${diff.map(x=>`<p><mark>${x.title}</mark>　A 线原案会显示${x.text}。</p>`).join('')}<small>金圈标出这一帧已有差异的图形位置。</small>`
 }
 const labels=list=>list.map(id=>names[id]).join('、')||'无'
 return `<b>两图的解剖参照</b><p>共同　${labels(diff.overlap)}</p><p>A 独有　<mark>${labels(diff.onlyA)}</mark></p><p>B 独有　<mark>${labels(diff.onlyB)}</mark></p>`
}
function choices(s){
 if(!s.same)return `<label>对照线<select id="otherCase">${Object.entries(lessons).filter(([k])=>k!==s.primary).map(([k,l])=>`<option value="${k}" ${k===s.compare?'selected':''}>${l.title}</option>`).join('')}</select></label>`
 return `<p>保留 A 原案。在 B 中逐项引入变化，未选项沿用常态图。任意组合只用于分解图示，不能推导病情。</p>
 <div class="conditionChips">${lessons[s.primary].steps.map(([name],i)=>`<button data-factor="${i}" aria-pressed="${s.enabled[i]}" title="${conditions[s.primary][i]}"><small>${s.enabled[i]?'已引入':'常态'}</small>${name}</button>`).join('')}</div>`
}
export function labPanel(primary,compare,id,depth,state){
 const s=state||{...labState(primary),compare,side:+(compare===id),depth}
 const ids=labIds(s)
 return `<section id="caseLab">
 <div class="labModes"><button data-experiment="pair" aria-pressed="${!s.same}">不同案例</button><button data-experiment="same" aria-pressed="${s.same}">同案改条件</button></div>
 ${choices(s)}
 <div class="labActions"><button id="undoLab">↶ 撤销</button><button id="resetLab">重置</button><button id="leaveLab">回到单条</button></div>
 <label>推演进度<input id="labTime" type="range" min="0" max="100" value="0"><output></output></label>
 <div class="pair">${ids.map((key,i)=>`<button data-track="${i}" aria-pressed="${s.side===i}"><b>${i?'B':'A'}　${lessons[key].title}${s.same?(i?' · 条件组':' · 原案'):''}</b><span></span></button>`).join('')}</div>
 <div class="labSources"><button data-reference="0">A 线出处 ↗</button><button data-reference="1">B 线出处 ↗</button></div>
 <section id="labDiff">${differences(s)}</section>
 <label>常态对照<input id="depth" type="range" min="0" max="100" value="${s.depth}">推演图</label>
 <button id="shareLab">分享这组对照</button><p>左右共用视角与进度，滑块调节图形变化程度。图示不反映病情轻重、时间或疗效。引用只对应原有解释。</p>
 </section>`
}
export function lab({run,seek,stop,select,dialog}){
 let state
 const history=labHistory()
 function open(id,saved){
   history.clear()
   state=saved||labState(id)
   document.body.classList.add('comparing')
   $('labViews').hidden=false
   display(true)
 }
 function display(first=false){
   const id=labIds(state)[state.side],time=state.time
   if(first)run(id)
   else select(id)
   stop();seek(time)
 }
 function inspect(side){
   // Selecting the explanatory text must not rebuild or move either model.
   stop()
   state.side=side
   select(labIds(state)[side],false)
   align(state.time)
   $('motionName').textContent=explain(state,side)[0]
 }
 function change(fn){
   history.keep(state)
   fn(state)
   display()
 }
 function paint(){
   const s=state,ids=labIds(s)
   $('content').insertAdjacentHTML('afterbegin',labPanel(s.primary,s.compare,ids[s.side],s.depth,s))
   $('labViews').innerHTML=ids.map((key,i)=>`<button data-viewcase="${i}" aria-pressed="${s.side===i}"><b>${i?'B':'A'}　${s.same&&i?'条件组':lessons[key].title}</b><span></span></button>`).join('')
   $('labViews').onclick=e=>{
     const button=e.target.closest('[data-viewcase]')
     if(button)inspect(+button.dataset.viewcase)
   }
   $('caseLab').onclick=e=>{
     const button=e.target.closest('button')
     if(!button)return
     const {reference,track,experiment,factor}=button.dataset
     if(reference!=null){
       const key=ids[+reference]
       dialog(lessons[key].title+' · 理论与资料',(s.same?'<p>B 的条件组合是拆解动画的练习，资料仅说明原案。</p>':'')+caseInfo(key))
     }else if(track!=null)inspect(+track)
     else if(experiment&&s.same!==(experiment==='same'))change(()=>{
       s.same=!s.same;s.side=s.same?1:0
       if(s.same)s.time=.9
     })
     else if(factor!=null)change(()=>{s.enabled[+factor]=!s.enabled[+factor];s.side=1})
     else if(button.id==='undoLab'){state=history.undo(s);display()}
     else if(button.id==='resetLab')change(()=>{state=labState(s.primary,s.same)})
     else if(button.id==='leaveLab'){leave();run(ids[s.side])}
   }
   $('undoLab').disabled=!history.size
   if($('otherCase'))$('otherCase').onchange=e=>change(()=>{s.compare=e.target.value;s.side=1})
   for(const k of ['labTime','depth']){
     const el=$(k)
     let editing=false
     el.oninput=()=>{
       if(!editing){history.keep(s);$('undoLab').disabled=false;editing=true}
       stop()
       if(k==='depth')s.depth=+el.value
       seek(k==='depth'?s.time:+el.value/100)
     }
     el.onchange=el.onblur=()=>{editing=false}
   }
 }
 function align(time){
   if(!state||!$('labTime'))return
   state.time=time
   const progress=Math.round(time*100)
   $('labTime').value=progress
   $('labTime').nextElementSibling.textContent=progress+'%'
   for(let i=0;i<2;i++){
     const [name,detail]=explain(state,i)
     const span=$('caseLab').querySelector('[data-track="'+i+'"] span')
     const text=name+' · '+detail
     if(span.textContent!==text)span.textContent=text
     const key=$('labViews').children[i].lastElementChild
     if(key.textContent!==name)key.textContent=name
   }
 }
 function leave(){
   state=null;history.clear()
   document.body.classList.remove('comparing')
   $('labViews').hidden=true
 }
 return {open,paint,align,leave,snapshot:()=>state&&{...state,enabled:[...state.enabled]},restore:s=>open(s.primary,s),get diagrams(){return diagrams(state)},
   get title(){return state&&explain(state,state.side)[0]},
   get active(){return !!state},get blend(){return (state?.depth??100)/100}}
}
