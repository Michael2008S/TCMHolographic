// Prompt: prompts/six-transition.prompt.md

import {controls,recheckHtml,recheckFeedback} from './timeAtlasSixRecheckView.js'
import {modes,exercises,transitionQuiz,conditions,junctions,junction,records,canReverse} from './timeAtlasSixTransition.js'
import {transitionStyle} from './timeAtlasSixTransitionStyle.js'

const {value,button,choices}=controls('jt')

function pairBoard(s){
 const rows=conditions(s).map(({lead,tail},i)=>`<div class="jtPair">
    <button type="button" id="jtSource${i}" aria-expanded="${!!lead}">
     <span>${i?'下':'上'}行前提</span>
     <strong>${lead?value('Lead'+i,lead):'已收起'}</strong><i aria-hidden="true">${lead?'−':'＋'}</i>
    </button>
    <span class="jtArrow">${s.flip?'试配':'原配'}<svg viewBox="0 0 48 12" aria-hidden="true"><path d="M1 6H46M39 1l7 5-7 5"/></svg></span>
    <div><small>后项</small>${value('Tail'+i,tail)}</div>
  </div>`)
 return `<div class="wmCard">
   <div class="wmBar"><b>提纲里的两组条件</b>${button('Reset','恢复原配')}</div>
   ${rows.join('')}
   <div class="wmPair">${button('Flip','交换后项',s.flip)}${button('Other','另段对照',s.other)}</div>
   ${s.other?`<p class="jtNote">${value('Aside','另段把受寒、再次发汗和胃中冷放在吐蛔之前。')}</p>`:''}
   <small>点左边收放前提。右边写的是有条件的后果，不能当成已经发生的记录。</small>
  </div>`
}

// Read the same bottom-first sequence that the Yi destination receives.
// Draw it top-down, and describe the lines for readers who cannot see them.
function diagram({branch,gua,lines},i){
 const label=branch+' · '+gua
 const text=[...lines].map(bit=>bit==='1'?'整':'断').join('、')
 const paths=[...lines].reverse().map((bit,k)=>{
   const y=6+k*17
   return `<path d="M0 ${y}${bit==='1'?'H170':'H76 M94 '+y+'H170'}"/>`
 })
 return `<div class="jtFigure">
   <b>${value(i?'RightGua':'LeftGua',label)}</b>
   <svg viewBox="0 0 170 97" role="img" aria-label="${gua}卦，自下而上，${text}">${paths.join('')}</svg>
   <button type="button" id="jtLab${i}" aria-label="送卦去推演，${label}">送卦去推演</button>
  </div>`
}

function seasons(s,context){
 const {figures,months,season,idea,ends,extra}=junction(s,context)
 const count=c=>c.branch+' '+c.names.length
 return `${choices('End','比较相邻的季月',junctions.map(pair=>pair[0]+'到'+pair[1]),s.end)}
  <div class="wmCard jtCalendar">
   <div class="wmRow wmN2">${figures.map(diagram).join('')}</div>
   <div class="jtMonths">${value('Months',months)} ${value('Season',season)}</div>
   <small>传统月序 · 自下而上读六爻，送卦只传这幅图。</small>
  </div>
  <div class="jtAnalogy">${button('Image','取象',!!idea)}
   ${idea?value('Idea',idea):'<small>取象已收起，月序和六爻仍可核对。</small>'}
  </div>
  <div class="wmCard jtScope">
   <div class="wmBar"><b>时相对读 · 各列行数</b>${button('Range',extra?'只比季末':'再纳寅')}</div>
   <div>${value('Counts',ends.map(count).join(' · '))}${extra?'　'+value('Extra',count(extra)):''}</div>
   <small>丑列有${ends[0].names.join('、')}。${extra?'寅列有'+extra.names.join('、')+'。':'目前只比四个季末。'}</small>
  </div>`
}

function marks(values){
 const shape={
   冷:'<path d="M14 2 26 14 14 26 2 14Z" fill="#88c7ea"/>',
   温:'<circle cx="14" cy="14" r="11" fill="#f5c67e"/>',
   缺记:'<rect x="3" y="3" width="22" height="22" rx="3" fill="none" stroke="#afc8c3" stroke-width="2" stroke-dasharray="4 3"/>'
 }
 return `<div class="jtMarks" aria-hidden="true">${values.map(v=>`<svg viewBox="0 0 28 28">${shape[v]}</svg>`).join('')}</div>`
}

function entry({time,text,marks:group,count},i){
 const side=i?'B':'A'
 return `<div class="jtRecord">
   ${time?value('Time'+side,time):'<small>材料'+'甲乙'[i]+'</small>'}
   ${marks(group||[text.includes('冷')?'冷':'温'])}
   <strong>${value(side,text)}</strong>
   ${count==null?'':value('Count'+side,'温 '+count+' 次')}
  </div>`
}

const recordHints=[
 '读寒热错杂，先分清两处的感受。这里没有测温读数。',
 '本课借手足逆冷读厥，借相对温暖读热。温不等于发热。',
 '借两组例记读厥热胜复中的消长。温只指手足相对温暖，次数不表示轻重。'
]
function ledger(s){
 const [a,b]=records(s)
 const groups=s.dated&&s.sample===2
 return `${choices('Case','切换虚构例记',['例甲','例乙','例丙'],s.sample)}
  <div class="wmCard">
   <div class="wmBar"><b>虚构例记</b>${button('When',s.dated?'撤去时点':'恢复时点')}</div>
   <div class="jtLedger">
    ${entry(a,0)}<span aria-hidden="true">${s.dated?(s.sample?'→':'＝'):''}</span>${entry(b,1)}
   </div>
   ${s.dated?'':'<p class="jtNote">已撤去时点。两份材料的摆放位置不表示时间关系。</p>'}
   ${s.dated&&s.sample?`<div class="wmPair">
     ${canReverse(s)?button('Reverse','互换先后'):''}
     ${groups?button('Drop',s.drop?'补回中次':'撤去中次'):''}
     ${groups&&!s.drop?button('Level',s.level?'还原差别':'改为同次数'):''}
   </div>`:''}
   <small>${recordHints[s.sample]}</small>
  </div>`
}

export function transitionHtml(s,c,back,preview,context){
 return recheckHtml(s,c,back,preview,{
   modes,exercises,style:transitionStyle,notice:'只读传统文献和虚构例记，不推断个人病情、转归或用药。',
   reading:()=>({body:[pairBoard,seasons,ledger][s.mode](s,context),quiz:transitionQuiz(s)})
 })
}

export function transitionFeedback($,s,id){
 const fields=[['Lead0','Tail0','Lead1','Tail1','Aside'],
   ['LeftGua','RightGua','Months','Season','Idea','Counts','Extra'],
   ['TimeA','A','CountA','TimeB','B','CountB']]
 const labels={Lead0:'上行前提',Tail0:'上行后项',Lead1:'下行前提',Tail1:'下行后项',Aside:'另段',
   Idea:'取象',Counts:'行数',Extra:'另比'}
 recheckFeedback($,s,id,modes,fields,labels)
}
