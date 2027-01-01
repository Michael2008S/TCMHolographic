// Prompt: prompts/six-sleep.prompt.md

import {sixLessons} from './timeAtlasSixEntries.js'
import {exercises,modes,picks,sleepQuiz,sleepReading,words} from './timeAtlasSixSleep.js'
import {sleepStyle} from './timeAtlasSixSleepStyle.js'

const value=(id,label)=>`<span id="wm${id}">${label}</span>`
const button=(id,label,on)=>`<button type="button" id="wm${id}"${on==null?'':' aria-pressed="'+on+'"'}>${label}</button>`
const choices=(id,label,items,at)=>`<div class="wmRow wmN${items.length}" role="group" aria-label="${label}">
 ${items.map((item,i)=>button(id+i,item,at===i)).join('')}</div>`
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

function board(s,preview,context){
 const {question,labels,correct,why}=sleepQuiz(s)
 const mark=s.answer==null?'未作答':s.answer===correct?'答对了':'再想一想'
 return `${[literal,passages,figures][s.mode](s,sleepReading(s,context))}
  <div class="wmCard wmQuiz">
   ${s.mode?'':choices('Ask','换一个问题',['问脉词','问例记'],s.ask)}
   <div class="wmBar"><b>${value('Question',question)}</b>${value('Mark',mark)}</div>
   ${choices('Answer',question,labels,s.answer)}
   ${s.answer==null?'':'<p>'+value('Why',why)+'</p>'}
  </div>
  <div class="wmBar wmMore"><b>带着少阴这一行回查</b>${button('Blind','按本列盲练')}</div>
  <div class="wmRow wmN4">${sixLessons.map(([suffix,key,title])=>key==='wm'?'':button(suffix,title)).join('')}</div>
  ${preview}`
}

function practise(s){
 const ex=exercises[s.at],last=s.at===exercises.length-1,before=s.first==null
 const title=`<div class="wmCard wmTask">
    <div class="wmBar">${value('Count',(s.at+1)+' / '+exercises.length)}${value('Step',before?'撤前':'撤后')}</div>
    <h3 id="wmHeading" tabindex="-1">${value('Task',ex.task)}</h3>
    ${ex.items.map((text,i)=>!before&&i===ex.remove?'':
       `<p><b>${'甲乙'[i]}</b>${value(i?'Right':'Left',text)}</p>`).join('')}
   </div>`
 if(!s.shown)return `${title}
    <p class="wmNote">${before?'根据两份材料判断。':'只按留下的材料再判一次。'}“相反”要有明确反证。</p>
    ${choices('Pick','选择依据',picks,s.pick)}
    ${s.pick==null?'':before?button('Remove','撤去一份'):button('Reveal','揭晓')}`
 const pair=items=>items.map(n=>picks[n]).join(' → ')
 const score=index=>s.round.filter((row,i)=>row[index]===exercises[i].correct[index]).length+'/'+exercises.length
 return `${title}
   <div class="wmCard wmResultCard">
    <p>两次正解　${value('Result',pair(ex.correct))}</p>
    <p>你的选择　${value('Choices',pair([s.first,s.pick]))}</p>
    <p>${value('Reason',ex.why)}</p>
    ${last?value('Score','撤前 '+score(0)+' · 撤后 '+score(1)):''}
   </div>
   <div class="wmPair">${button('Locate','本题回查')}${last?button('Again','再练'):button('Next','下一题')}</div>`
}

export function sleepHtml(s,c,back,preview,context){
 const practice=s.mode===3
 return `<style>${sleepStyle}</style>
  <div class="olHead wmHead">
   <h2 id="olTitle"><span>少阴寤寐辨读</span></h2>
   ${practice?'':`<span class="olWhen">${value('Name',s.name)} · 试读${value('Branch',s.branch)}时 · ${value('Gua',c.gua)}卦</span>`}
   ${button('Back',back)}
  </div>
  <div class="wmLesson">
   ${choices('Mode','选择读法',modes,s.mode)}
   ${practice?practise(s):board(s,preview,context)}
  </div>
  <p id="olNotice">图与文字供传统文献辨读，不能据此评价睡眠或诊断。${practice?'离开练习会清掉本轮记录。':'试读不改主钟。送卦只传六画，带时辰才对时。同支保留分钟，换支取当日时辰中心并结束旧对照。'}</p>`
}

export function sleepFeedback($,s,id){
 const fields=[['Force','Width','Want','Reading','Record'],['A','B','C'],
   ['Figure','High','Low','Scene','Join','Pivot','Organ'],['Count','Step','Task','Left','Right','Result','Choices','Reason','Score']]
 const labels={High:'上卦',Low:'下卦',Left:'甲',Right:'乙',Result:'正解',Choices:'实选'}
 const notes=[modes[s.mode]]
 for(const key of [...fields[s.mode],'Question','Mark','Why']){
   const text=$('wm'+key)?.textContent
   if(text)notes.push((labels[key]||'')+text)
 }
 if(s.mode!==3)notes.push('试读'+s.branch+'时'+$('wmGua').textContent+'卦')
 else if(!s.shown&&s.pick!=null)notes.push('已选'+picks[s.pick])
 $('sixAnnounce').textContent=notes.join('，').replace(/([。？])，/g,'$1')
 if(!id)return
 const newTask=id==='wmNext'||id==='wmAgain'
 const next=newTask?$('wmHeading'):$(id)||(id==='wmHide'&&$('wmNote0'))||$('wmLocate')||$('wmPick0')||$('wmMode'+s.mode)
 next.focus({preventScroll:true})
 if(id.startsWith('wmMode')||newTask){
   $('sixPanel').scrollTop=0
   if(newTask)next.scrollIntoView({block:'nearest'})
 }
 else if(id.startsWith('wmAnswer'))$('wmWhy').scrollIntoView({block:'nearest'})
 else next.scrollIntoView({block:'nearest'})
}
