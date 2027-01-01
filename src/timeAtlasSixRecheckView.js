// Prompt: prompts/six-sleep.prompt.md

import {sixLessons} from './timeAtlasSixEntries.js'
import {picks} from './timeAtlasSixRecheck.js'
import {recheckStyle} from './timeAtlasSixRecheckStyle.js'

export function controls(key){
 const value=(id,label)=>`<span id="${key}${id}">${label}</span>`
 const button=(id,label,on)=>`<button type="button" id="${key}${id}"${on==null?'':' aria-pressed="'+on+'"'}>${label}</button>`
 const choices=(id,label,items,at)=>`<div class="wmRow wmN${items.length}" role="group" aria-label="${label}">
  ${items.map((item,i)=>button(id+i,item,at===i)).join('')}</div>`
 return {value,button,choices}
}

function practise(s,exercises,{button,value,choices}){
 const ex=exercises[s.at],last=s.at===exercises.length-1,before=s.first==null
 const title=`<div class="wmCard wmTask">
    <div class="wmBar">${value('Count',(s.at+1)+' / '+exercises.length)}${value('Step',before?'撤前':'撤后')}</div>
    <h3 id="${s.kind}Heading" tabindex="-1">${value('Task',ex.task)}</h3>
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

// One frame for the two-pass lessons. In practice the reading is not
// constructed at all. Only visible values can reach the live region.
export function recheckHtml(s,c,back,preview,{modes,exercises,style,notice,reading,lab=true}){
 const ui=controls(s.kind),{button,choices,value}=ui
 const title=sixLessons.find(([,key])=>key===s.kind)[2]
 const practice=s.mode===3
 const board=()=>{
   const {body,ask='',quiz:{question,labels,correct,why}}=reading()
   const mark=s.answer==null?'未作答':s.answer===correct?'答对了':'再想一想'
   return `${body}
    <div class="wmCard wmQuiz">
     ${ask}
     <div class="wmBar"><b>${value('Question',question)}</b>${value('Mark',mark)}</div>
     ${choices('Answer',question,labels,s.answer)}
     ${s.answer==null?'':'<p>'+value('Why',why)+'</p>'}
    </div>
    <div class="wmBar wmMore"><b>带着${s.name}这一行回查</b>${button('Blind','按本列盲练')}</div>
    <div class="wmRow wmN3 wmLinks">${sixLessons.map(([suffix,key,label])=>key===s.kind?'':button(suffix,label)).join('')}</div>
    ${preview}`
 }
 return `<style>${recheckStyle}${style}</style>
  <div class="olHead wmHead">
   <h2 id="olTitle"><span>${title}</span></h2>
   ${practice?'':`<span class="olWhen">${value('Name',s.name)} · 试读${value('Branch',s.branch)}时 · ${value('Gua',c.gua)}卦</span>`}
   ${button('Back',back)}
  </div>
  <div class="wmLesson">
   ${choices('Mode','选择读法',modes,s.mode)}
   ${practice?practise(s,exercises,ui):board()}
  </div>
  <p id="olNotice">${notice}${practice?'离开练习会清掉本轮记录。':'试读不改主钟。'+(lab?'送卦只传六画，':'')+'带时辰才对时。同支保留分钟，换支取当日时辰中心并结束旧对照。'}</p>`
}

const practiceFields=['Count','Step','Task','Left','Right','Result','Choices','Reason','Score']
const practiceLabels={Left:'甲',Right:'乙',Result:'正解',Choices:'实选'}
export function recheckFeedback($,s,id,modes,fields,labels,fallback){
 const get=key=>$(s.kind+key)
 const notes=[modes[s.mode]]
 const visible=s.mode===3?practiceFields:[...fields[s.mode],'Question','Mark','Why']
 for(const key of visible){
   const text=get(key)?.textContent
   if(text)notes.push((labels[key]||practiceLabels[key]||'')+text)
 }
 if(s.mode!==3)notes.push('试读'+s.branch+'时'+get('Gua').textContent+'卦')
 else if(!s.shown&&s.pick!=null)notes.push('已选'+picks[s.pick])
 $('sixAnnounce').textContent=notes.join('，').replace(/([。？])，/g,'$1')
 if(!id)return
 const newTask=id===s.kind+'Next'||id===s.kind+'Again'
 const next=newTask?get('Heading'):$(id)||fallback||get('Locate')||get('Pick0')||get('Mode'+s.mode)
 next.focus({preventScroll:true})
 if(id.startsWith(s.kind+'Mode')||newTask){
   $('sixPanel').scrollTop=0
   if(newTask)next.scrollIntoView({block:'nearest'})
 }
 else if(id.startsWith(s.kind+'Answer'))get('Why').scrollIntoView({block:'nearest'})
 else next.scrollIntoView({block:'nearest'})
}
