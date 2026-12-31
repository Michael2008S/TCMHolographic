// Prompt: prompts/six-gates.prompt.md

import {names,roles,modes,arcs,gateRelation} from './timeAtlasSixGates.js'
import {gatesStyle} from './timeAtlasSixGatesStyle.js'

// Keep the live region itself stable across edits. Never read the unmasked
// diagram while the learner is deciding whether one word is enough.
export function gateFeedback($,s,id){
 const status=$('sixAnnounce')
 if(id==='gtAnswer0'&&s.mode===1){
   status.textContent='答对了。'+$('gtPair').textContent+'。'+$('gtDetail').textContent+$('gtQuestion').textContent
 }else if(/^gt(Answer|Guess|Check)/.test(id)){
   status.textContent=$('gtMark').textContent+'。'+$('gtReason').textContent
 }else if(s.masked)status.textContent=$('gtQuestion').textContent
 else if(id==='gtExample'&&s.example)status.textContent=$('gtExampleText').textContent
 else status.textContent='主读'+s.name+'。'+$('gtPair').textContent+'。'+$('gtDetail').textContent
 if(id==='gtRetry')$('gtAnswer0').focus()
 else if(id)($(id)||$('gtMode'+s.mode)).focus({preventScroll:true})
}

// Read the destination's actual title and wall clock after navigation.
// A trial branch in a lesson may differ from that clock.
export function gateArrival($){
 const panel=$('sixPanel')
 if(panel.open){
   const grid=!$('sixBoard').hidden
   const title=$(grid?'sixTitle':'olTitle')
   title.querySelector('span').id='gtHost'
   const when=grid?$('sixWhen'):panel.querySelector('.olWhen')
   when.insertAdjacentHTML('beforeend','<small id="gtArrival">钟表 <span id="gtClock"></span></small>')
 }else{
   const menu=$('yiLessons').hidden?$('tabs'):$('yiLessons')
   $('trail').insertAdjacentHTML('beforebegin',
     '<div id="gtArrival" role="status">开合枢 → <span id="gtHost"></span>　钟表 <span id="gtClock"></span></div>')
   $('gtHost').textContent=menu.querySelector('[aria-pressed=true]').textContent
 }
 $('gtClock').textContent=$('hour').value
}

const button=(id,label,selected)=>'<button type="button" id="gt'+id+'"'+
 (selected==null?'':' aria-pressed="'+selected+'"')+'>'+label+'</button>'
const group=(key,label,items,active,quiz=false)=>`<div class="gtChoices" role="group"
 ${quiz?'aria-labelledby="gtQuestion" aria-describedby="gtMark gtReason"':'aria-label="'+label+'"'}>${
 items.map((text,i)=>button(key+i,text,i===active)).join('')}</div>`

function question(key,title,options,chosen,answer,hint,correct,retry){
 const right=chosen===answer
 return `<div class="gtQuiz">
   <p id="gtQuestion">${title}</p>
   ${group(key,'',options,chosen,true)}
   <div class="gtFeedback"><span id="gtMark">${chosen==null?'尚未作答':right?'答对了':'再想一想'}</span>
    <p id="gtReason">${chosen==null?hint:right?correct:retry}</p></div>
  </div>`
}

export function maskedGates(s){
 return `<style>${gatesStyle}</style>
  <div class="olHead gtHead"><h2 id="olTitle">遮名辨字</h2>${button('Mask','揭示分工')}</div>
  <div class="gtWord" aria-hidden="true">开</div>
  ${question('Guess','只凭一个开字，能确定开启什么吗？',['能','依据不足'],s.guess,1,
    '只考虑当前给出的一个字。','知道了动作，还得知道作用的对象。','这个字交代了动作，所指的对象呢？')}
  <p id="olNotice">揭示后回到刚才的图。按 Escape 也可揭示。</p>`
}

const spot=name=>{
 const i=arcs.findIndex(a=>[a.left,a.pivot,a.right].includes(name))
 const row=arcs[i]
 return [name===row.left?100:name===row.right?500:300,i?225:75]
}

// A line connects two names only for the active question. No hour is used
// here. The highlighted ends are fixed before any optional animation begins.
function wires(s,rel){
 let paths=''
 if(s.mode===0||rel.turn){
   for(const [i,arc] of arcs.entries()){
     const y=i?225:75
     const active=[arc.left,arc.pivot,arc.right].includes(s.name)
     paths+=`<path class="gtLoop" d="M100 ${y} Q300 ${y-82} 500 ${y} Q300 ${y+82} 100 ${y}Z"
       stroke="${i?'#6bd4b9':'#e6b15f'}" opacity="${active||rel.turn?'.84':'.39'}"/>`
   }
 }
 if(rel.turn){
   const [x,y]=spot(rel.turn.from),dir=y===75?1:-1
   const top=y+dir*35
   paths+=`<g class="gtArrowLine" transform="translate(${x} ${top}) scale(1 ${dir})">
     <path d="M0 0V73" stroke-dasharray="5 5"/>
     <path d="M-7 68L0 78L7 68"/>
     <circle class="gtPulse" cy="0" r="5"/>
    </g>`
 }else if(s.mode===2&&rel.peers.length){
   const [x,y]=spot(s.name),[tx,ty]=spot(rel.peers[0])
   paths+=`<path class="gtTwin" d="M${x} ${y} C${x} 155 ${tx} 145 ${tx} ${ty}" stroke="#d3a8ee" stroke-width="3"/>`
 }
 return paths?`<svg class="gtWires" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>`:''
}

function chart(s,rel,context,animate){
 const process=s.open&&s.mode<=1
 const labelFor=name=>{
   if(process)return roles[name].action
   const row=context.kin.find(k=>k[0]===name)
   if(s.mode===3)return row[1]+' · '+row[2]
   if(s.mode===2&&rel.peers.length&&(name===s.name||rel.peers.includes(name))){
     const route=context.hours.find(h=>h.id===row[3+s.limb]).name
     return route[0]+' · '+route.slice(3)
   }
   return ''
 }
 const band=(arc,i)=>{
   const node=name=>{
     const k=names.indexOf(name),{word}=roles[name],caption=labelFor(name)
     const primary=s.name===name,peer=rel.peers.includes(name)
     const same=s.mode===0&&!primary&&word===roles[s.name].word
     const klass=[word==='枢'?'gtPivot':'',peer?'gtPeer':'',same?'gtSame':'',
       rel.turn?.from===name?'gtFrom':'',rel.turn?.to===name?'gtTo':''].join(' ')
     const label=[name,word,caption,same?'与主读同字':''].filter(Boolean).join('，')
     return `<button type="button" id="gtName${k}" class="${klass}" aria-label="${label}" aria-pressed="${primary}">
       <b>${name}<i aria-hidden="true"> · </i><span id="gtRole${k}">${word}</span></b>
       ${caption?'<small>'+caption+'</small>':''}
      </button>`
   }
   return `<div class="gtBand" role="group" aria-label="${arc.group}">
     <span class="gtBandLabel">${arc.group}${process?' · <span id="gt'+(i?'Yin':'Yang')+'">'+arc.process+'</span>':''}</span>
     ${node(arc.left)}${node(arc.pivot)}${node(arc.right)}
    </div>`
 }
 const cue=['点经名换主读 · 虚框同为“'+roles[s.name].word+'”',s.open?'枢调本组 · 可另选交接':'先辨两个开',
   rel.peers.length?'':rel.pair,'按长、中、少比较','手足分列 · 不连线'][s.mode]
 const centre=rel.turn?`<div class="gtTurn"><span id="gtPair"><span id="gtArrow">${rel.pair}</span></span>
   <p id="gtDetail">${rel.detail}</p></div>`:cue?'<div class="gtCue">'+cue+'</div>':''
 return `<div class="gtChart${rel.turn&&animate?' gtPlay':''}">
   ${wires(s,rel)}${band(arcs[0],0)}${centre}${band(arcs[1],1)}
  </div>`
}

function practice(s){
 if(s.mode>=2)return ''
 if(!s.open){
   if(s.folded&&!s.mode)return '<div class="gtFeedback"><span id="gtMark">尚未作答</span>'+
     button('Retry','再辨两个开')+'</div>'
   return question('Answer','太阳开、太阴开各启动什么？',['释放／收藏','收藏／释放','都向外'],s.answer,0,
     '按太阳、太阴的顺序选择。','一个向外，一个向内。','两个开各有对象。再看一遍上下两组。')
 }
 if(!s.mode)return `<div class="gtFeedback"><span id="gtMark">答对了</span>
   <p id="gtReason">太阳开指向释放，太阴开指向收藏。切到“交接”看两组怎样配合。</p></div>
   ${s.example?'<p id="gtExampleText"><b>传统解释 · '+s.name+'</b>'+roles[s.name].example+'</p>':''}`
 return question('Check','阳明和太阴在两种问法里重合，能推出交接总等于表里吗？',['能','不能'],
   s.check,1,'换一经，分别查交接和表里。',
   '太阳在交接中遇到厥阴，查表里却是少阴。重合一次不能代替逐项核对。',
   '试着固定太阳，分别点交接和表里，再看对象有没有变。')
}

export function gatesHtml(s,context,hideRoutes,animate){
 const rel=gateRelation(s,context,hideRoutes)
 const prompt=s.mode===2&&!hideRoutes?group('Limb','选手经或足经',['手经','足经'],s.limb):
  s.mode===1&&s.open?group('Flow','独立选例，重复点按可重播',['阳明 → 太阴','厥阴 → 太阳'],s.turn):''
 const labels=['同组对读','交接','表里','同排行','同名两经']
 return `<style>${gatesStyle}</style>
  <div class="gtModes">${group('Mode','固定主读，换个问法',modes,s.mode)}</div>
  ${chart(s,rel,context,animate)}
  <div class="gtTools">
   <p>主读 <span id="gtName">${s.name}</span></p>
   ${prompt}
   ${s.open&&!s.mode?button('Example','失调举例',s.example):''}
   ${s.open?button('Close','收起解释'):''}
  </div>
  ${rel.turn?'<p class="gtHint">点例子重播。演示不改变主读经名和时辰。</p>':
   `<div class="gtReading"><div>${labels[s.mode]} <span id="gtPair">${rel.pair}</span></div>
    <p id="gtDetail">${rel.detail}</p></div>`}
  ${practice(s)}
  <div class="gtLinks">
   ${button('Outline','查本经提纲')}${button('Evidence','同症异机对读')}
   <button type="button" id="olFamily">看六子六经</button>${button('Motion','看气机推演')}
  </div>`
}
