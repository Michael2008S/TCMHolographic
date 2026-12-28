import {hhmm,mod,start} from './timeAtlasCycles.js'
// 0 = midnight / winter solstice. The dial expresses a comparison, not irradiance or patient data.
export function cycle(s,year){
 if(!year)return hhmm(s.ms)/1440
 const from=start(s.y,s.i),to=start(s.y+Number(s.i===22),(s.i+1)%24)
 return (mod(s.i-21,24)+(s.ms-from)/(to-from))/24
}
const patterns=[
 ['升','肝升','从下向上。借春、晨的生发，读肝气升发的取象。',[0]],
 ['降','肺降','从上向下。借秋、暮的收敛，读肺气肃降的取象。',[3]],
 ['出','由内向外','从中心向周边展开。用肺的宣发读“出”，注意它和肃降同属一个脏象。',[3]],
 ['入','由外向内','从周边向中心靠拢。把视线从表移向里，和“出”对读。',[]],
 ['圆转','一升一降','左侧读肝升，右侧读肺降。上下两段弧线连接成圆，表示升降的衔接。',[0,3]],
 ['中轴','脾升胃降','从中间看一升一降，读脾升清、胃降浊的配合。两条箭头表示方向。',[2]]
]
const paths=[
 ['M92 332 C36 265 45 163 96 111'],
 ['M264 111 C315 163 324 265 268 332'],
 ['M167 213 Q108 207 35 163','M193 213 Q252 207 325 163'],
 ['M35 263 Q108 219 167 218','M325 263 Q252 219 193 218'],
 ['M180 362 C4 362 4 81 180 81','M180 81 C356 81 356 362 180 362'],
 ['M144 296 Q120 212 144 136','M216 136 Q240 212 216 296']
]
const labels=[
 [[43,216,'升']],[[317,216,'降']],[[46,149,'出'],[314,149,'出']],[[46,286,'入'],[314,286,'入']],
 [[31,217,'肝升'],[329,217,'肺降']],[[106,211,'脾升'],[254,211,'胃降']]
]
// 研习课只读圆转与中轴的路径和标注。播放状态、用户日期仍由时序面板管理。
export const motionRefs=[4,5].map(i=>({label:patterns[i][1],paths:paths[i],labels:labels[i]}))
export function setupMotion($){
 let index=4,year=false,active=false,hold=matchMedia('(prefers-reduced-motion: reduce)').matches,rate=1,frame,last,phase=.28,tracks=[]
 const slider=$('motionProgress'),svg=$('arrows')
 $('motions').innerHTML=patterns.map(([name],i)=>'<button data-motion="'+i+'">'+name+'</button>').join('')
 function paint(){
   for(const {path,arrow,len} of tracks){
     const at=u=>path.getPointAtLength(len*u)
     const p=at(phase),a=at(phase-.005),b=at(phase+.005)
     arrow.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+')')
   }
   slider.value=Math.round(phase*100)
 }
 function tick(t){
   if(last)phase=(phase+Math.min(90,t-last)*rate/3800)%1
   last=t;paint();frame=requestAnimationFrame(tick)
 }
 function run(){
   cancelAnimationFrame(frame);last=0
   if(active&&!hold&&!document.hidden)frame=requestAnimationFrame(tick)
   $('motionPause').textContent=hold?'继续演示':'暂停演示'
 }
 function reset(){
   svg.innerHTML=paths[index].map((path,i)=>{
     const c=i||index===1||index===3?'#91dafa':'#ffd28b'
     return '<g color="'+c+'"><path d="'+path+'" stroke="currentColor" stroke-width="2" stroke-opacity=".56" fill="none"/><g fill="currentColor"><circle r="10" opacity=".18"/><path d="M8 0L-7 6L-4 0L-7 -6Z"/></g></g>'
   }).join('')+labels[index].map(([x,y,label])=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+label+'</text>').join('')
   tracks=[...svg.querySelectorAll(':scope > g')].map(g=>({path:g.firstElementChild,arrow:g.lastElementChild,len:g.firstElementChild.getTotalLength()}))
   paint()
 }
 slider.oninput=()=>{hold=true;phase=Number(slider.value)/100;run();paint()}
 document.addEventListener('visibilitychange',run)
 function update(s,on){
   const changed=active!==on
   active=on
   $('motion').hidden=!on;svg.style.display=on?'block':'none'
   if(changed){if(on)reset();run()}
   if(!on)return
   const p=cycle(s,year),name=year?s.term.name:s.hour.label
   $('motionTitle').textContent=patterns[index][1]
   $('motionDetail').textContent=patterns[index][2]
   for(const b of $('motion').querySelectorAll('[data-motion],[data-period]')){
     b.setAttribute('aria-pressed',String(b.dataset.motion!=null?index===+b.dataset.motion:year===(b.dataset.period==='year')))
   }
   $('growth').textContent=name+' · '+(p<.5?'阳渐长，阴渐消':'阴渐长，阳渐消')
   $('dial').setAttribute('transform','rotate('+(p*360)+' 114 62)')
   $('axes').textContent=year?'下冬至 · 左春分 · 上夏至 · 右秋分':'下子夜 · 左清晨 · 上正午 · 右傍晚'
   $('legend').textContent='方位图式 · 左右以画面为准，箭头不指示体内流动'
   $('summary').textContent='阴阳消长随所选时间移动。拖动滑杆只改变箭头进度。可用下方「一年」或「一日」连续换时。'
   return patterns[index][3]
 }
 function act(b){
   if(b.dataset.motion!=null){index=+b.dataset.motion;reset()}
   if(b.dataset.period)year=b.dataset.period==='year'
   if(b.id==='motionPause'){hold=!hold;run()}
   if(b.id==='motionRate'){rate=rate===2?.5:rate*2;b.textContent=rate+' ×'}
 }
 return {act,update,example(annual,pattern=4){year=annual;index=pattern;if(active)reset()},close(){active=false;run()}}
}
