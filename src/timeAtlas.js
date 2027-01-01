import {organLink} from './timeAtlasOrgans.js'
import {setupMotion} from './timeAtlasMotion.js'
import {readingMap} from './timeAtlasReadings.js'
import {setupEnvironment} from './timeAtlasEnvironment.js'
import {setupArchive} from './timeAtlasArchive.js'
import {setupGuide} from './timeAtlasGuide.js'
import {stage,spatialTools} from './timeAtlasStage.js'
import {setupStudy,studyTopic} from './timeAtlasStudy.js'
import studyCss from './timeAtlasStudy.css'
import {setupYi} from './timeAtlasYi.js'
import {setupSixWindows,takeSixTime} from './timeAtlasSixWindows.js'
import sixCss from './timeAtlasSixWindows.css'
import outlineCss from './timeAtlasSixOutlines.css'
import yiCss from './timeAtlasYi.css'
import css from './timeAtlas.css'
import markup from './timeAtlas.html'
import {day,clock,dateOf,first,last,at,clamp,read,start,shiftYear,nextTerm,sameYearTerm,inStep,setHour,reading,annualRows,hours,terms,organs,qi,phases,qiNames,yunNames,qBase} from './timeAtlasCycles.js'
const on=(b,value)=>b.setAttribute('aria-pressed',String(!!value))
const stamp=s=>dateOf(s.ms)+' '+clock(s.ms)
const tint=['#8aefb5','#ffa08a','#f4c576','#e5e9f9','#89caff']
const seasonNames='春夏秋冬',motion=['春生','夏长','长夏化','秋收','冬藏']
const details=[
 ['目','筋','胆','取枝叶向上舒展的特点，读肝与条达、生发的类比。'],
 ['舌','脉','小肠','取盛夏繁茂、向外舒展的特点，读心与火的传统配属。'],
 ['口','肌肉','胃','取土承载、生化的特点，读脾与运化的传统联系。长夏是其中一种时令配法。'],
 ['鼻','皮毛','大肠','借秋天的收敛读肺的肃降。换个角度看，肺还有向上、向外的宣发。'],
 ['耳','骨','膀胱','借冬日的收藏读肾与封藏的传统联系。这里的肾是藏象概念。']
]
// Editorial prompts about the season have their own source, not an organ map.
const images=[
 '从芽尖初展看“生”。','借细雨入溪，看细流怎样汇聚。','从蛰伏到萌动，观察动静的转折。','昼夜相近，随后白昼渐长。','从远山渐明，看视野如何展开。','从嫩叶舒展，看春生如何接续夏长。',
 '从枝叶成荫，看初生怎样走向繁盛。','看麦粒渐丰，区分将满与已满。','观察麦浪起伏，从一株看到整片。','白昼至长，随后逐渐缩短。','从荷叶初展，看向外舒展的姿态。','从骤雨聚散，看一季中的变化。',
 '借一叶初落，观察季节的转折。','从暑意渐退，看变化如何持续。','从露珠凝集，借一个“聚”字读秋。','昼夜再度相近，随后夜渐长。','从清露转凉，看同一季的前后差别。','从林梢染白，看收敛走向收藏。',
 '从草木敛藏，看冬天的开端。','从薄雪覆盖，看显露与遮藏。','借大雪覆山，读“藏”的形象。','白昼至短，随后逐渐延长。','从寒风过岭，看静景中的运动。','严冬将尽，下一站是立春。'
]
const roleMap={season:'四季',annual:'岁运',host:'主运',visitor:'客运'}
const initial=at('2026-09-25','04:00')
export function setupTimeAtlas({getSource,pause,navigate,studySource}){
 const host=document.createElement('div')
 host.id='timeAtlas'
 const root=host.attachShadow({mode:'open'})
 root.innerHTML='<style>'+css+yiCss+studyCss+'#nowSmall{display:none}@media(max-width:520px){#nowSmall{display:inline-block;color:var(--sea)}}</style>'+markup
 root.querySelector('style').append(sixCss,outlineCss)
 const $=id=>root.getElementById(id)
 const all=q=>[...root.querySelectorAll(q)]
 const txt=(id,s)=>$(id).textContent=s
 const html=(id,s)=>$(id).innerHTML=s
 const shell=$('screen'),motionView=setupMotion($),environment=setupEnvironment($,jump)
 const studyView=setupStudy($,render,studySource)
 if(studySource){
   const read=document.createElement('button')
   read.type='button';read.textContent='回查本课材料'
   read.onclick=e=>{
     e.stopPropagation()
     studyView.openSource()
   }
   $('studyRefs').after(read)
 }
 const yiView=setupYi($,render,jump,pattern=>{
   const resume=()=>{
     mode=6
     render()
     $('yiControls').querySelector('[data-yi="compareShapes"]')?.focus()
   }
   resume.drawing=true
   launch({mode:7,version:244,selection:{pattern},returnRow:resume})
 })
 const sixView=setupSixWindows($,takeSix,()=>spatialTools(getSource()))
 const journal=setupArchive($,jump,render,stop)
 const guideView=setupGuide($,journal,render,openLesson,times=>{
   duo=times.map(read);sel=1;a=duo[sel];type='记录对照';render()
   $('versus').scrollIntoView({block:'nearest'})
 })
 const now=()=>clamp(Math.floor(Date.now()/60000)*60000)
 let a=read(now()),mode=0,layer='hour',focus='season',type='当前时刻快照',draw
 let feature='sense'
 let timer,playing='',duo,sel=0,starting=false
const option=(data,val,label)=>'<button data-'+data+'="'+val+'">'+label+'</button>'
const ref=(target,desc)=>'<button data-scene="'+target+'">'+desc+' ↗</button>'
const cell=(label,val)=>'<span><small>'+label+'</small>'+val+'</span>'
function sky(){
 const nums=[]
 for(let i=0;i<120;i++){
  const ang=i*3,x=i%5===0?26:34
  nums.push('<path transform="rotate('+ang+' 300 300)" d="M300 39 V'+x+'" stroke="currentColor" stroke-width="'+(i%5===0?1.4:.8)+'"/>')
 }
 const rings=[196,233,258,286].map((r,i)=>'<circle cx="300" cy="300" r="'+r+'" stroke="currentColor" stroke-width=".8" '+(i%2?'stroke-dasharray="2 5"':'')+'/>')
 html('sky','<g fill="none" color="#52877c" opacity=".45">'+rings.join('')+nums.join('')+'<path d="M300 21V580 M20 300H580" stroke="currentColor" stroke-width=".65" stroke-dasharray="2 8"/></g><g id="beam" color="var(--tide)"><path d="M266.3 44.2 A258 258 0 0 1 333.7 44.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="300" cy="42" r="4" fill="currentColor"/><circle cx="300" cy="42" r="8" fill="none" stroke="currentColor" opacity=".5"/></g>')
}
function init(){
 sky()
 html('terms',terms.map((t,i)=>'<button data-term="'+i+'" style="--c:'+tint[[0,1,3,4][t.season]]+'">'+t.name+'</button>').join(''))
 html('hours',hours.map((h,i)=>option('h',i,h.label[0]+'<small>'+h.span.slice(0,2)+'–'+h.span.slice(6,8)+' 时</small>')).join(''))
 html('organs',organs.map((o,i)=>'<button data-pick="'+i+'" style="--c:'+tint[i]+'" aria-label="固定看'+o+'">'+o+'</button>').join(''))
 for(const [id,count,level] of [['yun',5,'steps'],['qi',6,'gas']]){
  $(id).style.setProperty('--cols',count)
  html(id,'<span class="legend"><span>主</span><span>客</span></span>'+Array.from({length:count},(_,i)=>'<button data-step="'+i+'" data-type="'+level+'"><span></span><span></span></button>').join(''))
 }
 html('layers',['hour','main','guest'].map(key=>option('layer',key,'')).join(''))
}
function wheel(s){
 const rows=annualRows(s)
 for(const b of all('[data-step]')){
   const i=+b.dataset.step,group=b.dataset.type==='steps',row=group?0:2
   const time=s[b.dataset.type][i]
   b.disabled=inStep(s,b.dataset.type,i)<first||inStep(s,b.dataset.type,i)>last
   b.children[0].textContent=rows[row][i];b.children[1].textContent=rows[row+1][i]
   b.title=dateOf(time)+' 起，'+(group?yunNames[i]+'运':'第'+(i+1)+'步')+'，主'+(group?rows[row][i]:qi[qBase[i]])+'，客'+(group?rows[row+1][i]:qi[s.guest[i]])
   b.setAttribute('aria-label',b.title)
   on(b,i===(group?s.j:s.k))
 }
 const label=(name,arr,i)=>name+' · '+dateOf(arr[i]).slice(5).replace('-','/')+' 至 '+dateOf(arr[i+1]).slice(5).replace('-','/')
 txt('yunTag',label(yunNames[s.j]+'运',s.steps,s.j))
 txt('qiTag',label(qiNames[s.k]+'之气',s.gas,s.k))
 html('yunPair',cell('主运',phases[s.j]+'运')+cell('客运',phases[s.visitors[s.j]]+'运'))
 html('qiPair',cell('主气',qi[s.mainQi])+cell('客气',qi[s.guestQi]))
}
function body(s){
 const {o,channels:current}=reading(s,layer,focus)
 const link=organLink(o)
 const channels=feature==='pair'?link.channels:current
 const forced=typeof focus==='number'
 const choice=forced?'固定取象':roleMap[focus]+'配属'
 const mentions=mode===2?readingMap(s):[]
 const color=mode===2?'#f5d59d':tint[o]
 shell.style.setProperty('--tide',color)
 for(const b of all('[data-mode]'))on(b,+b.dataset.mode===mode)
 $('trad').hidden=!!mode;$('classic').hidden=mode!==2
 $('sixEntries').hidden=mode!==0
 $('beam').setAttribute('transform','rotate('+((s.i-3)*15+7.5)+' 300 300)')
 txt('seasonName',seasonNames[s.season]+'季 · '+s.term.longitude+'°')
 txt('termName',s.term.name)
 txt('termPoem',s.term.poem)
 if(!mode){
  for(const b of all('[data-focus]'))on(b,b.dataset.focus===focus)
  for(const b of all('[data-pick]'))on(b,+b.dataset.pick===o)
  txt('role',forced?'固定 · '+organs[o]:'随'+roleMap[focus]+' · '+phases[o])
  const d=details[o]
  html('concept','<h3>'+organs[o]+'属'+phases[o]+'　'+motion[o]+'</h3><p>'+d[3]+'</p><div class="options parts">'+[['sense','在窍',link.sense[0]],['tissue','在体',link.tissue[0]],['pair','表里',link.pair]].map(([key,n,v])=>option('part',key,n+' · '+v)).join('')+'</div><div class="relatives">'+link.links.map(l=>option('related',l.to,l.verb+' '+l.name)).join('')+'</div>')
  for(const b of all('[data-part]'))on(b,b.dataset.part===feature)
  for(const b of all('[data-layer]')){
   const key=b.dataset.layer
   const pack=key==='hour'?[s.hour.label,s.hour.name,s.hour.span]:key==='main'?['主气',qi[s.mainQi],'查同名经']:['客气',qi[s.guestQi],'查同名经']
   b.innerHTML='<span>'+pack[0]+'</span>'+pack[1]+'<em>'+pack[2]+'</em>';on(b,feature!=='pair'&&key===layer)
  }
  const names=channels.map(i=>hours[i].name)
  const guide=s.h===0?'从胸前沿手臂内侧看到拇指':s.h===10?'从眼外侧看向身侧，再看足背':s.hour.guide.split('。')[0]
  txt('routeText',feature==='pair'?organs[o]+'与'+link.pair+'相表里。金线为'+names[0]+'，紫线为'+names[1]+'。':layer==='hour'?guide+'。金线只标时辰配属。':names.join('、')+'。只按经名查阅，不能据此推断两经受影响。')
  const which=forced?'已固定'+organs[o]+'。':focus==='season'?'':roleMap[focus]+'取'+phases[o]+'。'
  html('summary','<p><b>'+s.term.name+'取景</b>　'+images[s.i]+which+'</p>'+ref('organ','看'+organs[o]+'形')+ref('term',s.term.name+'漫游')+ref('hour',s.hour.label+'经线'))
  txt('legend',feature==='pair'?'金紫 · 表里两经　亮色 · 脏腑位置参照':layer==='hour'?'金线 · 时辰配属　亮色 · 所选脏象':'金、紫线 · 两条同名经　亮色 · 所选脏象')
 }
 if(mode===2){
  html('indexCards',mentions.map((t,i)=>'<article><small>'+t.loc+' · <a href="'+t.url+'" rel="noreferrer" target="_blank">《'+t.source+'》 ↗</a></small><h3>'+t.title+'</h3><small>'+t.key+'</small>'+(t.line?'<p class="verse">“'+t.line+'”</p>':'')+'<p><b>'+t.image+'</b>　'+t.words+'</p>'+(t.place?option('locate',i,'看'+t.place+' ↗'):'<small>保留文字 · 不标局部</small>')+'</article>').join(''))
  html('summary','<p>试试切换年份，或点选其他气步，看哪一段跟着变。只换时辰，通常还读这两段。</p>')
  txt('legend','金色 · 全年　青色 · 本步　仅为古籍部位索引')
 }
 const env=environment.update(s,mode===1)
 const pin=journal.update(s,mode===4)
 const lit=motionView.update(s,mode===3)
 guideView.update(s,o,mode,type==='记录对照'?duo[1]:s)
 const yi=yiView.update(s,mode===6)
 const overlay=studyView.update(mode===7,s,duo)||yi
 const guided=mode===5
 draw?.({mode:guided?0:mode,overlay,channels:overlay?overlay.routes:guided?[s.h]:mode?[]:channels,o,tint:color,choice,feature:guided?'sense':feature,link,lit,mentions,env,pin})
}
function comparison(){
 $('versus').hidden=!duo
 if(!duo)return
 const old=duo[1-sel],s=duo[sel]
 txt('vsname','对照 '+(sel?'B':'A')+'　'+stamp(s))
 txt('swap','切至 '+(sel?'A':'B')+' · '+(dateOf(s.ms)===dateOf(old.ms)?clock(old.ms):dateOf(old.ms)))
 const fields=[['四季',t=>seasonNames[t.season]],['节气',t=>t.term.name],['时辰',t=>t.hour.label],['配经',t=>t.hour.name],['岁运',t=>t.yearName],['司天',t=>qi[t.chief]],['在泉',t=>qi[t.below]],['主运',t=>phases[t.j]],['客运',t=>phases[t.visitors[t.j]]],['主气',t=>qi[t.mainQi]],['客气',t=>qi[t.guestQi]]]
 if(mode===2)fields.push(['岁运选读',t=>readingMap(t)[0].image],['气步选读',t=>readingMap(t)[1].image])
 const field=mode===6&&yiView.comparison()
 if(field)fields.push(field)
 let changed=[],fixed=[]
 for(const [label,fn] of fields){
   if(fn(old)===fn(s))fixed.push(label)
   else changed.push(cell(label,fn(old)+' → '+fn(s)))
 }
 html('diff',changed.join('')+cell('不变',fixed.length>6?'其余 '+fixed.length+' 项':fixed.join('、')))
}
function clearPersonalComparison(){
 if(type!=='记录对照')return
 duo=null;type='选中时刻'
 $('versus').hidden=true;txt('diff','');txt('vsname','');txt('swap','')
}
function render(){
 $('sixArrival')?.remove()
 if(mode!==5||!guideView.sharingLocal())clearPersonalComparison()
 $('date').value=dateOf(a.ms);$('hour').value=clock(a.ms)
 txt('datetype',duo?'对照 '+(sel?'B':'A'):type)
 txt('era',a.era+'年');txt('annual',a.yearName)
 $('era').title='由 '+a.y+' 年大寒起计算'
 html('heaven',cell('司天',qi[a.chief])+cell('在泉',qi[a.below]))
 wheel(a);body(a)
 for(const b of all('[data-term]')){
  const n=+b.dataset.term,t=sameYearTerm(a,n)
  b.disabled=t<first||t>last;b.title=dateOf(start(a.y-(a.i===23?1:0)+(n===23?1:0),n))+' 前后交节';on(b,n===a.i)
 }
 for(const b of all('[data-h]')){on(b,+b.dataset.h===a.h);b.title=hours[+b.dataset.h].name}
 for(const b of all('[data-year]')){const ms=shiftYear(a,+b.dataset.year);b.disabled=ms<first||ms>last}
 for(const b of all('[data-vs]')){const ms=other(b.dataset.vs);b.disabled=ms<first||ms>last}
 comparison()
}
function other(k){return k==='year'?shiftYear(a,1):k==='term'?nextTerm(a):a.ms+day/12}
function jump(ms,label='手动选时'){
 if(Number.isFinite(ms)){a=read(clamp(ms));duo=null;type=label}
 render()
}
function takeSix(destination,branch,name,options){
 const ms=destination==='time'||destination==='yi'?takeSixTime(a,branch):a.ms
 guideView.leave()
 mode=destination==='time'?0:destination==='motion'?3:destination==='study'?7:6
 let ready
 if(mode===7)ready=studyView.select(...options)
 else if(destination==='motion')motionView.example(false,options.motion)
 else if(destination==='family')yiView.showFamily(name,options)
 else if(destination==='figure')yiView.showReading(options)
 else if(mode===6)yiView.showDay()
 else{feature='sense';layer='hour'}
 $('left').scrollTop=$('right').scrollTop=shell.scrollTop=0
 $('center').click()
 if(ms!==a.ms)jump(ms,'六经时相对读')
 else render()
 root.querySelector('[data-mode="'+mode+'"]').focus({preventScroll:true})
 return ready
}
function stop(){
 yiView.pause()
 clearInterval(timer);playing=''
 for(const b of all('[data-play]')){
  on(b,false);b.setAttribute('aria-label',b.dataset.play==='year'?'播放二十四节气':'播放十二时辰')
 }
}
function play(kind){
 const pause=playing===kind;stop()
 if(pause)return
 playing=kind
 const b=root.querySelector('[data-play="'+kind+'"]')
 on(b,true);b.setAttribute('aria-label','暂停')
 let count=kind==='year'?24:12
 const advance=()=>{
  const t=kind==='year'?nextTerm(a):a.ms+day/12
  if(t>last){stop();return}
  jump(t,'时序播放')
  if(--count<=0)stop()
 }
 timer=setInterval(advance,1850);advance()
}
function openLesson(item){
 stop()
 if(!item)mode=5
 else{
   const {id,lens}=item
   mode=[0,0,0,3,0,0,2,1][id]
   if(id===0)focus='season'
   if(id===5)focus='annual'
   if(!mode){feature=id===2?'pair':'sense';layer=id===4?'guest':'hour'}
   if(id===3)motionView.example(lens===1)
 }
 $('center').click();$('right').scrollTop=0;shell.scrollTop=0
 render()
 if(innerWidth<700&&mode===5)$('right').scrollIntoView({block:'start'})
}
function pick(n){
 if(mode===7)return
 stop();mode=0;focus=n;render()
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const d=b.dataset
 if(d.yi==='replay'&&yiView.pause()){
   $('yiTransport').querySelector('[data-yi=replay]').focus({preventScroll:true})
   return
 }
 if(d.play){play(d.play);return}
 if(['turn','fit','spin','center','dismiss'].includes(b.id))return
 stop()
 if(sixView.accepts(d)){
   sixView.open(b,a)
   return
 }
 if(b.id==='leave'){shell.close();return}
 if(d.study){studyView.act(b);return}
 if(d.yiJump){
   const target=$(d.yiJump)
   target.scrollIntoView({block:'start'})
   target.querySelector('button:not(:disabled)')?.focus({preventScroll:true})
   return
 }
 if(d.yi){yiView.act(b,a);return}
 if(d.fromMotion!=null||b.id==='yiReturn'){
   mode=d.fromMotion==null?3:6
   if(mode===6)yiView.fromMotion(+d.fromMotion)
   $('left').scrollTop=$('right').scrollTop=shell.scrollTop=0
   render()
   root.querySelector('[data-mode="'+mode+'"]').focus({preventScroll:true})
   return
 }
 if(b.closest('#guided,#trail')){guideView.act(b);return}
 if(b.closest('#archive')){journal.act(b);return}
 if(d.locate!=null){draw?.locate(+d.locate);return}
 if(d.scene){
   if(!getSource())return
   const {o}=reading(a,layer,focus)
   shell.close()
   navigate(d.scene,a,o)
   return
 }
 if(b.id==='now'||b.id==='nowSmall'){jump(now(),'当前时刻快照');return}
 if(b.id==='reset'){guideView.leave();feature='sense';focus='season';mode=0;layer='hour';$('center').click();jump(initial,'对读示例');return}
 if(b.id==='help'){$('notes').showModal();return}
 if(d.term!=null){jump(sameYearTerm(a,+d.term));return}
 if(d.h!=null){jump(setHour(a,+d.h));return}
 if(d.step!=null){jump(inStep(a,d.type,+d.step));return}
 if(d.year){jump(shiftYear(a,+d.year));return}
 if(d.mode!=null){
  if(mode===7||+d.mode===7)$('left').scrollTop=0
  guideView.leave();$('right').scrollTop=0;mode=+d.mode
  if(innerWidth<700&&(mode===4||mode===5))requestAnimationFrame(()=>$('right').scrollIntoView({block:'start'}))
  if(mode)$('center').click()
 }
 if(mode===3)motionView.act(b)
 if(mode===1)environment.act(b)
 if(d.pick!=null)focus=+d.pick
 if(d.focus)focus=d.focus
 if(d.part){feature=d.part;$('center').click()}
 if(d.related!=null)focus=+d.related
 if(d.layer){layer=d.layer;if(feature==='pair')feature='sense'}
 if(d.vs){
  type='选中时刻';duo=[a,read(other(d.vs))];sel=1;a=duo[sel]
  if(!mode){feature='sense';layer=d.vs==='hour'?'hour':'guest'}
  if(innerWidth<=1000)$('stage').scrollIntoView({block:'start'})
 }
 if(b.id==='swap'&&duo){sel=1-sel;a=duo[sel]}
 if(b.id==='closevs'){duo=null;type='选中时刻'}
 render()
})
for(const id of ['date','hour']){
 $(id).addEventListener('focus',stop)
 $(id).onchange=()=>jump(at($('date').value,$('hour').value))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
$('dismiss').onclick=()=>$('notes').close()
root.addEventListener('keydown',e=>e.stopPropagation())
// Keep the reusable 3D scene off the page while closed. Tools that traverse
// open shadow roots must only see the main atlas controls in that state.
function detach(){
 if(shell.open||!host.isConnected)return
 if($('sixPanel').open)$('sixPanel').close()
 stop();yiView.leaveReading()
 clearPersonalComparison();guideView.end();journal.close();environment.clear();motionView.close();draw?.stop()
 $('tags').replaceChildren();$('leaders').replaceChildren()
 if(mode===4)txt('legend','身体档案已锁定')
 host.remove()
}
shell.addEventListener('close',detach)
function launch({mode:next,version,selection,returnRow}){
 if(!shell.open)detach()
 stop();guideView.leave();mode=next
 if(mode===7)studyView.select(version,selection,false,returnRow)
 else if(mode===6&&returnRow&&(version===8||version===12))yiView.fromReading(version,selection,returnRow)
 else if(mode===3)motionView.example(false,5)
 else{focus='season';feature='sense';layer='hour'}
 $('left').scrollTop=$('right').scrollTop=0
 $('center').click()
 if(shell.open){render();return}
 open(true)
}
async function open(direct=false){
 if(shell.open)return
 if(!direct&&mode===7)mode=0
 // The native close event can still be queued when the user reopens.
 detach()
 pause()
 document.body.append(host)
 if(type==='当前时刻快照'&&!duo)a=read(now())
 shell.showModal();shell.scrollTop=0
 window.dispatchEvent(new Event(mode===7?'guanluo:study_atlas_open':'guanluo:time_atlas_open'))
 render()
 if(draw||starting)return
 starting=true
 try{
   const source=getSource()
   if(!source)throw Error('模型暂不可用')
   draw=await stage($,source,pick)
   if(shell.open)body(a)
   else draw.stop()
 }catch{
   txt('status','三维资源暂不可用。可继续对读时序，稍后重新进入以重试。')
   $('status').hidden=false
 }finally{starting=false}
}
init();stop()
document.getElementById('openTimeAtlas').onclick=()=>open()
document.getElementById('openStudyAtlas').onclick=()=>launch({mode:7,version:13})
return {open,fromBook:launch,lookup(q,advancedOnly=false){
 const target=studyTopic(q)
 if(!target||advancedOnly&&!(target.version>=25))return false
 launch(target)
 return true
},get active(){return shell.open}}
}
