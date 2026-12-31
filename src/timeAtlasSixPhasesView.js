// Prompt: prompts/six-phases.prompt.md

import {sixSlots,windowColumns} from './timeAtlasSixWindowsData.js'
import {names,modes,scope,peaks,clues,phaseTracks,scaleReadings,readsHours} from './timeAtlasSixPhases.js'
import {phaseStyle} from './timeAtlasSixPhasesStyle.js'

const button=(id,label,on,attrs='')=>`<button type="button" id="ph${id}"${
 on==null?'':' aria-pressed="'+on+'"'}${attrs}>${label}</button>`
const choices=(id,title,labels,i,cols=labels.length)=>`<div role="group" aria-label="${title}" class="olRow ol${cols}">${
 labels.map((t,j)=>button(id+j,t,j===i)).join('')}</div>`

function range(s,c){
 const highest=peaks(s.ends)
 const columns=windowColumns.map(({branch,names:members},i)=>{
   const candidate=!s.ends||'辰戌丑未'.includes(branch)
   const peak=highest.includes(branch)
   const dots=members.map(n=>'<i class="'+(n.endsWith('阴')?'phYin':'phYang')+'"></i>').join('')
   const label=branch+'时，'+members.length+'行，'+members.join('、')+(peak?'，最多':candidate?'':'，不参与此次比较')
   return button('Col'+i,`<b>${branch}</b><span>${dots}</span>${members.length}`,s.branch===branch,
    ' aria-label="'+label+'"'+(peak?' class="phPeak"':candidate?'':' class="phOutside"'))
 }).join('')
 const question=c.names.map(name=>{
   const i=names.indexOf(name)
   return button('Clue'+i,clues[name][0],i===s.clue)
 }).join('')
 return `<div class="phFacts">
    <span id="phTotal">${scope.cells} 格 · ${scope.size} 支</span>
    <span id="phGroups">三阳 ${scope.yang} 支 · 三阴 ${scope.yin} 支 · 共用${scope.both}</span>
   </div>
   <div class="phCaption">每行三格。按地支数，两组共用的只计一次，${scope.yang} ＋ ${scope.yin} − ${scope.both.length} ＝ ${scope.size}。</div>
   <div class="phPairs">太阴与少阴、少阴与厥阴、太阴与厥阴依次交于 <span id="phPairs">${scope.pairs.join(' · ')}</span></div>
   <div class="phBand">
    <div class="phTools">${choices('Range','哪些列参与比较',['全日','只比辰戌丑未'],+s.ends)}
     <small><i class="phYin"></i>三阴　<i class="phYang"></i>三阳</small></div>
    <div class="phColumns" role="group" aria-label="试选时辰，列底数字是行数">${columns}</div>
    <div class="phSummary">${s.ends?'四支':'全日'}中行数最多 <span id="phPeak">${highest.join('、')}</span>
      <span>三阴共同一支 <span id="phCommon">${scope.common}</span></span></div>
   </div>
   <div class="phTask"><b>${s.branch}时同列</b> <span id="phMembers">${c.names.join('、')}</span>
    <small>选题核对材料</small></div>
   <div class="phQuestions" role="group" aria-label="${s.branch}时同列问题">${question}</div>
   ${s.clue==null?'':`<div class="phNote"><span id="phReveal">${s.name}</span> ${clues[s.name][1]}</div>`}`
}

const tracks=['欲解材料','相对推演','另段特例']
function tracksChart(s,slot,opposite,showCase){
 const rows=[slot,opposite,showCase?'申':null]
 const labels=rows.map((r,i)=>r?'<span class="phInk'+i+'">'+tracks[i]+'</span>':'').join('')
 const cells=windowColumns.map(({branch})=>{
   const marks=rows.map((r,i)=>r?'<i'+(r.includes(branch)?' class="phInk'+i+'"':'')+'></i>':'').join('')
   return `<div${branch===s.branch?' class="phCurrent"':''}><b>${branch}</b>${marks}</div>`
 }).join('')
 return labels?`<div class="phChart" aria-hidden="true"><div>${labels}</div>${cells}</div>`:
   '<div class="phNote">'+(s.relative?'本行没有可标出的相对时段。':'材料已收起。点下方开关，逐份核对。')+'</div>'
}

function track(id,i,open,content){
 return `<div class="phTrack phInk${i}">${button(id,tracks[i],open)}
   ${open?content:'<small>已收起</small>'}</div>`
}

function hypothesis(s){
 const {slot,opposite,available,showCase}=phaseTracks(s)
 const reasoning=!opposite?'此行缺少相对时段的材料，不能照着别行补。':
   '作者将三支各移半圈，另谈'+(s.name==='太阳'?'欲作或欲剧':'欲剧')+'。'
 const mark=s.answer==null?'尚未作答':s.answer?'答对了':'再想一想'
 const reason=s.answer==null?'只核对材料里写明的条件。':s.answer?
   '知道时辰，还得核对语境和热势。':'时辰只能帮助定位，哪份材料还提到了热势？'
 return tracksChart(s,slot,opposite,showCase)+
   track('Direct',0,s.direct,`<span id="phSlot">${slot}</span>
    <small>直接所列，欲解指有缓解的可能。</small>`)+
   track('Relative',1,s.relative,`<span id="phOpposite">${opposite||'未列推演'}</span>
    <small>${reasoning}</small>`)+
   (available?track('Case',2,showCase,`<span id="phAnchor">申时参照</span>
    <span id="phCondition">腑实语境 · 发热有时且热势高</span>
    <small class="phAside">日晡潮热一例，也有按日落前后读的说法，随时令和地域而异。${
     s.branch==='申'?'申只作参照。':s.branch+'时并非固定发作点。'}</small>`):'')+
   (showCase?`<div class="phQuiz">
     <b>只凭申时就够吗？</b>${choices('Answer','只凭申时就够吗？',['足够','还缺条件'],s.answer)}
     <span id="phMark">${mark}</span><small id="phReason">${reason}</small>
   </div>`:'')
}

function period(slot,titles,first=0){
 // Fixed start of each scale. A span may cross its end and resume on the left.
 const cells=Array.from({length:12},(_,k)=>{
   const i=(k+first)%12
   return `<i${slot.includes(windowColumns[i].branch)?' class="phLit"':''}>${titles[i]}</i>`
 })
 return '<div class="phStrip" aria-hidden="true">'+cells.join('')+'</div>'
}
const phases=['晦','上弦','望','下弦']
const moonCues={太阴:0,少阳:1,太阳:2,阳明:3}
function lunarCue(name){
 // The remaining two passages describe intervals, not a single lunar phase.
 if(name==='少阴'||name==='厥阴'){
   const [start,end]=name==='少阴'?['初一','上弦']:['初三后','约七天半']
   return `<div class="phInterval" aria-hidden="true">${start}<i></i>${end}</div>`
 }
 return '<div class="phMoons" aria-hidden="true">'+phases.map((p,i)=>
   `<span${moonCues[name]===i?' class="phLit"':''}><i></i>${p}</span>`).join('')+'</div>'
}

function scales(s,context,masked){
 const {daily,lunar,annual,place}=scaleReadings(s,context,masked)
 const slot=sixSlots[s.name]
 const rows=[
   ['Day','日内时辰',daily,'Daily','时辰换算'+(s.name==='太阳'?' · 日中':'')],
   ['Moon','月内月相',lunar,'Lunar','作者类比 · 不推算实测月相'],
   ['Year','年内月序',annual,'Annual','按传统月序引申'+(s.name==='太阳'?' · 夏季':'')]
 ].map(([key,label,value,id,note],i)=>{
   const art=!value?'':i===0?period(slot,windowColumns.map(c=>c.branch),1):i===1?lunarCue(s.name):
     period(slot,windowColumns.map(c=>context.months[context.find(c.branch).index]),3)
   return `<div class="phScale phInk${i}">${button(key,label,!!value)}
    ${value?`<div><span id="ph${id}">${value}</span><small>${note}</small>${art}</div>`:'<small>已收起</small>'}</div>`
 }).join('')
 const example=s.branch==='子'?'子':'寅'
 return `<div class="phBase">直接所列 <b>${slot}</b> <small>逐层开关，各读各的尺度</small></div>
   ${rows}
   ${!s.day?'':`<div class="phBand phLocation">
    <div class="phTools"><b>固定${s.branch}时</b>${choices('Map','只选一份位置资料',['时辰配经','时照部位'],s.map)}</div>
    <div>${place?'<span id="phPlace">'+place+'</span>':'配经已遮住'} <small>${s.map?
     '另据时照材料查一个部位，不作三维循行。':masked?'回时相对读显示配经后再查。':'按时辰查配经表。切换资料，核对位置的含义。'}</small></div>
    ${masked?'':`<div class="phTools">${button('Measure','另读月候单列')}<small>${
      example===s.branch?'沿用':'另举'}${example}时例，另课的月候可自由选。</small></div>`}
   </div>`}`
}

export function phasesHtml(s,context,masked,back,preview){
 const c=context.find(s.branch),day=readsHours(s)
 const body=s.mode===0?range(s,c):s.mode===1?hypothesis(s):scales(s,context,masked)
 return `<style>${phaseStyle}</style>
   <div class="olHead phHead"><h2 id="olTitle"><span>六经时相辨析</span></h2>
    <span class="olWhen"><span id="phName">${s.name}</span>${day?
     `　<span id="phBranch">${s.branch}</span>时 · <span id="phGua">${c.gua}</span>卦`:''}</span>
    ${button('Back',back)}
   </div>
   ${choices('Name','选择六经',names,names.indexOf(s.name))}
   ${choices('Mode','选择读法',modes,s.mode)}
   <div class="phBody">${body}</div>
   <div class="olRow phLinks">${button('Outline','六经提纲')}${button('Evidence','同症异机对读')}${button('Gates','三阴三阳开合枢')}${button('Keys','病机关键条件')}</div>
   ${day?'<button class="phOpen cxEntry" type="button" id="phContext">跨图盲练 · 按'+s.branch+'时出题 →</button>'+preview:''}
   <p id="olNotice">仅供文献辨读。推演和类比不预测个人病情，也不提示用药。${day?'试读不改钟表。带到时序或日图时，同支保留分钟，换支取当日时辰中心并结束旧对照。':''}</p>`
}

// Keep announcements on the same material as the visible selection. In
// particular a hidden clock, channel or quiz must not survive in the status.
export function phaseFeedback($,s,id){
 const text=key=>$('ph'+key)?.textContent||''
 const lead=s.name+(readsHours(s)?'，'+s.branch+'时，'+text('Gua')+'卦':'')
 let note
 if(s.mode===0)note=s.clue==null?'同列'+text('Members')+'。'+(s.ends?'四支':'全日')+'中行数最多的是'+text('Peak'):
   text('Reveal')+'。'+clues[s.name][1]
 else if(s.mode===1)note=id?.startsWith('phAnswer')?text('Mark')+'。'+text('Reason'):
   [s.direct&&'欲解材料'+text('Slot'),s.relative&&'相对推演'+text('Opposite'),text('Condition')].filter(Boolean).join('。')
 else note=['Daily','Lunar','Annual','Place'].map(text).filter(Boolean).join('。')
 $('sixAnnounce').textContent=lead+'。'+(note||'已全部收起')
 if(id)($(id)||$('phMode'+s.mode)).focus({preventScroll:true})
}
