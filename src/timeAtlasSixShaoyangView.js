// Prompt: prompts/six-shaoyang.prompt.md

import {controls,recheckHtml,recheckFeedback} from './timeAtlasSixRecheckView.js'
import {modes,exercises,points,tables,selectedSite,groups,groupFigure,pulseRows,shaoyangQuiz} from './timeAtlasSixShaoyang.js'
import {shaoyangStyle} from './timeAtlasSixShaoyangStyle.js'

const {value,button,choices}=controls('sy')

function dots(n){
 return `<span class="syDots" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`
}
function siteBoard(s){
 const {part,detail,table,action,sense,reading}=selectedSite(s)
 const marks=table.entries.map(([site,label,count])=>
   `<div class="syMark${site===part?' sySelected':''}" role="img" aria-label="${label}，${count}项">
     ${dots(count)}${s.table===1?label:site}
    </div>`).join('')
 return `${choices('Table','切换计数方法',tables.map(t=>t.label),s.table)}
  <div class="wmCard syMap syTable${s.table}">
   <div><h3>${value('Scope',table.label+' · '+table.unit)}</h3>
    <small>${['按部位看，选一处对读。','按联系看，一点一项。','分左右看，一点一处。'][s.table]}</small></div>
   <div class="syMarks">${marks}</div>
  </div>
  ${choices('Point','换部位，保留当前表',points,s.point)}
  <div class="wmCard sySite">
   <div class="wmBar">
    <h3>${value('Part',part)}${value('Detail',detail)}</h3>
    ${action?button('Cover',s.cover?'还原感受':'遮感受',s.cover):''}
   </div>
   ${action?`<div class="syAspects">
     <div><small>动作</small><b>${value('Action',action)}</b><p>${value('Hinge','借开合说枢')}</p></div>
     ${sense?`<div><small>感受</small><b>${value('Sense',sense)}</b><p>${value('Reading',reading)}</p></div>`:''}
    </div>`:''}
  </div>`
}

function figureCard(figure){
 if(!figure)return '<p class="syAbsent">先看两排各有几组。六组齐全并打开取象，才能比上下卦。</p>'
 const {name,seq,high,low}=figure
 const lines=[...seq].reverse().map((bit,i)=>{
   const y=7+i*14+(i>=3?7:0)
   return `<path d="M3 ${y}${bit==='1'?'H97':'H43M57 '+y+'H97'}"/>`
 }).join('')
 return `<div class="syFigure">
    <svg viewBox="0 0 100 91" role="img" aria-label="${name}卦，上${high}下${low}">${lines}</svg>
    <div>上${value('Upper',high)}</div><div>下${value('Lower',low)}</div>
    <h3>${value('Figure',name)}卦</h3>
   </div>
   <p>${value('Idea',name==='泰'?'借相交说通':'借不交说塞')}</p>
   ${name==='否'?'<small>讲者借否谈痞，只作取象。</small>':''}
   <div class="wmPair">${button('Flip','换上下卦')}${button('Lab','送卦去推演')}</div>`
}
function groupBoard(s,context){
 const {pairs,singles,count}=groups(s)
 const row=(key,label,items,n)=>`<div class="syGroup">
    <small>${label}</small>
    <div><div class="syDotRow" aria-hidden="true">${items.map(()=>dots(n)).join('')}</div>
     ${value(key,items.join(' · '))}</div>
   </div>`
 const total=pairs.length+' 双 + '+singles.length+' 单 = '+count+' 处'+(s.nose?'':'可见')
 const figure=groupFigure(s,context)
 return `<div class="syBoards">
  <div class="wmCard syGroups">
   <div class="wmBar"><b>位置与计数</b>${button('Nose',s.nose?'撤去鼻组':'补回一组')}</div>
   ${row('Pairs','上排 · 双',pairs,2)}
   ${row('Singles','下排 · 单',singles,1)}
   <strong>${value('Counted',total)}</strong>
   <small>口在单组。上下只说图中排布，不能据此把口归为下窍。</small>
  </div>
  <div class="wmCard syAnalogy">
   <div class="wmBar"><b>六组与六爻</b>${button('Symbol','讲者取象',s.symbol)}</div>
   ${figureCard(figure)}
  </div>
 </div>
 ${figure?'<p class="wmNote">讲者以一双比一断爻，一单比一连爻。换上下卦时，分组和试读时辰都不动。</p>':''}`
}

function passageBoard(s){
 const rows=pulseRows(s)
 const cards=rows.map(({prior,also,sign},i)=>{
   const name='甲乙'[i]+'段'
   const cell=(key,label,line,content)=>{
     const action=line?'撤去':'补回'
     return `<div class="syCell">
       <div class="wmBar"><small>${label}</small>
        <button type="button" id="sy${key}${i}" aria-label="${action+name+label}">${action}</button></div>
       ${line?content:'<small class="syAbsent">已撤去</small>'}
      </div>`
   }
   return `<section class="wmCard syPassage${s.ask===i?' sySelected':''}">
    <h3>${name}${i===s.ask?'<small>正在查</small>':''}</h3>
    ${cell('Lead','前情',prior,prior?'<p>'+value('Prior'+i,prior)+'</p>'+(also?'<p>'+value('Also',also)+'</p>':''):'')}
    ${cell('Pulse','脉语',sign,sign?'<b>'+value('Sign'+i,sign)+'</b>':'')}
   </section>`
 }).join('')
 const complete=rows.every(r=>r.prior&&r.sign)
 return `<div class="syBoards">${cards}</div>
  <div class="wmBar syTheory">${button('Theory','讲者合读',s.theory)}
   ${s.theory?complete?value('Common','讲者从舒展受阻解释两段。脉语仍各归原段。'):value('Need','补齐两段才可合读。'):
      '<small>分段改写。前情和脉语各在本段核对，不能拼成一个固定标准。</small>'}
  </div>`
}

export function shaoyangHtml(s,c,back,preview,context){
 return recheckHtml(s,c,back,preview,{
   modes,exercises,style:shaoyangStyle,
   notice:'只读传统文献。计数和卦图作教学示意，不用于判断个人病情。',
   reading:()=>({body:[siteBoard,groupBoard,passageBoard][s.mode](s,context),quiz:shaoyangQuiz(s),
     ask:s.mode===2?choices('Ask','选择要查的段落',['查甲','查乙'],s.ask):''})
 })
}

const fields=[
 ['Scope','Part','Detail','Action','Hinge','Sense','Reading'],
 ['Pairs','Singles','Counted','Upper','Lower','Figure','Idea'],
 ['Prior0','Sign0','Prior1','Also','Sign1','Common','Need']
]
const labels={Part:'选中',Action:'动作',Sense:'感受',Reading:'讲者取象',Pairs:'上排双组',Singles:'下排单组',
 Upper:'上卦',Lower:'下卦',Figure:'取象',Prior0:'甲段前情',Prior1:'乙段前情',Sign0:'甲段脉语',Sign1:'乙段脉语'}
export function shaoyangFeedback($,s,id){
 recheckFeedback($,s,id,modes,fields,labels)
}
