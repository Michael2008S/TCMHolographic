// Prompt: prompts/six-keys.prompt.md

import {names,modes,scopes,pulses,seen,strengths,relations,samples,
 readScope,readSides,readProbe,keyQuiz} from './timeAtlasSixKeys.js'
import {keysStyle} from './timeAtlasSixKeysStyle.js'

const button=(id,label,on)=>`<button type="button" id="mk${id}"${
 on==null?'':' aria-pressed="'+on+'"'}>${label}</button>`
function choices(id,title,labels,selected){
 return `<div role="group" aria-label="${title}" class="mkChoices mkN${labels.length}">${
  labels.map((label,i)=>button(id+i,label,i===selected)).join('')}</div>`
}

function bracket(s){
 const {needs,term,focus,basis,missing,ask}=readScope(s)
 const chip=(k,word)=>`<span class="mkChip${needs.includes(k)?' mkPicked':''}${s[k]?'':' mkOff'}">${s[k]?word:word+'已撤'}</span>`
 const whole=s.scope===2
 return `<div class="mkLine"><b>这次要解释什么？</b><small>同一份改编记录 · 点复记可收起或恢复</small></div>
  ${choices('Scope','解释范围',scopes.map(x=>x.label),s.scope)}
  <div class="mkBand">
   <div class="mkLine"><span id="mkTerm">${term}</span>
    <span id="mkFocus">${focus}</span></div>
   <div aria-hidden="true" class="mkBracket${whole?' mkWide':''}${missing.length?' mkBroken':''}"></div>
   <div class="mkTimeline">
    <div class="mkVisit mkActive"><b>初记</b>${chip('heat','发热')}${chip('cold','恶寒')}<small>${s.pulse?pulses[s.pulse]:'脉位未记'}</small></div>
    <div class="mkVisit${whole?' mkActive':''}${s.middle?'':' mkGap'}">
     ${button('Middle','复记',s.middle)}
     ${s.middle?'<span id="mkAgain">热仍在</span>':'<span>已收起</span>'}</div>
    <div class="mkVisit${whole?' mkActive':''}"><b>末记</b><span>热退</span></div>
   </div>
   <div class="mkLine mkBasis"><span id="mkBasis">${basis}</span>
    <span>${!missing.length?'可以核对，解释仍待论证。':'别处的记录不能补这里的空缺。'}</span></div>
  </div>
  <p class="mkWhy">${ask} 划好范围，再去「找关键」试试，撤去哪项会改变判断？</p>`
}

function sideCard(side,i){
 const {title,caption,sign,present,expected,match,verdict,trace}=side
 return `<div class="mkSide">
   <h3>${title}</h3><small>${caption}</small>
   <div class="mkCompare">
    <span>${sign}</span><span class="${present?'mkYes':'mkWait'}">${present?'已记':'已撤'}</span>
    <span>${expected}</span><span class="${match==='相合'?'mkYes':'mkWait'}">${match}</span>
    <svg viewBox="0 0 44 46" aria-hidden="true" fill="none" stroke="#69998f" stroke-width="1.6">
     <path d="M0 6h9l13 17h22M0 40h9l13-17"/><circle cx="22" cy="23" r="3" fill="#9ccfc2"/>
    </svg>
    <strong class="${verdict==='两项相合'?'mkYes':'mkWait'}"><span id="mkSide${i}">${verdict}</span></strong>
   </div>
   ${button('Trace'+i,trace)}
  </div>`
}
function contrast(s){
 const note=!s.pulse?'缺了脉位，两栏都要留待核查。':!s.heat&&!s.cold?'两项都已撤下，单凭脉位不能完成比较。':!s.heat||!s.cold?'撤下一项，只影响用到它的那一栏。':
  s.pulse===1?'发热却见脉沉，正是值得追问的反常处。':'脉沉改为脉浮，甲乙两栏的结果就会对调。'
 return `<div class="mkLine"><b>初记</b><small>点发热或恶寒可撤下。重抄发热不会增加依据。</small></div>
  <div class="mkInputs">
   <div class="mkToggle" role="group" aria-label="初记的两项表现">
    ${button('Heat','发热',s.heat)}${button('Cold','恶寒',s.cold)}
   </div>
   <div class="mkCopy">${s.heat?
    '<span id="mkCopies">'+(s.echo?'3':'1')+' 处 · 1 条</span>'+button('Echo',s.echo?'合并重抄':'展开重抄'):
    '<small>发热已撤，点发热可恢复。</small>'}</div>
   ${choices('Pulse','变更初记脉位',pulses,s.pulse)}
  </div>
  <div class="mkPair">${readSides(s).map(sideCard).join('')}</div>
  <p class="mkWhy">${note} 乙的沉脉出自另段，少阴提纲说的是微、细。找主证要比线索，两项相合仍不能定证。</p>`
}

function relationsChart(s,probe){
 const explanation=s.strength===0?'任选一项假设，再查选段怎么说。':
  probe.explain==='选段未展开'?'保留问题，不能反推另一种解释。':'按选段给的假设读，不能从未见色脉推出这一项。'
 return `<div class="mkProbeGrid">
  <div class="mkWheel" role="group" aria-label="五胜旁查，选择与肝木相关的一方">
   <svg viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke-width="2">
    <path d="M58 80H118m-6-5 6 5-6 5" ${s.via===0?'class="mkOn"':''}/>
    <path d="M150 25V52m-5-6 5 6 5-6" ${s.via===1?'class="mkOn"':''}/>
    <path d="M176 80H221m-6-5 6 5-6 5" ${s.via===2?'class="mkOn"':''}/>
    <path d="M150 106V119m-5-6 5 6 5-6" ${s.via===3?'class="mkOn"':''}/>
   </svg>
   <b>肝木</b>${relations.map((r,i)=>button('Via'+i,r.label,i===s.via)).join('')}
  </div>
  <div class="mkProbeChoice">
   <div class="mkLine"><b>五胜旁查</b><span id="mkPath">${probe.path}</span></div>
   ${choices('Strength',probe.label+'的盛虚假设',strengths,s.strength)}
   <div class="mkSuppose"><small>${probe.label} · ${strengths[s.strength]}</small> <span id="mkExplain">${probe.explain}</span></div>
   <small>${explanation}</small>
  </div>
 </div>`
}
function reading(s){
 const {topic,center,detail}=samples[s.sample]
 const probe=readProbe(s)
 const direct=['没有写，和查看过却没见到有区别。','这份补记有直接线索，盛虚仍需另查。','本段改查生克关系。以下每一步都需要另外给条件。']
 return `<div class="mkLine"><b><span id="mkLabel">十九病机 · 选五例</span></b><small>按材料详略分读</small></div>
   ${choices('Case','选择一例',samples.map(x=>x.topic),s.sample)}
   <div class="mkBand mkExample">
    <div class="mkSyntax">
     <div><small>诸 · 一类现象</small><span id="mkTopic">${topic}</span></div>
     <span aria-hidden="true">→</span>
     <div><small>皆 · 归属提示</small><span id="mkCenter">${center}</span></div>
    </div>
    <p>${detail}</p>
    <small>归属只给出追问的方向。还须查有无、辨盛虚，不能直接断为某脏有病。</small>
   </div>
   ${!probe?'':`<div class="mkProbe">
     <div class="mkLine"><b>另补色脉 · 面青与脉弦</b><span id="mkObserved">${probe.observed}</span></div>
     ${choices('Seen','色脉有无',seen,s.seen)}
     <p class="mkWhy">${direct[s.seen]}</p>
     ${probe.path?relationsChart(s,probe):''}
   </div>`}`
}

function quiz(s){
 const [question,answers,correct,reason]=keyQuiz(s)
 const waiting=s.answer==null,hit=s.answer===correct
 const help=['记录能覆盖多少，和哪一项最重要，要分开问。',
  '只核对列出的线索。病名不能代替辨机或用来套方。',
  '只根据题目给的条件作答。'][s.mode]
 return `<div class="mkQuiz">
  <div class="mkLine"><strong>${question}</strong>
   <span id="mkMark" class="${hit?'mkYes':'mkWait'}">${waiting?'尚未作答':hit?'答对了':'再想一想'}</span></div>
  ${choices('Answer',question,answers,s.answer)}
  <small id="mkReasonText">${waiting?help:reason}</small>
 </div>`
}

export function keysHtml(s,c,back,preview){
 return `<style>${keysStyle}</style>
  <div class="olHead mkHead">
   <h2 id="olTitle"><span>病机关键条件</span></h2>
   <span class="olWhen"><span id="mkName">${s.name}</span>　<span id="mkBranch">${s.branch}</span>时 · <span id="mkGua">${c.gua}</span>卦</span>
   ${button('Back',back)}
  </div>
  <div class="mkLesson">
   ${choices('Mode','选择读法',modes,s.mode)}
   <div class="mkReading">${[bracket,contrast,reading][s.mode](s)}</div>
   ${quiz(s)}
   <div class="mkStudies">
    ${!s.mode?button('Reason','病证症机'):s.mode===1?button('Logic','三段记录'):
      s.sample?'':button('Trace2','查少阳目眩')+button('Five','多方联动')}
    ${button('Priority','换所问')}
   </div>
   <div class="mkLine mkSeparate"><b>六经试读</b><small>经名和时辰不参与上方判断</small></div>
   ${choices('Name','六经试读',names,names.indexOf(s.name))}
   <div class="mkLessons">
    ${button('Outline','六经提纲')}${button('Evidence','同症异机对读')}
    ${button('Gates','三阴三阳开合枢')}${button('Phases','六经时相辨析')}
   </div>
   <button class="phOpen cxEntry" type="button" id="mkContext">四时脉与方论异读 · 三路阳明与跨图盲练 →</button>
  </div>
  ${preview}
  <p id="olNotice">仅供文献辨读，不据此诊疗或开方。试读不改钟表。带到时序或日图时，同支保留分钟，换支取当日时辰中心并结束旧对照。</p>`
}

export function keysFeedback($,s,id){
 const text=k=>$('mk'+k)?.textContent||''
 const note=s.mode===0?[text('Term'),text('Focus'),text('Basis')]:
  s.mode===1?[text('Copies'),'甲'+text('Side0'),'乙'+text('Side1')]:
  [text('Topic'),text('Center'),text('Observed'),text('Path'),text('Explain')]
 if(id?.startsWith('mkAnswer'))note.push(text('Mark'),text('ReasonText'))
 $('sixAnnounce').textContent=[s.name,s.branch+'时',text('Gua')+'卦',...note].filter(Boolean).join('，')
 if(id)$(id)?.focus({preventScroll:true})
}
