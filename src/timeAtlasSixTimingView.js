// Prompt: prompts/six-timing.prompt.md

import {sixLessons} from './timeAtlasSixEntries.js'
import {windowColumns} from './timeAtlasSixWindowsData.js'
import {names} from './timeAtlasSixPhases.js'
import {sources,categories,tasks,timingReading,timingQuiz} from './timeAtlasSixTiming.js'
import {timingStyle} from './timeAtlasSixTimingStyle.js'

const value=(id,text)=>`<span id="tf${id}">${text}</span>`
const button=(id,label,pressed)=>`<button type="button" id="tf${id}"${pressed==null?'':' aria-pressed="'+pressed+'"'}>${label}</button>`
const choices=(id,title,items,selected)=>`<div class="tfChoices tfN${items.length}" role="group" aria-label="${title}">${
 items.map((item,i)=>button(id+i,item,i===selected)).join('')}</div>`
const modes=['分层对读','换例辨读']
const branches=windowColumns.map(c=>c.branch)
const zero=branches.indexOf('子')
const angle=b=>(branches.indexOf(b)-zero)*30
const point=(radius,angle)=>{
 const a=angle*Math.PI/180
 return [Math.round(radius*Math.sin(a)*10)/10,Math.round(-radius*Math.cos(a)*10)/10]
}

// Draw a single continuous arc through the middle branch even across midnight.
// All equivalent readings appear as text outside the decorative SVG.
function arc(slot,r,inner){
 if(!slot)return ''
 const mid=angle(slot[1])
 return `<g class="${inner?'tfInner':'tfOuter'}">
  <path fill="none" d="M${point(r,mid-44)} A${r},${r} 0 0 1 ${point(r,mid+44)}"/>
  ${[...slot].map(b=>{
    const [x,y]=point(r,angle(b))
    return `<circle cx="${x}" cy="${y}" r="3.1"/>`
  }).join('')}</g>`
}
function dial(s,{slot,opposite:relative}){
 const marks=branches.map(b=>{
   const [x,y]=point(86,angle(b))
   const selected=slot&&b===s.branch
   const ink=selected?'#092629':slot?.includes(b)?'var(--gold)':relative?.includes(b)?'var(--sea)':'var(--ink)'
   return `${selected?`<circle cx="${x}" cy="${y}" r="13" fill="var(--sea)"/>`:''}<text x="${x}" y="${y+5}" fill="${ink}">${b}</text>`
 }).join('')
 return `<figure class="tfDial" aria-hidden="true">
   <svg viewBox="-114 -114 228 228" text-anchor="middle" focusable="false">
    <g fill="none" stroke="#446664"><circle r="104"/><circle r="68"/></g>
    ${arc(slot,104,false)}${arc(relative,68,true)}${marks}
    <text class="tfCenter" y="${slot?0:8}">${s.name}</text>
    ${slot?`<text class="tfTrial" y="25">试读 · ${s.branch}时</text>`:''}
   </svg>
   <figcaption>${slot?'<span>外圈 · 所列</span>':''}${relative?'<span>内圈 · 推演</span>':''}${!slot&&!relative?'暂无标记':''}</figcaption>
  </figure>`
}
function material(i,content,note){
 const open=!!content
 return `<button type="button" id="tfSource${i}" aria-expanded="${open}">
   <span>${sources[i]}</span>
   ${open?`<span><b>${content}</b><small>${note}</small></span>`:'<small>已收起</small>'}
   <span aria-hidden="true">${open?'−':'＋'}</span>
  </button>`
}
function board(s,preview){
 const r=timingReading(s)
 const {slot,other,example,later,quote}=r
 const quiz=timingQuiz(s)
 const answered=s.answer!=null,correct=s.answer===quiz.correct
 const mark=!answered?'未作答':correct?'答对了':'再想一想'
 const links=[r.canTrace&&button('Trace','核对推演'),example&&button('Essay','细读方论'),quote&&button('QuoteLink','核引号')].filter(Boolean)
 return `${choices('Name','六经试读行',names,names.indexOf(s.name))}
  <div class="tfBoard">
    ${dial(s,r)}
    <div class="tfMaterials">
     ${material(0,slot&&value('Slot',slot),'记可能缓解的范围。')}
     ${material(1,other&&value('Other',other),!r.opposite?'本行缺项，不能按图补写。':
       s.name==='太阳'?'另取相对的三支谈欲作或欲剧。':'另取相对的三支谈欲剧。')}
     ${material(2,example&&value('Example',example.formula)+'　·　'+value('Image',example.image),example?.note)}
     ${material(3,later&&value('Later',later),'这段讨论出现在少阳方义之后。')}
     ${material(4,quote&&value('Quote',quote),'另读一篇，分清六段转引和后加的解释。')}
    </div>
  </div>
  <div class="tfTools">${button('Only','只留所列')}${button('All','恢复全部')}<small>按各行可单独收起或恢复。</small></div>
  <div class="tfQuiz">
   ${choices('Ask','选择问题',['问推演','问方义','问用时'],s.ask)}
   <div class="tfLine"><strong>${value('Ask',quiz.question)}</strong>${value('Mark',mark)}</div>
   ${choices('Answer',quiz.question,quiz.answers,s.answer)}
   ${answered?`<p>${value('Why',quiz.why)}</p>`:''}
  </div>
  ${slot?`${links.length?`<div class="tfJump">${links.join('')}</div>`:''}
    <h3>带着当前行和试读时辰看其他课</h3>
    <div class="tfChoices tfN4">${sixLessons.map(([suffix,key,label])=>key==='tf'?'':button(suffix,label)).join('')}
     ${button('Blind','按本列盲练')}
    </div>${preview}`:'<p class="tfHint">恢复「欲解所列」后，可试读本行三支、回查或转到其他课。</p>'}`
}
function practice(s){
 const task=tasks[s.at],last=s.at===tasks.length-1
 const prompt=`<div class="tfTask"><span>换例辨读　${value('Count',(s.at+1)+' / '+tasks.length)}</span>
    <h3>${value('Task',task.text)}</h3></div>`
 if(!s.shown)return `${prompt}${choices('Guess','选择这句话的归属',categories,s.guess)}
   ${s.guess==null?'':button('Reveal','揭晓')}`
 const score=key=>s.round.filter((answer,i)=>answer[key]===tasks[i].correct).length+'/'+tasks.length
 return `${prompt}
   <div class="tfVerdict">
    <strong>${s.guess===task.correct?'末答正确':'再辨一层'} · ${value('Result',categories[task.correct])}</strong>
    <p>${value('Reason',task.why)}</p>
    ${value('Record','首答'+categories[s.first]+' · 末答'+categories[s.guess])}
    ${last?value('Score','首答 '+score('first')+' · 末答 '+score('guess')):''}
   </div>
   <div class="tfChoices tfN2">${button('Locate','本题回查')}${last?button('Again','再练'):button('Next','下一题')}</div>`
}
export function timingHtml(s,c,back,preview){
 return `<style>${timingStyle}</style>
  <div class="olHead tfHead">
   <h2 id="olTitle"><span>六经时相与方义</span></h2>
   ${s.mode?'':`<span class="olWhen">${value('Name',s.name)}${s.visible[0]?`　${value('Branch',s.branch)}时 · ${value('Gua',c.gua)}卦`:''}</span>`}
   ${button('Back',back)}
  </div>
  <div class="tfLesson">
   ${choices('Mode','选择读法',modes,s.mode)}
   ${s.mode?practice(s):board(s,preview)}
  </div>
  <p id="olNotice">仅作传统文献辨读，不能据此诊断、选方或安排服药时间。${s.mode?'':'试读不改主钟。带到时序或日图时，同支保留分钟，换支取当日时辰中心并结束旧对照。'}</p>`
}

export function timingFeedback($,s,id){
 const read=k=>$('tf'+k)?.textContent
 const now=s.mode?['Count','Task','Result','Reason','Record','Score']:['Name','Branch','Gua','Slot','Other','Example','Image','Later','Quote','Ask','Mark','Why']
 const notes=[modes[s.mode],...now.map(read)]
 if(s.mode&&!s.shown&&s.guess!=null)notes.push('已选'+categories[s.guess]+'，可改答或揭晓')
 $('sixAnnounce').textContent=notes.filter(Boolean).join('，').replace(/([。？])，/g,'$1')
 if(!id)return
 const next=$(id)||$('tfLocate')||$('tfGuess0')||$('tfMode'+s.mode)
 next.focus({preventScroll:true})
 if(id.startsWith('tfMode')||id==='tfNext'||id==='tfAgain')$('sixPanel').scrollTop=0
 else if(id.startsWith('tfAnswer'))$('tfWhy').scrollIntoView({block:'nearest'})
 else next.scrollIntoView({block:'nearest'})
}
