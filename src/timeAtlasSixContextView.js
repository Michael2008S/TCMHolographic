// Prompt: prompts/six-context.prompt.md

import {sixLessons} from './timeAtlasSixEntries.js'
import {windowColumns} from './timeAtlasSixWindowsData.js'
import {chapters,degrees,references,routes,seasons,senses} from './timeAtlasSixContextData.js'
import {names,modes,compareSeason,readRoute,readEssay,contextQuiz,questionSet} from './timeAtlasSixContext.js'
import {contextStyle} from './timeAtlasSixContextStyle.js'

const button=(id,label,on)=>`<button type="button" id="cx${id}"${
 on==null?'':' aria-pressed="'+on+'"'}>${label}</button>`
function choices(id,label,items,selected){
 return `<div class="cxOptions cxN${items.length}" role="group" aria-label="${label}">${
  items.map((word,i)=>button(id+i,word,i===selected)).join('')}</div>`
}
const bar=(left,right='')=>`<div class="cxBar">${left}${right}</div>`
const map=(words,parallel=false)=>`<div aria-hidden="true" class="cxMap${parallel?' cxParallel':''}">${
 words.map(w=>'<b>'+w+'</b>').join('')}</div>`

// Seasonal symbols illustrate the traditional comparison. No measured
// waveform or patient data enter the exercise.
const symbols=[
 '<path d="M14 48Q6 30 14 12M46 48Q54 30 46 12M30 53V20M22 28l8-8 8 8M30 40Q43 36 41 29Q33 29 30 40"/>',
 '<circle cx="30" cy="30" r="12"/><path d="M30 4v8m0 36v8M4 30h8m36 0h8M12 12l6 6m24 24 6 6M12 48l6-6m24-24 6-6"/>',
 '<path d="M15 40Q6 11 49 9Q49 49 15 40M9 47L40 18M24 33V23m0 10 11-1M6 53q14-4 24 0t24 0"/>',
 '<path d="M6 12h48M30 6v27m-7-7 7 7 7-7M8 51h44M17 47q0-11 13-11t13 11Z"/>'
]
function seasonal(s){
 const {word,level,ref,fit}=compareSeason(s)
 const icon=ref?`<svg viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${symbols[s.season]}</svg>`:''
 return `${bar('<b>保留脉词，换个季节</b>','<small>课堂假例 · 不随主钟变化</small>')}
  ${choices('Season','更换季节',[...seasons.map(r=>r.label),'未记季节'],s.season)}
  <div class="cxPair">
   <section class="cxCard">
    ${bar('<b>原记　<span id="cxWord">'+word+'</span></b>','<span id="cxLevel">'+level+'</span>')}
    ${choices('Pulse','原记脉词',seasons.map(r=>r.word),s.pulse)}
    ${choices('Degree','另记程度',degrees,s.degree)}
   </section>
   <section class="cxCard cxRef${ref?'':' cxGap'}">${ref?
     `<div>${icon}<div><small>${ref.label}季参照 · ${ref.image}</small>
       <div><span id="cxRef">${ref.word}</span>　<span id="cxFit">${fit}</span></div></div></div>
      <p>${ref.note}</p>`:
     '<b>先补季节</b><p>背景未记，不能核对是否应时。原来的脉词和程度仍保留。</p>'}
   </section>
  </div>
  <div class="cxAside">${button('Moon','月相类比',s.moon)}
   ${s.moon?`<div><b><span id="cxImage">借盈亏比浮沉</span></b>
     <p>一说以月明渐满比外显，以光渐隐比内藏。这里只看比方，不据此推算月相或脉象。</p></div>`:
     '<small>程度另记，不能凭季节补写。还可展开另一种比方。</small>'}
  </div>`
}

function threeRoutes(s){
 const {name,fact,steps,note,detail,sense}=readRoute(s)
 return `${bar('<b>同称阳明，来路相同吗？</b>',button('Source',s.source?'收起前情':'恢复前情',s.source))}
  ${choices('Route','三种阳明来路',routes.map(r=>r.name),s.route)}
  <div class="cxCard cxPath${fact?'':' cxGap'}">
   ${bar('<strong><span id="cxWay">'+name+'</span></strong>',fact?'<span id="cxFact">'+fact+'</span>':'<small>只留共同名称</small>')}
   ${!fact?'<p>现在缺了前情。改选一路再恢复，核对哪些材料属于这一段。</p>':
     `${map(steps,s.route===1)}
      ${sense?`<div class="cxBreakdown">
        <div><b>家 · 范围</b><p><span id="cxHouse">胃与肠合读</span></p></div>
        <div>${bar('<b>实 · 释义</b>','<span id="cxReading">'+sense[1]+'</span>')}
         ${choices('Sense','实的两种读法',senses.map(r=>r[0]),s.sense)}<p>${sense[2]}</p></div>
       </div>`:''}
      <b><span id="cxNote">${note}</span></b><p>${detail}</p>`}
  </div>`
}

function essays(s){
 const {part,labels,topic,base,idea,map:words,detail,label}=readEssay(s)
 const arrows='<svg viewBox="-27 0 238 44" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><text x="0" y="27">柴胡</text><text x="184" y="27">黄芩</text><path d="M30 38V6m-7 7 7-7 7 7m117-7v32m-7-7 7 7 7-7"/><path d="M50 22h84" stroke="#659a8b" stroke-dasharray="3 6"/><circle cx="92" cy="22" r="4" fill="#f6cc88" stroke="none"/></svg>'
 return `${bar('<b>按篇次选材料 · <span id="cxPart">'+part+'</span>篇</b>','<small>方名相同，先看各自在问什么</small>')}
  ${choices('Chapter','篇次',chapters.map(r=>r.name),s.chapter)}
  <div class="cxLens"><b>换问</b>${choices('Lens','本篇所问',labels,s.lens)}</div>
  <div class="cxPair">
   <section class="cxCard cxBase">
    <b>保留的参照</b>
    ${base==='柴胡升、黄芩降'?arrows:''}
    <strong><span id="cxBase">${base}</span></strong>
    <p>${references[base]}</p>
   </section>
   <section class="cxCard cxEssay${idea?'':' cxGap'}">
    ${bar('<b>本次所问 · <span id="cxTopic">'+topic+'</span></b>',button('Argument',s.argument?'收起解释':'恢复解释',s.argument))}
    ${idea?`${map(words,['通降','升降','象数','主次','提纲','寒温','出处'].includes(label))}
      <strong><span id="cxIdea">${idea}</span></strong><p>${detail}</p>`:
      '<p>本问的解释已收起。看看另一栏还保留了什么。</p>'}
   </section>
  </div>`
}

function quiz(s){
 const [question,answers,correct,reason]=contextQuiz(s)
 const waiting=s.answer==null,hit=s.answer===correct
 const links=[button('Words','脉象辨词')+button('Mix','多名相兼'),button('Axis','中轴'),button('Essays','六段方论')]
 return `<div class="cxQuiz">
   ${bar('<strong>'+question+'</strong>','<span id="cxMark" class="'+(hit?'cxYes':'cxPending')+'">'+(waiting?'尚未作答':hit?'答对了':'再想一想')+'</span>')}
   ${choices('Answer',question,answers,s.answer)}
   <p id="cxWhy">${waiting?'只根据这次保留的材料回答。':reason}</p>
  </div>
  <div class="cxStudies"><small>另课查读</small>${links[s.mode]}</div>`
}

function record({first,guess,hint}){
 return '首答'+names[first]+' · 末答'+names[guess]+' · '+(hint?'看过提示':'未用提示')
}
function recap(cards,round){
 const total=field=>round.filter((r,i)=>names[r[field]]===cards[i].name).length
 const count=cards.length
 return `<section class="cxReview">
   <h3>本列讲评</h3>
   <span id="cxScore">首答 ${total('first')}/${count} · 末答 ${total('guess')}/${count}</span>
   <ol>${round.map((r,i)=>`<li>${cards[i].ask}<b> ${cards[i].name}</b><br>
    <small>${record(r)}</small></li>`).join('')}</ol>
  </section>`
}
function practiceBoard(s){
 const cards=questionSet(s.column),q=cards[s.at]
 const columns=windowColumns.map(c=>c.branch)
 const last=s.at===cards.length-1
 const prompt=`${bar('<b>按时相选列 · 换列重练</b>','<small>只记本轮，不改试读与主钟</small>')}
   ${choices('Col','选择盲练列',columns,columns.indexOf(s.column))}
   <div class="cxCard cxTask">
    ${bar('<b>'+s.column+'时 · '+(s.at<cards.length/2?'提纲与另段':'换图再问')+'</b>','<span id="cxCount">'+(s.at+1)+' / '+cards.length+'</span>')}
    <h3><span id="cxTask" tabindex="-1">${q.ask}</span></h3>`
 // Do not emit the answer, the target lesson or any previous review before reveal.
 if(!s.shown)return `${prompt}
   ${choices('Guess','选一个经名',names,s.guess)}
   ${s.first==null?'<p>先选一行。揭晓前可以改答，也可以看提示。</p>':
     `<div class="cxAside">${s.hint?'<span id="cxHelp">'+q.hint+'</span>':button('Hint','看提示')}
       ${button('Show','揭晓')}</div>`}
  </div>`
 const hit=names[s.guess]===q.name
 return `${prompt}
    <div class="cxVerdict"><span class="${hit?'cxYes':'cxPending'}">${hit?'末答正确':'再核对'} · <b id="cxAnswerLabel">本题是 <span id="cxResult">${q.name}</span></b></span>
     <span id="cxRecord">${record(s)}</span></div>
    <p>${q.why}</p>
    ${bar('<small>'+q.place+'</small>',button('Trace','回查这一题'))}
   </div>
   ${button('Spatial','按本题的行与时辰看三维辨读')}
   ${button('Timing','按本题的行与时辰看时相与方义')}
   ${button('Levels','按本题的行与时辰看病与证')}
   ${sixLessons.map(([suffix,,label,fixed])=>fixed?button(suffix,'回查'+label):'').join('')}
   ${last?recap(cards,s.round):''}
   ${last?button('Again','再练本列'):button('Next','下一题')}`
}

export function contextHtml(s,c,back,preview){
 const blind=s.mode===3
 return `<style>${contextStyle}</style>
  <div class="olHead cxHead">
   <h2 id="olTitle"><span>四时脉与方论异读</span></h2>
   ${blind?'':`<span class="olWhen"><span id="cxName">${s.name}</span>　<span id="cxBranch">${s.branch}</span>时 · <span id="cxGua">${c.gua}</span>卦</span>`}
   ${button('Back',back)}
  </div>
  <div class="cxLesson">
   ${choices('Mode','选择课堂读法',modes,s.mode)}
   <div class="cxBody">${[seasonal,threeRoutes,essays,practiceBoard][s.mode](s)}</div>
   ${blind?'':`${quiz(s)}
     <div class="cxMore">
      ${bar('<b>六经试读</b>','<small>换行不改变上方材料</small>')}
      ${choices('Name','试读行',names,names.indexOf(s.name))}
      <div class="cxOptions cxLinks">
       ${button('Outline','六经提纲')}${button('Evidence','同症异机对读')}${button('Gates','三阴三阳开合枢')}
       ${button('Phases','六经时相辨析')}${button('Keys','病机关键条件')}
      </div>
     </div>`}
  </div>
  ${blind?'':preview}
  <p id="olNotice">只作传统文献辨读。不能据此诊断、选方或决定服药时间。${blind?'换列或离开盲练后清空本轮。':'试读不改钟表。带到时序或日图时，同支保留分钟，换支取当日时辰中心并结束旧对照。'}</p>`
}

export function contextFeedback($,s,id){
 const text=k=>$('cx'+k)?.textContent
 const note=s.mode===3?[s.column+'时',text('Count'),text('Task'),text('Help'),text('Result'),text('Record'),text('Score')]:
  [s.name,s.branch+'时',text('Gua')+'卦',...(s.mode===0?[text('Word'),text('Level'),text('Ref'),text('Fit')||'季节未记',text('Image')]:
   s.mode===1?[text('Way'),text('Fact')||'已收起前情',text('Note'),text('House'),text('Reading')]:
   [text('Part')+'篇',text('Base'),text('Topic'),text('Idea')||'已收起解释'])]
 if(id?.startsWith('cxAnswer'))note.push(text('Mark'),text('Why'))
 $('sixAnnounce').textContent=note.filter(Boolean).join('，')
 if(!id)return
 const next=$(id)||$('cxShow')||$('cxTrace')||$('cxTask')||$('cxMode'+s.mode)
 next.focus({preventScroll:true})
 if(id.startsWith('cxMode'))$('sixPanel').scrollTop=0
 else if(id==='cxShow'&&$('cxNext'))$('cxNext').scrollIntoView({block:'nearest'})
 else if(!$(id))next.scrollIntoView({block:'nearest'})
}

// Study controls open the dialog in place. Their native state belongs to
// the source lesson and is not copied into the exercise.
export function contextEntry(version,{tab,part,other}){
 const pulse=version===38&&tab===2||version===117&&tab===2
 const axis=version===97&&tab===0
 const essay=version===71&&tab===2
 if(!pulse&&!axis&&!essay)return ''
 const chapter=essay?chapters[part]?.name:''
 const mode=pulse?0:axis?1:2
 return `<button class="phOpen" data-six-context="${chapter||''}" data-context-mode="${mode}"${
  chapter?' data-context-part="'+part+'" data-context-other="'+Number(other===1)+'"':''} aria-haspopup="dialog">${modes[mode]}${chapter?' · '+chapter:''}</button>`
}
