import {followKey,checkedFollows} from './observationArchive.js'
import {body} from './ringScene.js'
import {lessons,ringLimit} from './ringLessons.js'
import {archiveKey,decode,localDay,validDay,shift,ranges,periods,feelings,scenes,durations,areas,sides,bilateral,label,inRange,group,summarize} from './ringRecords.js'

import styles from './bodyRings.css'
import markup from './bodyRings.html'

export function mountBodyRings(host,source,privacy){
const root=host.attachShadow({mode:'open'})
root.innerHTML='<style>'+styles+'</style>'+markup
const $=id=>root.getElementById(id)
const panel=$('panel')
const tabs=['身体感受','历史记录','生活习惯','关注主题','知识讲解']
const ticks=['今天','7 天','30 天','90 天','全部']
const today=()=>localDay(new Date())
let followRaw=null
let view,tab=0,demo=false,draft=null,editing=null,session=[],archive=[],follows=[],filter='',selected=0,route=false
let raw=null,blocked=false,followBlocked=false
const samples=[
 [0,1,'左侧','紧绷','电脑办公',4],[1,3,'中间','酸胀','饭后',3],
 [2,1,'左侧','紧绷','电脑办公',3],[4,4,'右侧','酸胀','运动后',4],
 [5,2,'中间','不适','久坐',3],[6,1,'左侧','紧绷','久坐',5],
 [8,0,'中间','不适','电脑办公',2],[12,2,'中间','紧绷','久坐',2],
 [21,4,'右侧','酸胀','运动后',2],[38,1,'右侧','酸胀','通勤',2],[102,3,'中间','不适','饭后',2]
].map(([ago,i,side,feeling,scene,level],n)=>({
 id:'example'+n,source:'sample',created:Date.now()-ago*86400000,day:shift(today(),-ago),
 period:ago?'下午':'时间不详',area:lessons[i].area,side,feeling,scene,level,duration:'间歇出现',note:'',anchor:null
}))
let sampleFollows=[1,4]
function read(){
 try{raw=localStorage.getItem(archiveKey);archive=decode(raw);blocked=false}
 catch{blocked=true;archive=[]}
 try{
   followRaw=localStorage.getItem(followKey)
   follows=checkedFollows(JSON.parse(followRaw??'[]'));followBlocked=false
 }catch{follows=[];followBlocked=true}
}
function persist(next){
 try{
   if(blocked||localStorage.getItem(archiveKey)!==raw)throw Error()
   const json=next.length?JSON.stringify(next):null
   decode(json)
   if(json)localStorage.setItem(archiveKey,json)
   else localStorage.removeItem(archiveKey)
   raw=json;archive=next
   return true
 }catch{return false}
}
function notice(text){
 $('notice').hidden=!text
 $('notice').textContent=text
}
function moveToPanel(){
 if(matchMedia('(max-width:760px)').matches)panel.scrollIntoView({block:'start'})
 panel.focus({preventScroll:true})
}
function showMap(){
 if(matchMedia('(max-width:760px)').matches)$('viewer').scrollIntoView({block:'start'})
}
const options=(values,active)=>values.map(v=>`<option ${v===active?'selected':''}>${v}</option>`).join('')
const select=(id,name,values,active)=>`<label>${name}<select id="${id}">${options(values,active)}</select></label>`
function choose(row,original=null){
 if(demo||tab>2)return
 if(draft){
   draft=row
   $('area').value=row.area;$('side').value=row.side
   updatePlace()
 }else{
   editing=original
   draft=row
   paint()
 }
 moveToPanel()
}
function updatePlace(){
 const area=$('area').value,side=$('side')
 side.options[2].disabled=bilateral(area)
 if(side.selectedOptions[0].disabled)side.value='左侧'
 const exact=draft.anchor&&area===draft.area&&side.value===draft.side
 const row={area,side:side.value,anchor:exact?draft.anchor:null}
 $('placeInfo').textContent=exact?'按点击位置标注，左右按人体自身区分。请核对部位。':'按所选部位的代表位置标注。点人体可重新定位。'
 view?.mark([{row,text:label(row),click:moveToPanel}])
 return row
}
function form(){
 const saved=editing&&archive.includes(editing)
 panel.innerHTML=`<div class="between"><h2>${editing?'修改身体感受':'记录身体感受'}</h2><button id="cancel" class="quiet">取消</button></div>
 <form id="record" autocomplete="off">
 <div class="row">${select('side','侧别',sides,draft.side)}${select('area','部位',Object.keys(areas),draft.area)}</div>
 <small id="placeInfo"></small>
 <div class="row">${select('feeling','感觉',['请选择',...feelings])}${select('duration','持续情况',durations,'不确定')}</div>
 <div class="between"><span id="levelLabel">程度</span><output id="score">请选择</output></div>
 <div id="level" role="group" aria-labelledby="levelLabel">${Array.from({length:11},(_,i)=>`<button type="button" aria-pressed="false" data-level="${i}">${i}</button>`).join('')}</div>
 <div class="row"><label>开始日期<input id="day" type="date" required min="1900-01-01" max="${today()}" value="${today()}"></label>${select('period','大致时段',periods)}</div>
 ${select('scene','当时场景',scenes,'未填写')}
 <label>补充说明<textarea id="note" maxlength="300" rows="2" placeholder="可选，请使用虚构内容体验"></textarea></label>
 <small>仅本次记录在刷新后清除。档案保存在当前浏览器，未加密。</small>
 <div id="formError" role="alert" class="error"></div>
 <div class="actions">${saved?'':'<button type="submit" value="once">'+(editing?'修改本次记录':'仅本次记录')+'</button>'}<button class="primary" type="submit" value="archive" ${blocked?'disabled':''}>${saved?'保存修改':'保存到我的档案'}</button></div>
 </form>`
 let level=null
 for(const b of $('level').children)b.onclick=()=>{
   level=+b.dataset.level
   for(const item of $('level').children)item.setAttribute('aria-pressed',item===b)
   $('score').value=level+' / 10'
 }
 if(editing){
   for(const id of ['feeling','duration','day','period','scene','note'])$(id).value=editing[id]
   $('level').children[editing.level].click()
 }
 $('area').onchange=$('side').onchange=()=>{const row=updatePlace();view?.faceView(!row.anchor&&areas[row.area][2]<0)}
 updatePlace()
 $('cancel').onclick=()=>{draft=editing=null;paint();showMap()}
 $('record').onsubmit=e=>{
   e.preventDefault()
   const val=id=>$(id).value,day=val('day')
   const error=msg=>$('formError').textContent=msg
   if(!feelings.includes(val('feeling')))return error('请选择这次的感觉。')
   if(level===null)return error('请选择这次的程度。')
   if(!validDay(day)||day<'1900-01-01'||day>today())return error('请选择今天或更早的日期。')
   const row={...updatePlace(),id:editing?.id??crypto.randomUUID(),source:'self',created:editing?.created??Date.now(),day,
    period:val('period'),feeling:val('feeling'),duration:val('duration'),scene:val('scene'),level,note:val('note').trim()}
   const save=saved||e.submitter?.value==='archive'
   const replace=list=>list.map(item=>item===editing?row:item)
   if(save){
     if(!persist(saved?replace(archive):[...archive,row]))return error('未保存。档案已变化或存储不可用，原记录保留。请核对后重试。')
     if(editing&&!saved)session=session.filter(item=>item!==editing)
   }else if(editing)session=replace(session)
   else session.push(row)
   if(!inRange([row],today(),ranges[+$('range').value]).length)$('range').value='4'
   draft=editing=null;tab=0;filter='';paint()
   if(view&&!view.focus(row,1))notice('位置暂不可用，已保留文字记录。')
   else $('result').textContent=save?'已保存到本机档案。':'已添加本次记录，刷新后清除。'
   showMap()
 }
}
function logs(rows){
 const root=$('logs')
 if(!rows.length){root.innerHTML='<p>这段时间没有匹配的记录。</p>';return}
 for(const r of rows){
   const details=document.createElement('details')
   details.className='log'
   const where=demo?'虚构示例':session.includes(r)?'仅本次':'本机档案'
   const pointAvailable=view&&view.position(r)
   details.innerHTML=`<summary><strong>${label(r)} · ${r.feeling}</strong>　${r.level} / 10
    <small>${r.day}　${r.period}　·　${r.scene}　·　${where}</small></summary>
    <p></p><div class="actions"><button class="locate" ${pointAvailable?'':'disabled'}>${pointAvailable?'在图上定位':'位置不可用'}</button>
    ${demo?'':'<button class="edit quiet">修改</button><button class="repeat quiet">同处再记</button><button class="danger quiet">删除这条</button>'}</div>`
   details.querySelector('p').textContent=[r.duration,r.anchor?'体表选点':'部位示意',r.note].filter(Boolean).join(' · ')
   details.querySelector('.locate').onclick=()=>{view.focus(r);showMap()}
   if(!demo)details.querySelector('.edit').onclick=()=>choose({area:r.area,side:r.side,anchor:r.anchor},r)
   if(!demo)details.querySelector('.repeat').onclick=()=>{
     if(pointAvailable)view.focus(r,1)
     choose({area:r.area,side:r.side,anchor:pointAvailable?r.anchor:null})
   }
   if(!demo)details.querySelector('.danger').onclick=()=>{
     if(!confirm('删除这条'+where+'记录？'))return
     if(session.includes(r))session=session.filter(item=>item!==r)
     else if(!persist(archive.filter(item=>item!==r)))return notice('删除失败，请检查存储或刷新后重试。')
     paint()
   }
   root.append(details)
 }
}
function review(rows,days){
 if(!rows.length)return ''
 const {places,dates,weekday,best,last}=summarize(rows,today(),days)
 const bars=places.map(([name,list])=>`<div class="stat">${name}<i style="--w:${100*list.length/places[0][1].length}%"></i>${list.length} 次</div>`).join('')
 return `<div class="summary"><span><b>${rows.length}</b>条自述</span><span><b>${dates.length}</b>个有记录的日期</span></div>
 ${bars}
 <h3>周一至周五有多少条？</h3><p>共 ${weekday.length} 条，周末 ${rows.length-weekday.length} 条。按开始日期统计，未计调休。</p>
 <div class="actions">${['全部','周一至周五','周末'].map((v,i)=>`<button data-week="${i}" aria-pressed="${(+filter||0)===i}">${v}</button>`).join('')}</div>
 ${last.gap>0?`<h3>哪项最久没再记录？</h3><p>${last.key}，上次记录在 ${last.day}，距今 ${last.gap} 天。没有新记录不能说明感受消失。</p>`:''}
 ${best?`<h3>哪 7 天记录最密？</h3><p>${best.start} 至 ${best.end}，共 ${best.count} 天有记录。同日多条计一天，并列时取最近一段。</p>`:''}`
}
function knowledge(){
 const pins=demo?sampleFollows:follows
 const learning=tab===4
 const lesson=lessons[selected]
 $('source').textContent=learning?'教学示意':demo?'示例关注':'自主关注'
 $('legend').textContent=learning?(route?'传统经脉路线':'解剖模型'):'菱形为关注部位'
 $('tip').textContent='拖动旋转 · '+(learning?'教学内容待复核':'点击菱形查看讲解')
 const items=learning?[selected]:pins
 panel.innerHTML=`<h2>${tabs[tab]}</h2><p>${learning?'教学内容独立展示，不根据自述推断病因。':'仅展示主动选择的知识主题。关注与取消均不影响身体记录。'}</p>
 ${learning?`<div class="actions">${lessons.map((o,i)=>`<button data-lesson="${i}" aria-pressed="${selected===i}">${o.area}</button>`).join('')}</div>`:''}
 ${!items.length?'<p class="note">还没有关注。可从下面五个部位开始。</p>':''}
 ${items.map(i=>{
   const o=lessons[i]
   return `<section class="lesson"><div class="between"><h3>${o.area} · ${learning&&route?o.route.name:o.name}</h3>
   <button data-follow="${i}" class="quiet" ${!demo&&followBlocked?'disabled':''}>${pins.includes(i)?'取消关注':'＋ 关注'}</button></div>
   <p>${learning&&route?o.route.summary:o.guide}</p>
   <div class="actions"><button data-shape="${i}" aria-pressed="${learning&&!route}">看解剖</button><button data-route="${i}" aria-pressed="${learning&&route}">看经脉</button></div></section>`
 }).join('')}
 ${learning?`<h3>${route?'怎样理解这条线？':'怎样看这幅图？'}</h3><p>${ringLimit(lesson,route)}</p>
 <small>观络 · BodyParts3D / 经脉图谱 ${lesson.route.id} · rings/${lesson.shape} · 待专业复核</small>`:
 `<h3>选择关注</h3><div class="actions">${lessons.map((o,i)=>`<button data-follow="${i}" aria-pressed="${pins.includes(i)}" ${!demo&&followBlocked?'disabled':''}>${pins.includes(i)?'✓ ':'＋ '}${o.area}</button>`).join('')}</div>`}
 <p id="lessonStatus" role="status"></p>`
 function open(i,r){selected=i;route=r;tab=4;paint();showMap()}
 for(const b of panel.querySelectorAll('[data-lesson],[data-shape],[data-route]')){
   b.onclick=()=>open(+(b.dataset.lesson??b.dataset.shape??b.dataset.route),'route' in b.dataset)
 }
 for(const b of panel.querySelectorAll('[data-follow]'))b.onclick=()=>{
   const i=+b.dataset.follow
   const next=pins.includes(i)?pins.filter(n=>n!==i):[...pins,i]
   if(demo)sampleFollows=next
   else try{
     if(localStorage.getItem(followKey)!==followRaw)return notice('关注已在其他窗口变更，请重开年轮后核对。')
     const value=next.length?JSON.stringify(checkedFollows(next)):null
     if(value)localStorage.setItem(followKey,value)
     else localStorage.removeItem(followKey)
     follows=next;followRaw=value
   }
   catch{return notice('浏览器无法保存关注，原有关注保留。')}
   paint()
 }
 if(!learning&&pins.length===1)view?.faceView(pins[0]===2)
 view?.mark(learning?[]:pins.map(i=>({row:{area:lessons[i].area,side:[1,4].includes(i)?'左侧':'中间'},
   text:lessons[i].area,style:'topic',click:()=>open(i,false)})))
 view?.teach(learning?lesson:null,route).catch(()=>{if($('lessonStatus'))$('lessonStatus').textContent='教学模型加载失败，可继续阅读文字。'})
}
function paint(){
 const days=ranges[+$('range').value],all=demo?samples:[...session,...archive]
 const rows=inRange(all,today(),days)
 $('mine').setAttribute('aria-pressed',!demo);$('demo').setAttribute('aria-pressed',demo)
 notice(demo?'虚构示例 · 仅演示筛选和回顾，不会写入你的记录。选择「我的记录」可开始标注。':
   blocked?'本机档案不可用或格式不兼容，未覆盖旧数据。仍可做本次记录。':followBlocked?'本机关注明细无法读取，未覆盖原数据。':'')
 for(const [i,b] of [...$('tabs').children].entries())b.setAttribute('aria-pressed',i===tab)
 $('manageRings').disabled=!!draft||demo
 $('timeline').hidden=tab>=3
 if(tab>=3)return knowledge()
 view?.teach(null,false)
 $('range').disabled=!!draft
 $('range').setAttribute('aria-valuetext',ticks[+$('range').value])
 for(const [i,b] of [...$('ticks').children].entries()){
   b.setAttribute('aria-pressed',i===+$('range').value)
   b.disabled=!!draft
 }
 $('rangeTitle').textContent=days===1?'今天':days===Infinity?'全部记录':'近 '+days+' 天'
 $('rangeInfo').textContent='按开始日期 · '+rows.length+' 条'+(demo?'示例':'自述')
 $('source').textContent=demo?'虚构示例':draft?'正在标注':'用户自述'
 $('legend').textContent=draft?'仅预览，尚未保存':!rows.length&&!tab?'空心圆为选点提示':tab===1?'圆环为最近一次的位置':tab===2?'场景与感受同时记录':'金色圆点为记录位置'
 $('tip').textContent=demo?'拖动旋转 · 点标记回顾示例':'拖动旋转 · 点体表记录 · 左右按人体区分'
 if(draft)return form()
 const title=tab===0?'身体感受':tab===1?'这段时间的记录':'记录时的生活场景'
 const subtitle=tab===0?'点人体，记下当时的感觉。也可以从部位列表开始。':tab===1?'按部位和侧别汇总，数字表示条数。点击圆环查看对应记录。':'按当时场景筛选。出现次数只表示一同记录的次数，不能说明因果。'
 const groups=group(rows,r=>r.scene)
 let shown=rows
 if(tab===2){
   if(!groups.some(([k])=>k===filter))filter=''
   if(filter)shown=rows.filter(r=>r.scene===filter)
 }
 if(tab===1&&filter){
   const {weekday}=summarize(rows,today(),days)
   shown=+filter===1?weekday:rows.filter(r=>!weekday.includes(r))
 }
 panel.innerHTML=`<div class="between"><h2>${title}</h2><small>${demo?'虚构示例':'仅限本机'}</small></div>
 <p>${!tab&&demo?'试试拖动时间轴，或打开历史记录查看分布。':subtitle}</p>
 ${!tab?`<button class="primary wide" id="add">${demo?'返回我的记录':'＋　选择部位记录'}</button><p id="result" role="status"></p>`:''}
 ${tab===1?review(rows,days):''}
 ${tab===2?`<div class="actions"><button data-context="" aria-pressed="${!filter}">全部</button>${groups.map(([key,list])=>`<button data-context="${key}" aria-pressed="${key===filter}">${key} · ${list.length}</button>`).join('')}</div>`:''}
 <div class="between"><h3>${tab?'筛选结果':'按开始日期排列'} · ${shown.length}</h3>${!demo&&all.length?'<button id="erase" class="quiet danger">清空全部记录</button>':''}</div>
 <div id="logs"></div>
 ${!tab&&!all.length?'<div class="note">想先看看效果？点击「体验示例」，查看虚构的肩颈、腹部和膝部等记录。</div>':''}
 <p>标记只表达已记录的感受。教学模型和关注主题单独展示。</p>`
 logs(shown)
 if($('add'))$('add').onclick=()=>demo?$('mine').click():choose({area:'肩颈',side:'左侧',anchor:null})
 if($('erase'))$('erase').onclick=()=>{
   if(!confirm('清空全部日期的 '+all.length+' 条本次和本机记录？保留关注主题。此操作无法撤销。'))return
   if(archive.length&&!persist([]))return notice('清空失败，数据可能已变化，请刷新后重试。')
   session=[];paint()
 }
 for(const b of panel.querySelectorAll('[data-context],[data-week]'))b.onclick=()=>{
   filter=b.dataset.context??(b.dataset.week==='0'?'':b.dataset.week)
   paint()
 }
 const pins=[]
 if(!tab&&!rows.length&&!demo){
   for(const [area,side] of [['额头','中间'],['肩颈','左侧'],['腹部','中间'],['腰部','中间'],['膝部','右侧']]){
     const row={area,side,anchor:null}
     pins.push({row,text:area,style:'hint',click:anchor=>choose({...row,anchor})})
   }
 }else{
   const sets=tab===1?group(shown,label):group(shown,r=>r.anchor?JSON.stringify(r.anchor):label(r)).map(([,list])=>[label(list[0]),list])
   for(const [place,list] of sets){
     const row=list[0]
     const text=tab===2?[...new Set(list.map(r=>r.scene))].join(' / '):
       tab===1||list.length>1?place+' × '+list.length:place+' · '+row.feeling
     pins.push({row,text,style:tab===1?'history':'',click:()=>{
       const details=[...panel.querySelectorAll('details.log')]
       for(const [i,d] of details.entries())d.open=list.includes(shown[i])
       details.find(d=>d.open)?.scrollIntoView({block:'nearest'})
     }})
   }
 }
 view?.mark(pins)
}
function discard(){
 if(draft&&!confirm('离开会放弃未保存的内容，继续吗？'))return false
 draft=editing=null
 return true
}
function navigate(next,sample=demo){
 if(!discard())return
 tab=next;demo=sample;filter=''
 view?.faceView()
 paint()
}
for(const [i,text] of tabs.entries()){
 const b=document.createElement('button');b.textContent=text;b.onclick=()=>navigate(i)
 $('tabs').append(b)
}
for(const [i,text] of ticks.entries()){
 const b=document.createElement('button');b.textContent=text
 b.onclick=()=>{$('range').value=i;paint()}
 $('ticks').append(b)
}
$('range').oninput=paint
$('manageRings').onclick=privacy
$('mine').onclick=()=>navigate(0,false)
$('demo').onclick=()=>navigate(0,true)
$('back').onclick=()=>view?.faceView(true)
$('front').onclick=()=>view?.faceView()
function fallback(){
 view=null
 $('fallback').hidden=false
 $('viewer').querySelector('.overlay').replaceChildren()
 $('viewer').querySelector('canvas').hidden=true
 $('front').disabled=$('back').disabled=true
 if(!draft)paint()
}
read()
paint()
body($('viewer'),choose,fallback,source).then(v=>{
 view=v
 if(draft)updatePlace()
 else paint()
}).catch(fallback)
return {refresh(clear=false){if(clear)session=[];if(!draft){read();paint()}},discard,temporary:()=>session.length}
}
