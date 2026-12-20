import {translateObservation} from './languages.js'
import {mountBodyRings} from './bodyRings.js'
import {manageObservation} from './observationPrivacy.js'
import {weekKey as key,checkedWeeks} from './observationArchive.js'
import {archiveKey,decode,localDay,shift} from './ringRecords.js'
import {describeShare,parseScene} from './shareLink.js'
import {receiverOptions,receiverPolicy,shareTarget} from './shareTarget.js'
import {blockedDemo} from './navigation.js'
import css from './observation.css'
import {drawQr} from './localQr.js'

import {topics} from './observationTopics.js'
const $=id=>document.getElementById(id)
export function setupObservation({display,pause,getBody}){
const host=document.createElement('div')
host.id='observation'
document.body.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>${css}</style><button id="launch" hidden>观络 · 今日观察</button><section hidden></section><dialog id="map" aria-label="身体年轮"><header>我的身体年轮 · 仅用虚构内容<button data-do="return">返回七天观察 →</button></header><div id="ringsRoot"></div></dialog>`
const panel=root.querySelector('section'),launch=root.querySelector('#launch'),map=root.querySelector('#map')
document.addEventListener('guanluo:language',()=>translateObservation(panel))
let weekRaw=null
let topic=0,refreshRings,problem='',page='home',sample=false
let step=0,chosen=''
const publicTopic=()=>({kind:'observe',id:topics[topic].id})
const day=(offset=0)=>shift(localDay(new Date()),offset)
function load(){
 try{
 weekRaw=localStorage.getItem(key)
 return checkedWeeks(JSON.parse(weekRaw??'{}'))
 }catch{problem='存储不可用或记录异常，当前仅临时体验。';return {}}
}
let plans={}
const privacy=manageObservation(root,{
 temporary:()=>refreshRings?.temporary()??0,
 refresh(clear){
   problem='';plans=load();sample=false
   refreshRings?.refresh(clear)
   if(page==='week'&&!panel.hidden)week()
 }
})
function mapCount(days){
 try{
 const entries=decode(localStorage.getItem(archiveKey))
 return entries.filter(v=>v.source==='self'&&days.includes(v.day)).length
 }catch{return null}
}
window.addEventListener('storage',event=>{
 if(!problem&&(event.key===key||event.key===null)){
  plans=load()
  if(page==='week'&&!panel.hidden)week()
 }
})
function save(){
 if(problem)return
 try{
   if(localStorage.getItem(key)!==weekRaw){
     plans=load()
     if(!problem)alert('观察已在其他窗口变化，本次操作未保存。请核对后重试。')
     return
   }
   const next=Object.keys(plans).length?JSON.stringify(checkedWeeks(plans)):null
   if(next===null)localStorage.removeItem(key)
   else localStorage.setItem(key,next)
   weekRaw=next
 }catch{problem='本次未能保存，刷新后可能丢失。'}
}
function btn(action,title,main=false){return `<button data-do="${action}" class="${main?'main':''}">${title}</button>`}
function hide(){document.body.classList.remove('observing','observingScene');panel.hidden=true;launch.hidden=document.body.classList.contains("home");launch.textContent=page==='home'?'观络 · 今日观察':'返回观察 · '+topics[topic].name}
function show(title,body){
 const guided=page==='present'
 document.body.classList.toggle('observingScene',guided)
 document.body.classList.add("observing");launch.hidden=true;panel.hidden=false
 panel.classList.toggle('guide',guided)
 panel.innerHTML=`<header>观络　/　${title}${btn('hide','收起')}</header>${body}<small>${problem||'科普体验 · 内容和位置待复核，不能用于诊疗。'}</small>`
 translateObservation(panel)
 panel.scrollTop=0
 if(guided)panel.querySelector('header button').focus({preventScroll:true})
}
function home(){
 page='home';sample=false
 show('今日观察',`<h2>今天想了解什么？</h2><p>选一个问题，转动人体，找出处，再留下自己的观察。</p>
 ${topics.map((t,i)=>`<nav>${btn('topic'+i,t.question,i===0)}</nav>`).join('')}
 <nav>${btn('ask','自由提问')}${btn('map','身体年轮')}${btn('week','七天回顾')}${btn('privacy','数据与隐私')}</nav>
 <details><summary>社区试讲 · 体验反馈</summary><p>你能区分循行原文与时辰配属吗？自愿匿名选择，仅统计本次打开期间的点击。</p><nav>${btn('yes','可以')}${btn('no','还不清楚')}</nav><small id="votes"></small></details>`)
 votes()
}
function go(i,reset=true){
 pause()
 sample=false
 if(reset||topic!==i){answered=false;chosen='';step=0}
 topic=i
 display(parseScene('#scene/1/'+topics[i].scene))
 result()
}
function present(i=step){
 const t=topics[topic],item=t.steps[i]
 if(!item)return
 step=i
 page='present'
 pause()
 show('三维讲解　'+(step+1)+' / '+t.steps.length,`<h2>${item[1]}</h2><p>${item[2]}</p>
 <nav>${step?btn('prev','上一镜'):btn('result','回到问题')}${step+1<t.steps.length?btn('next','下一镜',true):btn('source','对读资料',true)}${btn('ask','追问')}</nav>`)
 display(parseScene('#scene/1/'+item[0]))
}
function source(){
 page='source'
 const t=topics[topic]
 show('资料对读',`<h2>${t.name}</h2>${t.sources.map(s=>`<article><b>${s.label}</b><p>${s.text}</p><a href="${s.url}" target="_blank" rel="noreferrer">${s.name} ↗</a></article>`).join('')}
 <small>复核编号 · observation/${t.id}</small>
 <nav>${t.quiz?btn('quiz','考考自己',true):btn('week','七天观察',true)}${btn('result','返回问题')}</nav>`)
}
function mark(a){
 const q=topics[topic].quiz
 chosen=a
 const answer=root.querySelector('#quizAnswer')
 for(const b of answer.parentNode.querySelectorAll('button[data-do]'))b.setAttribute('aria-pressed',String(b.dataset.do===a))
 answer.textContent=(a===q.answer?q.right:q.hint)+'　· check/'+topics[topic].id
}
function result(quizOpen=false){
 const t=topics[topic]
 if(page==='present'&&step<t.steps.length-1)display(parseScene('#scene/1/'+t.scene))
 page='result'
 show('01　看懂问题',`<h2>${t.question}</h2><p>${t.text}</p><aside>${t.detail}</aside>
 <nav>${btn('present','三维讲解',true)}${btn('source','资料依据')}${btn('ask','追问')}</nav>
 ${topic===0?'<nav>'+btn('compare','时辰与节律 · 展开对读')+'</nav>':''}
 ${t.quiz?'<details id="quiz"><summary>考考自己 · '+t.quiz.prompt+'</summary><nav>'+t.quiz.choices.map(([id,label])=>btn(id,label)).join('')+'</nav><p id="quizAnswer" role="status"></p></details>':''}
 <small>复核编号 · observation/${t.id}</small>
 <nav>${btn('week','七天观察',true)}${btn('map','在身体上记一笔')}</nav>
 <nav>${btn('share','分享科普场景')}${btn('home','换个问题')}</nav>`)
 if(t.quiz&&(chosen||quizOpen===true)){
   root.getElementById('quiz').open=true
   if(chosen)mark(chosen)
   if(quizOpen===true)root.querySelector('#quiz summary').focus()
 }
}
function dates(start){return Array.from({length:7},(_,i)=>shift(start,i))}
function week(){
 page='week'
 if(!problem)plans=load()
 const t=topics[topic],p=sample?{start:day(-6),entries:[0,1,null,1,2,1,2]}:plans[topic]
 const tabs=topics.map((t,i)=>`<button data-do="tab${i}" aria-pressed="${i===topic}">${t.name}</button>`).join('')
 let body=`<nav>${tabs}</nav><h2>${t.task}</h2>`
 if(!p)body+=`<p>从今天起连续七天，每天选一次感受。只在这台设备的当前浏览器保存，未加密。请用虚构内容体验。</p><nav>${btn('start','确认加入计划',true)}${btn('sample','看虚构示例')}${btn('map','身体年轮')}</nav>`
 else{
 const days=dates(p.start),today=days.indexOf(day()),n=p.entries.filter(x=>x!==null).length
 body+=`<em>${sample?'虚构示例 · 不写入档案':today<0?'本期已结束':'本机记录 · 今日可修改'}　${n} / 7 天</em><aside class="days">${days.map((d,i)=>`<b>${d.slice(5)}<strong>${t.options[p.entries[i]]??'—'}</strong></b>`).join('')}</aside>
 <p>${t.options.map((v,i)=>v+' '+p.entries.filter(x=>x===i).length+' 天').join(' · ')}</p>
 <small>空白表示没有记录。仅汇总自述，不评价疗效。</small>`
 if(!sample){
 body+='<p>'+(today<0?'可以结束观察，或重新开始七天。':p.entries[today]===null?'今天还没记录，选择下方感受即可保存。':'今天已记录。明天再来，看看感受有无变化。')+'</p>'
 const count=mapCount(days)
 if(count)body+='<small>同期身体年轮另有 '+count+' 条已保存的自述，未计入打卡。可回到地图核对位置。</small>'
 }
 if(sample)body+=`<nav>${btn('real','退出示例',true)}</nav>`
 else{
 if(today>=0)body+=`<p>今天的感受</p><nav>${t.options.map((v,i)=>`<button data-do="rate${i}" aria-pressed="${p.entries[today]===i}">${v}</button>`).join('')}</nav>`
 body+=`<nav>${btn('map','查看身体年轮')}${btn('sample','虚构示例')}</nav><nav>${today<0?btn('start','开始新一周'):''}${btn('delete','删除本期')}</nav>`
 }
 }
 show('七天回顾',body+`<nav>${btn('present','重看三维讲解')}${btn('topic'+topic,'回到问题')}${btn('home','首页')}${btn('privacy','数据与隐私')}</nav>`)
}
function rings(){
 sample=false
 pause()
 hide()
 map.showModal()
 if(refreshRings)refreshRings.refresh()
 else refreshRings=mountBodyRings(root.getElementById('ringsRoot'),getBody(),privacy)
}
map.addEventListener('cancel',e=>{if(refreshRings&&!refreshRings.discard())e.preventDefault()})
map.addEventListener('close',week)
host.addEventListener('keydown',e=>{
 e.stopPropagation()
 if(e.key==='Escape'&&!map.open&&!root.getElementById('privacy').open)hide()
})
let yes=0,no=0,correct=0,attempts=0,answered=false
function votes(){const el=root.querySelector('#votes');if(el)el.textContent='可以 '+yes+' 次 · 还不清楚 '+no+' 次。首次作答正确 '+correct+' / '+attempts+' 轮。'}
function share(){
 const hash=describeShare(publicTopic()).hash
 page='share'
 show('分享科普',`<h2>${topics[topic].name}</h2><label>接收端　<select id="topicReceiver"></select></label><p id="topicScope" role="status"></p><canvas aria-label="公开场景二维码"></canvas><input id="topicURL" readonly aria-label="公开场景链接"><nav>${btn('copy','复制链接')}<a target="_blank" rel="noreferrer">打开公开场景</a>${btn('result','返回')}</nav><details id="topicOriginal"><summary>保留完整问题与讲解</summary>在同版图谱的「分享」中粘贴编号。<input readonly aria-label="完整问题编号"></details><p>仅分享公开内容。答题、打卡、身体记录和私人提问均不分享。</p>`)
 const select=root.getElementById('topicReceiver'),qr=panel.querySelector('canvas')
 const original=root.getElementById('topicOriginal'),scope=root.getElementById('topicScope')
 receiverOptions(select)
 select.onchange=()=>{
   const target=shareTarget(hash,receiverPolicy(location.href,select.value))
   root.getElementById('topicURL').value=target.url
   original.hidden=!target.reduced
   original.open=false
   original.querySelector('input').value=hash
   panel.querySelector('nav a').href=target.url
   panel.querySelector('[data-do=copy]').textContent='复制链接'
   scope.textContent=target.caption+'。'+(target.reduced?'不带问题与讲解，可切换至完整场景。':
     select.value==='here'?'包含本站地址与路径，确认对方可访问后再分享。':'旧站可能无法识别，请先确认接收版本。')
   qr.hidden=false
   try{drawQr(qr,target.url)}catch{qr.hidden=true;scope.textContent+='二维码不可用，可复制链接。'}
 }
 select.onchange()
}
function ask(){hide();$('openPocket').click()}
launch.onclick=()=>({home,week,result,share,present,source}[page]())
async function copy(){
 const input=root.getElementById('topicURL')
 const link=input.value
 try{await navigator.clipboard.writeText(link);if(input.isConnected&&input.value===link)panel.querySelector('[data-do=copy]').textContent='已复制'}
 catch{input.focus();input.select()}
}
root.addEventListener('click',e=>{
 const a=e.target.dataset.do
 if(!a)return
 if(a.startsWith('topic'))return go(+a.at(-1))
 if(a.startsWith('tab')){sample=false;topic=+a.at(-1);step=0;chosen='';answered=false;return week()}
 if(a.startsWith('rate')&&!sample){
 const p=plans[topic]
 if(!p)return week()
 const i=dates(p.start).indexOf(day())
 if(i>=0){p.entries[i]=+a.at(-1);save()}
 return week()
 }
 const quiz=topics[topic].quiz
 if(quiz?.choices.some(([id])=>id===a)){
  if(!answered){answered=true;attempts++;if(a===quiz.answer)correct++}
  mark(a)
  return
 }
 const actions={home,hide,week,map:rings,share,ask,result,source,copy,privacy,
 present:()=>present(0),next:()=>present(step+1),prev:()=>present(step-1),quiz:()=>result(true),
 compare(){
   go(0,false)
   hide()
   $('dialog').addEventListener('close',result,{once:true})
   $('compareTime').click()
 },
 return(){if(!refreshRings||refreshRings.discard())map.close()},
 start(){if(plans[topic]&&!confirm('新计划将替换本期记录，继续吗？'))return
 plans[topic]={start:day(),entries:Array(7).fill(null)};save();week()},
 sample(){sample=true;week()},real(){sample=false;week()},
 delete(){if(confirm('删除这一主题的七天计划和打卡？身体年轮单独管理。')){delete plans[topic];save();week()}},
 yes(){yes++;votes()},no(){no++;votes()}}
 actions[a]?.()
})
function route(raw){
 const q=raw.trim()
 if(!q||/急救|昏迷|晕厥|呼吸困难|胸闷|大汗|出血|疼|痛|怎么办|用药|处方|诊断|治疗|针刺|自杀|自伤|剂量|推荐|危险|不想|别讲/.test(q))return
 if(/^(帮我|我想|请)?(加入|开始|记录|观察|回顾|打开|查看|看看)?(一下)?(我的)?(七天|7天|一周|今天的)(计划|观察|记录|回顾|感受)?[。！]?$/.test(q))return week
 if(/^(打开|查看|看看)?(我的)?身体年轮$/.test(q))return rings
 if(/午时|中午.*困|午间.*困|下午.*困|白天.*困/.test(q))return ()=>go(0)
 if(/肩颈|久坐.*肩|肩膀.*紧/.test(q))return ()=>go(1)
 if(/饭后|消化|餐后|吃完饭|食物.*哪|胃之后.*哪/.test(q))return ()=>go(2)
}
$('openObservation').onclick=()=>{topic=0;chosen='';answered=false;home()}
$('openRings').onclick=rings
$('openWeek').onclick=()=>{sample=false;week()}
function dismiss(){
 hide()
 launch.hidden=true
}
for(const id of ['home','brand','topics','journeys','saved','findAtlas'])$(id).addEventListener('click',dismiss)
window.addEventListener('hashchange',dismiss)
return {privacy,get publicTopic(){return !panel.hidden&&['result','share','present','source'].includes(page)?publicTopic():null},
 inspect(id){const i=topics.findIndex(t=>t.id===id);if(i>=0)go(i)},handle(raw){
 if(blockedDemo(raw))return false
 const action=route(raw)
 if(!action)return false
 if($('pocket').open)$('pocket').close()
 action()
 return true
}}
}
