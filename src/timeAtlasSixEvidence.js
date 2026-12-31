// Prompt: prompts/six-evidence.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'
import {passage,topics,sources} from './timeAtlasSixEvidenceData.js'
import {evidenceStyle} from './timeAtlasSixEvidenceStyle.js'

const names=Object.keys(sixSlots)
const choices=['支持','相反','依据不足']
const opposite=new Set(['不渴','不想饮','不想吃','吃不下'])
const openCover=topic=>'0'.repeat(topics[topic].fields.length)

function selectRow(s,name){
 const slots=sixSlots[name]
 return {...s,name,peer:passage(s.topic,name,s.source).peer,
  branch:slots.includes(s.branch)?s.branch:slots[0],field:0,choice:null}
}

export function startEvidence({name,branch},topic=topics[0].names.includes(name)?0:1){
 const rows=topics[topic].names
 if(!rows.includes(name))name=rows.find(n=>sixSlots[n].includes(branch))||rows[0]
 return selectRow({topic,branch,source:0,cover:openCover(topic)},name)
}

export function changeEvidence(s,id){
 const {names:rows,fields}=topics[s.topic]
 if(id==='evPeer'){
   const peers=rows.filter(n=>n!==s.name)
   return {...s,peer:peers[(peers.indexOf(s.peer)+1)%peers.length]}
 }
 if(id==='evNext')return {...s,field:(s.field+1)%fields.length,choice:null}
 if(id==='evAll')return {...s,cover:s.cover.includes('1')?openCover(s.topic):'1'.repeat(fields.length),choice:null}
 const m=/^(evTopic|evRow|evSource|evCol|evAnswer|olHour)([0-5])$/.exec(id)
 if(!m)return s
 const i=+m[2]
 switch(m[1]){
  case 'evTopic':return topics[i]&&s.topic!==i?startEvidence(s,i):s
  case 'evRow':return rows.includes(names[i])&&s.name!==names[i]?selectRow(s,names[i]):s
  case 'evSource':return s.topic&&sources[i]&&s.source!==i?{...s,source:i,choice:null}:s
  case 'evCol':{
   if(!fields[i])return s
   const cover=[...s.cover]
   cover[i]=cover[i]==='1'?'0':'1'
   return {...s,cover:cover.join(''),choice:null}
  }
  case 'evAnswer':return choices[i]?{...s,choice:i}:s
  case 'olHour':return i<3?{...s,branch:sixSlots[s.name][i]}:s
 }
}

// The table, paired reading and exercise all consume the same visible evidence.
// Never put the concealed value in a hidden element, label or tooltip.
export function readEvidence(s,name=s.name){
 const d=passage(s.topic,name,s.source)
 const hidden=i=>s.cover[i]==='1'
 const cells=d.cells.map((v,i)=>{
   if(hidden(i))return '已遮'
   if(v==='欲多饮'&&hidden(1))return '未给实量'
   return v||'未述'
 })
 const missing=d.needs.filter(hidden).map(i=>topics[s.topic].fields[i])
 const supported=!!d.needs.length&&!missing.length
 let note=missing.length?'还要看“'+missing.join('、')+'”。揭示后再核对这段解释。':d.note
 if(!d.needs.length&&hidden(0))note='先揭示渴感，再核对这一段能提供什么。'
 if(cells[3]==='有前提')note+=' 进食后才谈吐蛔，保留这个前提。'
 if(cells[2]==='欲多饮')note+=' 想喝得多，实际喝下多少仍未知。'
 return {name,source:d.source,cells,supported,note}
}

export function judgeEvidence(s){
 const {field,choice}=s
 const v=readEvidence(s).cells[field]
 const conditional=s.topic===1&&s.name==='太阴'&&s.source===2&&field===1
 const claim=conditional?'在这项假设下，有饮水意愿。':topics[s.topic].claims[field]
 if(choice===null)return {claim,mark:'尚未作答',reason:'只看已揭示的材料，可以重新作答。'}
 let correct=2,reason
 if(v==='已遮'||conditional&&s.cover[0]==='1')reason='需要的线索已遮住。先保留未知，揭示后再读。'
 else if(v==='未述')reason='这一项没有交代。没有记录不能当作明确否定。'
 else if(v==='若渴')reason='这里只设了一个条件，不能据此断言有渴感。'
 else if(v==='欲多饮'||v==='未给实量')reason='这一格没有提供实际饮入量。'
 else{
   correct=opposite.has(v)?1:0
   reason='“'+v+'”'+(correct?'与题目的说法相反。':'支持这句话。')
   if(v==='有前提')reason+=' 须先有进食这一条件。'
 }
 return {claim,mark:choice===correct?'答对了':'再读一遍',reason}
}

function compare(s,a,b){
 if(!s.cover.includes('0'))return '先揭示一项，看看两段各写了什么。'
 const shared=a.cells.find((v,i)=>v===b.cells[i]&&!['未述','已遮'].includes(v))
 if(!s.topic){
   if(shared==='不想吃')return s.cover[0]==='1'?'同说不想吃，只凭意愿还分不开。':'同说不想吃，饥感也一样吗？'
   if(s.cover[1]==='0'&&s.cover[2]==='0')return '愿不愿吃与能否吃下，分别看哪一格？'
 }else{
   if(shared==='口渴')return '都说口渴，两段各凭什么解释？'
   if([a,b].every(r=>r.name==='太阴'||r.name==='少阴')&&s.source!==2&&s.cover[4]==='0'){
     return s.cover[0]==='0'?'同有自利，渴感一栏怎样写？':'同有自利，还需核对渴感。'
   }
 }
 if(shared)return '两段都提到“'+shared+'”，还有哪些差别？'
 const field=a.cells.findIndex((v,i)=>v!==b.cells[i])
 return field<0?'只看这些线索，还能分开两段吗？':topics[s.topic].fields[field]+'一栏，两段各交代了什么？'
}
function button(id,text,selected,label){
 return '<button type="button" id="'+id+'"'+(selected==null?'':' aria-pressed="'+selected+'"')+
   (label?' aria-label="'+label+'"':'')+'>'+text+'</button>'
}
function group(label,items,key,active){
 const description=key==='Answer'?'aria-labelledby="evClaim" aria-describedby="evMark evReason"':'aria-label="'+label+'"'
 return '<div class="olRow ol'+items.length+'" role="group" '+description+'>'+
  items.map((v,i)=>button('ev'+key+i,v,active===i)).join('')+'</div>'
}

function matrix(s,rows,fields){
 const header=fields.map((label,i)=>{
   const shown=s.cover[i]==='0'
   const eye='<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 10Q10 -3 19 10Q10 23 1 10Z"/><circle cx="10" cy="10" r="3"/>'+
    (shown?'':'<path d="M2 2L18 18"/>')+'</svg>'
   return '<th scope="col">'+button('evCol'+i,eye+label,shown,(shown?'遮住':'揭示')+label)+'</th>'
 }).join('')
 const body=rows.map(({name,cells})=>{
   const i=names.indexOf(name)
   const role=name===s.name?'主读':name===s.peer?'参照':''
   const label=name+(role?'<small>'+role+'</small>':'')
   return '<tr data-reading="'+role+'"><th scope="row">'+button('evRow'+i,label,name===s.name,name+(role?'，'+role:''))+'</th>'+
    cells.map((v,j)=>'<td><span id="evCell'+i+'_'+j+'" class="'+(v==='已遮'?'evHidden':v==='未述'?'evUnknown':v.length===4?'evFour':'')+'">'+v+'</span></td>').join('')+'</tr>'
 }).join('')
 return '<table class="evTable" aria-label="'+topics[s.topic].title+'，主读'+s.name+'，参照'+s.peer+'"><thead><tr><th scope="col">材料</th>'+header+'</tr></thead><tbody>'+body+'</tbody></table>'
}
function card(r,peer){
 const key=peer?'evPeer':'ev'
 return `<div class="evCard">
  <div><b><span id="${key}Name">${r.name}</span> · <span id="${key}Source">${r.source}</span></b>
   <span id="${key}Support">${r.supported?'可对读':'缺依据'}</span></div>
  <p>${r.note}</p>
 </div>`
}

export function evidenceHtml(s){
 const topic=topics[s.topic]
 const rows=topic.names.map(name=>readEvidence(s,name))
 const a=rows.find(r=>r.name===s.name),b=rows.find(r=>r.name===s.peer)
 const {claim,mark,reason}=judgeEvidence(s)
 const covered=s.cover.includes('1')
 return `<style>${evidenceStyle}</style>
  <div class="evTopics">${group('选择题材',topics.map(t=>t.title),'Topic',s.topic)}</div>
  ${s.topic?'<div class="evSource"><span>太阴材料</span>'+group('更换太阴一行的材料',sources,'Source',s.source)+'</div>':''}
  <div class="evBar evTools"><span>点经名换主读，点列名收放线索。</span>
   ${button('evAll',covered?'全部揭示':'全部遮住')}</div>
  ${matrix(s,rows,topic.fields)}
  <div class="evBar evPair"><h3>${compare(s,a,b)}</h3>${button('evPeer','换参照')}</div>
  <div class="evCards">${card(a,false)}${card(b,true)}</div>
  <div class="evQuiz">
   <div class="evBar"><h3 id="evClaim"><small>辨一辨 · ${s.name}</small>${claim}</h3>${button('evNext','下一问')}</div>
   ${group(s.name+'判读',choices,'Answer',s.choice)}
   <div class="olFeedback"><span id="evMark">${mark}</span><p id="evReason">${reason}</p></div>
  </div>`
}
