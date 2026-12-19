import {mountBodyRings} from './bodyRings.js'
import {archiveKey,decode,localDay,shift,validDay} from './ringRecords.js'
import {parseScene,publicAtlas} from './shareLink.js'
import {blockedDemo} from './navigation.js'
import css from './observation.css'
import {drawQr} from './localQr.js'

const topics=[
 {name:'午间困意',question:'午时对应心经，能解释中午犯困吗？',scene:'hour/720',task:'午间清醒感',options:['很困','有点困','清醒'],text:'“下出腋下”写的是心经循行。“午时”来自另一份传统配属资料。两者都不能说明某个人犯困的原因。',detail:'睡眠科学还会考虑清醒了多久。点开对读，找一找哪条资料讲路线，哪条讲时辰。'},
 {name:'久坐与肩颈',question:'久坐后肩颈紧，图里是哪一带？',scene:'parts/upper,spine,torso/-/L/-',task:'工作后肩颈感受',options:['紧绷','一般','放松'],text:'转到背面，对照肩臂肌、颈胸腹肌与颈胸椎。模型能帮助描述位置，不能判断紧绷的成因。',detail:'试着在身体年轮里点选肩颈，核对左右，记录当时的活动。共同出现不代表因果。'},
 {name:'饮食与消化',question:'吃完饭，食物先到哪里？',scene:'parts/digestive,small,colon/-/L/-',task:'餐后感受',options:['饱胀','一般','舒适'],text:'从食管与胃开始，再对照小肠和大肠。画面用于辨认结构，不能从感受推断某个器官有问题。',detail:'在身体年轮里选腹部，记录当时场景。回顾时只比较自己的记录。'}
]
const $=id=>document.getElementById(id)
export function setupObservation({display,pause,getBody}){
const host=document.createElement('div')
host.id='observation'
document.body.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=`<style>${css}</style><button id="launch" hidden>观络 · 今日观察</button><section hidden></section><dialog id="map" aria-label="身体年轮"><header>我的身体年轮 · 仅用虚构内容<button data-do="return">返回七天观察 →</button></header><div id="ringsRoot"></div></dialog>`
const panel=root.querySelector('section'),launch=root.querySelector('#launch'),map=root.querySelector('#map')
const key='guanluo.stage.week.v1'
let topic=0,refreshRings,problem='',page='home',sample=false
const day=(offset=0)=>shift(localDay(new Date()),offset)
function load(){
 try{
 const a=JSON.parse(localStorage.getItem(key)||'{}')
 if(!a||typeof a!=='object'||Array.isArray(a))throw Error()
 for(const plan of Object.values(a)){
 if(!validDay(plan.start)||plan.start>'9999-12-25'||!Array.isArray(plan.entries)||plan.entries.length!==7||!plan.entries.every(v=>[null,0,1,2].includes(v)))throw Error()
 }
 return a
 }catch{problem='存储不可用或记录异常，当前仅临时体验。';return {}}
}
let plans={}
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
 try{localStorage.setItem(key,JSON.stringify(plans))}catch{problem='本次未能保存，刷新后可能丢失。'}
}
function btn(action,title,main=false){return `<button data-do="${action}" class="${main?'main':''}">${title}</button>`}
function hide(){document.body.classList.remove('observing');panel.hidden=true;launch.hidden=document.body.classList.contains("home");launch.textContent=page==='home'?'观络 · 今日观察':'返回观察 · '+topics[topic].name}
function show(title,body){
 document.body.classList.add("observing");launch.hidden=true;panel.hidden=false
 panel.innerHTML=`<header>观络　/　${title}${btn('hide','收起')}</header>${body}<small>${problem||'科普体验 · 内容和位置待复核，不能用于诊疗。'}</small>`
 panel.scrollTop=0
}
function home(){
 page='home';sample=false
 show('今日观察',`<h2>今天想了解什么？</h2><p>选一个问题，转动人体，找出处，再留下自己的观察。</p>
 ${topics.map((t,i)=>`<nav>${btn('topic'+i,t.question,i===0)}</nav>`).join('')}
 <nav>${btn('ask','自由提问')}${btn('map','身体年轮')}${btn('week','七天回顾')}</nav>
 <details><summary>社区试讲 · 体验反馈</summary><p>你能区分循行原文与时辰配属吗？自愿匿名选择，仅统计本次打开期间的点击。</p><nav>${btn('yes','可以')}${btn('no','还不清楚')}</nav><small id="votes"></small></details>`)
 votes()
}
function go(i,reset=true){
 pause()
 sample=false
 if(reset)answered=false
 topic=i
 display(parseScene('#scene/1/'+topics[i].scene))
 result()
}
function result(){
 page='result'
 const t=topics[topic]
 show('01　看懂问题',`<h2>${t.question}</h2><p>${t.text}</p><aside>${t.detail}</aside>
 <nav>${topic===0?btn('compare','对读三份出处',true)+btn('ask','追问当前画面'):btn('ask','追问当前画面')+btn('source','查看模型来源')}</nav>
 ${topic===0?'<details><summary>考考自己 · “下出腋下”说明了什么？</summary><nav>'+btn('time','时间')+btn('path','路线')+btn('cause','困意的原因')+'</nav><p id="quizAnswer" role="status"></p></details>':''}
 <nav>${btn('week','七天观察',true)}${btn('map','在身体上记一笔')}</nav>
 <nav>${btn('share','分享科普场景')}${btn('home','换个问题')}</nav>`)
}
function dates(start){return Array.from({length:7},(_,i)=>shift(start,i))}
function week(){
 page='week'
 if(!problem)plans=load()
 const t=topics[topic],p=sample?{start:day(-6),entries:[0,1,null,1,2,1,2]}:plans[topic]
 const tabs=topics.map((t,i)=>`<button data-do="tab${i}" aria-pressed="${i===topic}">${t.name}</button>`).join('')
 let body=`<nav>${tabs}</nav><h2>${t.task}</h2>`
 if(!p)body+=`<p>从今天起连续七天，每天选一次感受。只在这台设备的当前浏览器保存，未加密。请用虚构内容体验。</p><nav>${btn('start','确认加入计划',true)}${btn('sample','看虚构示例')}</nav>`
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
 show('02　记录与回顾',body+`<nav>${btn('topic'+topic,'重看三维讲解')}${btn('home','首页')}</nav>`)
}
function rings(){
 sample=false
 pause()
 hide()
 map.showModal()
 if(refreshRings)refreshRings()
 else refreshRings=mountBodyRings(root.getElementById('ringsRoot'),getBody())
}
map.addEventListener('close',week)
host.addEventListener('keydown',e=>{
 e.stopPropagation()
 if(e.key==='Escape'&&!map.open)hide()
})
let yes=0,no=0,correct=0,attempts=0,answered=false
function votes(){const el=root.querySelector('#votes');if(el)el.textContent='可以 '+yes+' 次 · 还不清楚 '+no+' 次。首次作答正确 '+correct+' / '+attempts+' 轮。'}
function share(){
 const url=publicAtlas+'#scene/1/'+topics[topic].scene
 page='share'
 show('分享科普',`<h2>${topics[topic].name}</h2><canvas></canvas><p>扫码仅打开公开图谱的对应位置，不包含提问、身体记录或计划。</p><nav><a href="${url}" target="_blank" rel="noreferrer">打开公开场景</a>${btn('result','返回')}</nav>`)
 drawQr(panel.querySelector('canvas'),url)
}
function ask(){hide();$('openPocket').click()}
launch.onclick=()=>({home,week,result,share}[page]())
root.addEventListener('click',e=>{
 const a=e.target.dataset.do
 if(!a)return
 if(a.startsWith('topic'))return go(+a.at(-1))
 if(a.startsWith('tab')){sample=false;topic=+a.at(-1);return week()}
 if(a.startsWith('rate')&&!sample){
 const p=plans[topic]
 if(!p)return week()
 const i=dates(p.start).indexOf(day())
 if(i>=0){p.entries[i]=+a.at(-1);save()}
 return week()
 }
 if(['time','path','cause'].includes(a)){
  if(!answered){answered=true;attempts++;if(a==='path')correct++}
  root.querySelector('#quizAnswer').textContent=a==='path'?'答对了。请用自己的话讲给家人听。':'这四个字描述路线。请再打开对读，找出时辰的另一份出处。'
  return
 }
 const actions={home,hide,week,map:rings,share,ask,result,
 source(){show('资料依据',`<h2>解剖结构对照</h2><p>本页使用 BodyParts3D 4.0 模型，经过简化、配准和配色。部位仅供科普观察，仍待复核。</p><aside>© The Database Center for Life Science · CC BY 4.0</aside><nav><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/" target="_blank" rel="noreferrer">模型资料 ↗</a>${btn('result','返回讲解')}</nav>`)},
 compare(){
   go(0,false)
   hide()
   $('dialog').addEventListener('close',result,{once:true})
   $('compareTime').click()
 },
 return(){map.close()},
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
 if(/饭后|消化|餐后|吃完饭|食物.*哪/.test(q))return ()=>go(2)
}
$('openObservation').onclick=()=>{topic=0;home()}
$('openRings').onclick=rings
$('openWeek').onclick=()=>{sample=false;week()}
function dismiss(){
 hide()
 launch.hidden=true
}
for(const id of ['home','brand','topics','journeys','saved','findAtlas'])$(id).addEventListener('click',dismiss)
window.addEventListener('hashchange',dismiss)
return {handle(raw){
 if(blockedDemo(raw))return false
 const action=route(raw)
 if(!action)return false
 if($('pocket').open)$('pocket').close()
 action()
 return true
}}
}
