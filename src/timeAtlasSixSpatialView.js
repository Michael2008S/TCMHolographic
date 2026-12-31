// Prompt: prompts/six-spatial.prompt.md

import {modes,places,records,routes,rows,spatialReading} from './timeAtlasSixSpatial.js'
import {sixLessons} from './timeAtlasSixEntries.js'
import {spatialStyle} from './timeAtlasSixSpatialStyle.js'

const value=(id,text)=>`<span id="sp${id}">${text}</span>`
const button=(id,text,pressed)=>`<button type="button" id="sp${id}"${pressed==null?'':' aria-pressed="'+pressed+'"'}>${text}</button>`
const choice=(id,label,items,selected)=>`<div class="spChoice spN${items.length}" role="group" aria-label="${label}">${
 items.map((t,i)=>button(id+i,t,selected===i)).join('')}</div>`

function picture(s,r){
 const spots=choice('Spot','选择一处',places.map(x=>x.site),s.spot)
 if(!r.region)return `<div class="spWithdraw">
   ${s.mode?spots:''}<b>${s.map?'配经已遮住':'人体已收起'}</b>
   <p>${s.map?'回到时相对读，显示配经后可看手足路线。':'先读文字，想想哪里说到了感受。'}</p>
   ${s.map?'':button('Map','恢复人体')}</div>`
 return `<div class="spMap">
    <div class="spBar">${s.mode?spots:choice('Route','每次只看一条经',routes.map(x=>x.short),s.route)}${value('Frame',r.frame)}</div>
    <div id="spScene">
     <svg aria-hidden="true" focusable="false"><ellipse/><path/></svg>
     ${value('Region',r.region)}
     <small id="spFallback" role="status" hidden>三维暂不可用，仍可读文字</small>
    </div>
    <div class="spChoice spN3">${button('Turn',s.side?'回原面':'看侧面')}${button('Scale',s.wide?'看局部':'看全身')}${button('Map','收起人体')}</div>
   </div>`
}

function reading(s,r){
 const figure=r.region?`<div class="spCaption">
   <h3>图上看位置</h3>${r.legend?value('Legend',r.legend):''}
   <p>${s.mode?'只标眼前这一处。圈内表示大致范围。':'颈后只标区域，不定位穴位。'}</p></div>`:''
 const extra=r.idea?`<div class="spIdea">
   ${r.act?`<p>动作　${value('Act',r.act)}</p>
   <p>传统类比　${value('Hinge','借开合说枢')}</p>`:''}
   <p>${s.mode?'传统取象':'举例理由'}　${value('Idea',r.idea)}</p>
   </div>`:''
 return `<div class="spSpread">${picture(s,r)}
   <div class="spReading">
    ${figure}
    <div class="spBar"><h3>文字里写了什么</h3>${button('Mask',s.mask?'恢复描述':'只留部位',s.mask)}</div>
    <div class="spPair">
      <div><small>部位</small>${value('Site',r.site)}</div>
      ${r.word?`<div><small>感受</small>${value('Word',r.word)}</div>`:'<small>描述已遮</small>'}
    </div>
    ${s.mask?'<p>保留部位，还能读出什么？</p>':`
     <p>${s.mode?'先读描述，再看动作与传统类比。':'触察另记脉位偏浮。怕冷是本人的感受。'}</p>
     <div class="spChoice spN2">${button('More',s.more?'收起解释':'展开解释',s.more)}${button('Trace','回查本句')}</div>
     ${extra}`}
    ${r.legend?'<small>换路线不会改写这段话。</small>':''}
   </div></div>`
}

function columns(s,r){
 return `<div class="spPractice">
    <h3>课堂假例 · 这句话从哪里来？</h3>
    <div class="spRecords">${records.map(({title,id},i)=>`<div>
      <small>${title}${i===2?' · 体温计':''}</small>
      ${r.values[i]?value(id,r.values[i]):'<span class="spMissing">暂遮</span>'}
      ${button('Col'+i,(s.columns[i]?'遮住':'恢复')+title,!s.columns[i])}</div>`).join('')}</div>
    <p>遮住一栏，表示暂时看不到这项记录。不能据此说事情没有发生。</p>
    ${choice('Ask','选择要查的记录',records.map(x=>x.ask),s.ask)}
   </div>`
}

export function spatialHtml(s,c,back,preview,concealed){
 const r=spatialReading(s,concealed)
 return `<style>${spatialStyle}</style>
  <div class="olHead spHead">
    <h2 id="olTitle"><span>六经三维辨读</span></h2>
    <span class="olWhen">试读 ${value('Name',s.name)}　${value('Branch',s.branch)}时 · ${value('Gua',c.gua)}卦</span>
    ${button('Back',back)}
  </div>
  <div class="spLesson">
   ${choice('Mode','选择材料',modes,s.mode)}
   ${s.mode===2?columns(s,r):reading(s,r)}
   <div class="spQuiz">
    <div class="spBar"><b>${value('Ask',r.question)}</b>${value('Mark',r.mark)}</div>
    ${choice('Answer','判断依据',['有直接记录','材料不足'],s.answer)}
    ${r.reason?'<p id="spWhy">'+r.reason+'</p>':''}
   </div>
   <div class="spGuide">
    ${button('Guide',s.guide?'收起讲解':'展开讲解',s.guide)}
    ${s.guide?`<div>${value('Line',r.line)}${r.mapLine?'<small>图示　'+value('MapLine',r.mapLine)+'</small>':''}</div>
     ${button('Listen','本机朗读',false)}<small id="spVoice" role="status"></small>`:'<small>只读当前能看到的材料。</small>'}
   </div>
   <div class="spBar"><b>六经试读</b><small>换行不改上方材料</small></div>
   ${choice('Name','试读行',rows,rows.indexOf(s.name))}
   <div class="spChoice spLinks">${sixLessons.map(([id,key,title])=>key==='sp'?'':button(id,title)).join('')}</div>
   ${button('Blind','按试读列盲练 · '+s.branch+'时 →')}
  </div>
  ${preview}
  <p id="olNotice">只作传统文献辨读。图示帮助定位，不能用来判断病情。试读不改主钟。带到时序或日图，同支保留分钟，换支取当日时辰中心并结束旧对照。</p>`
}

export function spatialFeedback($,s,id){
 const read=k=>$('sp'+k)?.textContent
 const notes=[modes[s.mode],s.mode===1&&read('Site'),read('Word')||s.mode!==2&&'描述已遮',read('Legend'),read('Region'),read('Frame'),
   read('Act'),read('Hinge'),read('Idea'),...records.map((r,i)=>s.mode===2&&(read(r.id)||r.title+'暂遮')),
   read('Ask'),read('Mark'),read('Why'),read('Line'),'试读'+s.name+s.branch+'时'+read('Gua')+'卦']
 $('sixAnnounce').textContent=notes.filter(Boolean).join('，').replace(/([。？])，/g,'$1')
 if(!id)return
 const control=$(id)||$('spMode'+s.mode)
 control.focus({preventScroll:true})
 if(id.startsWith('spMode'))$('sixPanel').scrollTop=0
 else control.scrollIntoView({block:'nearest'})
}
