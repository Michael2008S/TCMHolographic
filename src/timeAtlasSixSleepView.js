// Prompt: prompts/six-sleep.prompt.md

import {controls,recheckHtml,recheckFeedback} from './timeAtlasSixRecheckView.js'
import {exercises,modes,sleepQuiz,sleepReading,words} from './timeAtlasSixSleep.js'
import {sleepStyle} from './timeAtlasSixSleepStyle.js'

const {value,button,choices}=controls('wm')
function fold(id,title,content,hint='',art=''){
 return `<button class="wmFold" type="button" id="wm${id}" aria-expanded="${!!content}">
   <span class="wmLabel">${title}</span>
   ${content?`<strong>${content}</strong>${hint?'<small>'+hint+'</small>':''}${art}`:'<small>已收起</small>'}
   <span class="wmSign" aria-hidden="true">${content?'−':'＋'}</span></button>`
}

function literal(s,r){
 return `<div class="wmBoard">
   <div class="wmCard wmWords">
    <div class="wmBar"><b>提纲拆读</b>${button('Only','只留提纲')}</div>
    ${r.terms.map((term,i)=>fold('Word'+i,words[i][0],
      term&&value(['Force','Width','Want'][i],term[1]),term?.[2])).join('')}
   </div>
   <div class="wmAside">
    ${r.terms[2]?`<div class="wmCard wmExplain">${fold('Idea','讲者推演',r.idea&&value('Reading',r.idea),
        '讲者由睡意推到寤寐转换。这一步要另列。')}</div>`:''}
    <div class="wmCard wmNotes">
     <div class="wmBar"><b>另写例记</b>${r.record?button('Hide','收起例记'):''}</div>
     ${choices('Note','选择一条独立记录',['例记甲','例记乙','例记丙'],s.note)}
     ${r.record?`<p>${value('Record',r.record)}</p>`:'<p>已收起，点上方任一例重开。</p>'}
     <small>三个独立的虚构片段，不能连成同一人的经过。</small>
    </div>
   </div>
  </div>`
}

function passages(s,r){
 return `<div class="wmBar wmRef"><b>提纲参照</b><span>微、细和睡意</span><small>另看下方补文，不借上行补字。</small></div>
   <div class="wmPair">${choices('Pair','切换补文',['前句','后句'],s.pair)}
    ${button('Whole',s.parts.every(Boolean)?'撤下补文':'恢复补文')}</div>
   <div class="wmPieces">${r.pieces.map((text,i)=>fold('Part'+i,'片段'+'一二三'[i],
      text&&value('ABC'[i],text))).join('')}</div>
   <p class="wmNote">按片段逐一收放，再看判断是否需要改变。</p>`
}

// Yi sequences encode the bottom line first. Draw each trigram from
// the top down, with an adjacent text label even when the analogy is off.
function half(id,name,seq){
 return `<div class="wmHalf ${name==='离'?'wmFire':'wmEarth'}">
   <span>${id==='High'?'上卦':'下卦'} · ${value(id,name)}</span>
   <svg viewBox="0 0 148 60" aria-hidden="true" focusable="false">
    ${[...seq].reverse().map((bit,i)=>
     `<path stroke="currentColor" stroke-width="10" d="M0 ${7+23*i}${bit==='1'?'H148':'H66 M82 '+(7+23*i)+'H148'}"/>`).join('')}
   </svg></div>`
}
function horizon(under){
 const y=under?52:17
 return `<svg viewBox="0 0 122 70" class="wmSun" aria-hidden="true" focusable="false">
   <defs><radialGradient id="wmLight"><stop stop-color="#f5bd62" stop-opacity=".32"/><stop offset="1" stop-color="#f5bd62" stop-opacity="0"/></radialGradient></defs>
   <circle cx="68" cy="${y}" r="42" fill="url(#wmLight)"/>
   <path d="M2 35 Q19 18 37 30 T74 30 T120 33 M3 37H119" stroke="#8fcaba" fill="none" stroke-width="1.5"/>
   <circle cx="68" cy="${y}" r="11" fill="#f3d698"/>
  </svg>`
}
function figures(s,r){
 return `<div class="wmBoard wmFigures">
   <div class="wmCard wmLines">
    <div>卦形 <strong>${value('Figure',r.name)}</strong></div>
    ${half('High',r.high,r.seq.slice(3))}${half('Low',r.low,r.seq.slice(0,3))}
    ${button('Swap','交换上下卦')}
   </div>
   <div class="wmCard wmLayers">
    ${fold('Image','寤寐取象',r.scene&&value('Scene',r.scene),'',horizon(s.figure))}
    ${r.scene?
      fold('Gate','开合枢',r.join&&value('Join',r.join),r.pivot&&value('Pivot',r.pivot)+'调节三阴的开合')+
      fold('Heart','心肾',r.organ&&value('Organ',r.organ)):
      '<p>取象已收起。可以继续交换两组三画，观察上下位置。</p>'}
   </div>
  </div>
  <div class="wmPair">${button('Lab','送到卦象推演')}${r.organ?button('Water','读心肾相交'):''}</div>`
}

export function sleepHtml(s,c,back,preview,context){
 return recheckHtml(s,c,back,preview,{
   modes,exercises,style:sleepStyle,notice:'图与文字供传统文献辨读，不能据此评价睡眠或诊断。',
   reading:()=>({
     body:[literal,passages,figures][s.mode](s,sleepReading(s,context)),
     ask:s.mode?'':choices('Ask','换一个问题',['问脉词','问例记'],s.ask),
     quiz:sleepQuiz(s)
   })
 })
}

export function sleepFeedback($,s,id){
 const fields=[['Force','Width','Want','Reading','Record'],['A','B','C'],['Figure','High','Low','Scene','Join','Pivot','Organ']]
 recheckFeedback($,s,id,modes,fields,{High:'上卦',Low:'下卦'},id==='wmHide'&&$('wmNote0'))
}
