// Prompt: prompts/six-bearing.prompt.md

import {controls,recheckHtml,recheckFeedback} from './timeAtlasSixRecheckView.js'
import {modes,exercises,bearingWords,bearingHours,bearingQuiz,ends,rules,points,allocation,branches} from './timeAtlasSixBearing.js'
import {bearingStyle} from './timeAtlasSixBearingStyle.js'

const {value,button,choices}=controls('ty')
const numerals='一二三四五'
function kun(context){
 const lines=context.hex('坤','坤')
 const strokes=[...lines].reverse().map((line,i)=>{
   const y=5+i*15
   return `<path d="M1 ${y}${line==='1'?'H99':'H43M57 '+y+'H99'}"/>`
 })
 return `<div class="tyFigure">
   <b>${value('Figure','坤')}</b><small>六爻皆断</small>
   <svg viewBox="0 0 100 85" role="img" aria-label="坤卦，自下而上六道断爻">${strokes.join('')}</svg>
  </div>`
}

function wordBoard(s,context){
 const {rows,groups}=bearingWords(s)
 const lane=(id,label,indices)=>`<div>
   <strong>${value(id,label+' '+indices.length+' 项')}</strong>
   <small id="ty${id}Ask">${id==='Carry'?'能否容纳，能否留住？':'纳入之后，能否转化生养？'}</small>
   ${value(id+'Words',indices.map(i=>numerals[i]+'\u00a0'+rows[i].text).join('　')||'暂无原项')}
  </div>`
 const tree=groups?`<div class="tyTree">
    <svg viewBox="0 0 56 100" preserveAspectRatio="none" aria-hidden="true">
     <path d="M0 50H12L40 16H56M12 50L40 84H56"/>
    </svg>
    ${lane('Carry','承载 · 藏纳',groups.carry)}
    ${lane('Grow','资生 · 运化',groups.grow)}
   </div>`:'<p class="tyBlank">取象已收起。卦画和词句还在，怎样分组要另找依据。</p>'
 const help=['','','只讲能否吃下，意愿未明。','“自”指自行发生，“加重”才说程度。','“时作”指间歇出现。']
 const items=rows.map((item,i)=>{
   const n=numerals[i],swap=s.swaps[i]?'还原':'换词',act=item?'撤下':'补回'
   const hint=item?.hint?'编写对照 · '+item.hint:item&&help[i]
   return `<div class="tyWord">
     <b>${n}</b>
     <div>${item?value('Word'+i,item.text):''}
       ${hint?`<small id="tyHint${i}">${hint}</small>`:''}
     </div>
     ${item?.canSwap?`<button type="button" id="tySwap${i}" aria-label="${swap}，第${n}项">${swap}</button>`:''}
     <button type="button" id="tyItem${i}" aria-label="${act}第${n}项">${act}</button>
    </div>`
 })
 return `<div class="wmCard tyBoard">
   ${kun(context)}${tree}
   <div class="tyTools">${button('Image','讲者取象',s.image)}${button('Lab','送卦去推演')}${button('Reset','还原五项')}</div>
  </div>
  <div class="tyWords">
   <div class="wmBar"><b>提纲改写</b><small>换词不计入原项，分组来自讲者取象。</small></div>
   ${items.join('')}
  </div>`
}

const seasons=[...'春夏秋冬']
function months(s,context){
 const {point,range,total}=allocation(s)
 const labels=ends.map((b,i)=>b+' · '+seasons[i]+'末'+context.months[context.find(b).index]+'月')
 const bars=s.rule===2?
   `<div class="tyFifth" aria-hidden="true">${range.split(' · ').map(t=>`<span>${t}</span>`).join('')}</div>`:
   `<div class="tyStrips" aria-hidden="true">
     <small>末月</small><small>较早</small><small>末十八日</small>
     ${ends.map((b,i)=>{
       const pin=day=>s.month===i&&s.day===day?'<i></i>':''
       return `<b>${seasons[i]} · ${b}</b><div class="${s.rule===0?'tyLit':''}">${pin(0)}</div><div class="tyLit">${pin(1)}</div>`
     }).join('')}
    </div>`
 const note=s.rule===2?'长夏在夏秋之间单列一格。试点仍待核对，图中没有日期刻度。':
   '亮带为所取范围，圆点是假设试点。末日算倒数第一日，示意宽度不计时长。'
 return `${choices('Rule','选择分配方式',rules,s.rule)}
  <div class="wmCard">
   <div class="wmBar"><b>${value('Range',range)}</b>${total?value('Total',total):''}</div>
   ${bars}
   <small id="tyScaleNote">${note}</small>
   <div class="tyPoint"><strong>${value('Period',labels[s.month])}</strong>　${value('Point',point)}</div>
   ${choices('Month','选择传统季月',ends.map((b,i)=>b+' · '+seasons[i]+'末'),s.month)}
   ${choices('Day','定位假设试点',points,s.day)}
  </div>
  <div class="wmBar tyScale"><small>脾土可以分寄四季。三种取法分开读，不能相加。</small>${button('Scale','核对脾土配时')}</div>`
}

// Only draw the dial while BOTH sets of hours have evidence. The pointer,
// its label and the text alternative come from the same visible pairing.
function dial(pair){
 const [from,to]=pair.split(' → ')
 const xy=(i,r)=>{
   const a=i*Math.PI/6
   return [80+r*Math.sin(a),80-r*Math.cos(a)].map(v=>+v.toFixed(2))
 }
 const letters=branches.map((b,i)=>{
   const [x,y]=xy(i,66)
   const side=i===11||i<2?'tyDirect':i>=5&&i<=7?'tyAcross':''
   return `<g class="${side}" transform="translate(${x} ${y})">
    ${b===from||b===to?'<circle r="12"/>':''}<text y="5">${b}</text>
   </g>`
 })
 const i=branches.indexOf(from)
 const [x,y]=xy(i,52),[u,v]=xy(i+6,52)
 return `<div class="tyWheel">
    <svg viewBox="0 0 160 160" role="img" aria-label="沿十二支移六位，${from}到${to}">
     <circle cx="80" cy="80" r="49" fill="none" stroke="#436666"/>
     <path d="M${x} ${y}L${u} ${v}" stroke="currentColor" stroke-width="2"/>
     <path d="M80 132l-5 -10h10Z" fill="currentColor" transform="rotate(${i*30} 80 80)"/>
     ${letters.join('')}
    </svg>
    <div><b>试读列移半圈</b>${value('Pair',pair)}
     <small>沿直径从甲找乙。换下方的试读支，看看箭头转向哪里。</small>
    </div>
   </div>`
}

function hours(s){
 const {values,pair,note}=bearingHours(s)
 const captions=['太阴欲解时所列的三支。','讲者将甲的各支移六位，用来讨论欲剧时。','讲者借活动谈趋外的情形，未给固定钟点。']
 const cards=values.map((text,i)=>{
   const key='甲乙丙'[i],act=s.cards[i]?'撤去':'补回'
   return `<div class="tyCard${s.ask===i?' tyActive':''}">
    <b>${key}</b>
    <div>${text?`<strong>${value('ABC'[i],text)}</strong>`:''}
     ${s.cards[i]?`<small id="tyCaption${i}">${captions[i]}${text?'':'甲缺项，只留规则。'}</small>`:'<small>已撤去</small>'}
    </div>
    <button type="button" id="tyCard${i}" aria-label="${act}${key}卡">${act}</button>
   </div>`
 })
 return `<div class="tyCards">
   ${cards.join('')}
   ${pair?dial(pair):''}
   <div class="wmBar tyAside">${button('Pulse','脉法旁证',s.pulse)}
    ${note?value('Note',note):'<small>旁证只供对读。查卡时看材料，不能单凭规则作答。</small>'}
   </div>
  </div>`
}

export function bearingHtml(s,c,back,preview,context){
 return recheckHtml(s,c,back,preview,{
   modes,exercises,style:bearingStyle,notice:'只读传统文献与编写的对照，不据此判断病情、安排起居或选择用药。',
   reading:()=>({body:[wordBoard,months,hours][s.mode](s,context),quiz:bearingQuiz(s),
     ask:s.mode===2?choices('Ask','选择要查的材料',['查甲','查乙','查丙'],s.ask):''})
 })
}

export function bearingFeedback($,s,id){
 const fields=[
   ['Figure','Carry','CarryAsk','CarryWords','Grow','GrowAsk','GrowWords','Word0','Word1','Word2','Hint2','Word3','Hint3','Word4','Hint4'],
   ['Range','Total','Period','Point','ScaleNote'],
   ['A','Caption0','B','Caption1','C','Caption2','Pair','Note']
 ]
 const labels={Figure:'参照卦',A:'甲',B:'乙',C:'丙',Pair:'试读移半圈',Note:'脉法旁证'}
 for(let i=0;i<5;i++)labels['Word'+i]='第'+numerals[i]+'项'
 recheckFeedback($,s,id,modes,fields,labels)
}
