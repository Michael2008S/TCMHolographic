// Prompt: prompts/six-yangming.prompt.md

import {controls,recheckHtml,recheckFeedback} from './timeAtlasSixRecheckView.js'
import {modes,exercises,scenes,terms,waterFigure,stomachReading,yangmingQuiz} from './timeAtlasSixYangming.js'
import {yangmingStyle} from './timeAtlasSixYangmingStyle.js'

const {value,button,choices}=controls('ym')
const drawings=[
 `<svg viewBox="0 0 104 104" aria-hidden="true" fill="none" stroke="#9cdac7" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="52" cy="41" r="36" fill="#17473e" stroke="none"/>
    <path d="M8 16Q33 18 45 40M35 36L45 40L44 29M96 16Q71 18 59 40M69 36L59 40L60 29M52 49V73M45 65L52 73L59 65"/>
    <path d="M15 82H89M31 90H73" stroke="#6faca0"/>
    <path d="M52 29Q33 17 51 0Q68 14 52 29Z" fill="#ecc479" stroke="none"/>
   </svg>`,
 `<svg viewBox="0 0 120 104" aria-hidden="true" fill="none" stroke="#9cdac7" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="60" cy="49" r="39" fill="#173f3b" stroke="none"/>
    <path d="M10 37Q54 45 108 37M25 39L29 73Q58 78 92 73L96 39" fill="#2e6259"/>
    <path d="M46 42L48 69M74 42L72 69" stroke="#87beae"/>
    <path d="M41 30C50 21 35 18 43 8M60 28C69 19 53 13 61 2M79 30C88 21 72 18 81 8"/>
    <path d="M37 95Q29 88 40 80Q40 86 47 89Q49 87 49 84Q54 91 47 95ZM57 95Q50 89 62 78Q61 85 68 89Q71 87 71 84Q75 92 68 95ZM80 95Q75 91 84 83Q85 90 91 94Z" fill="#ebaf70" stroke="none"/>
    <path d="M21 99H102" stroke="#dca067"/>
   </svg>`
]
function sceneBoard(s){
 const cards=scenes.map(({clue},i)=>{
   const name='甲乙'[i]+'例',visible=s.clues[i],action=visible?'撤去':'补回'
   return `<section class="wmCard ymScene${s.ask===i?' ymActive':''}">
    <div class="wmBar">
     <b>${name}${s.ask===i?' <small>正在查</small>':''}</b>
     <button type="button" id="ymClue${i}" aria-label="${action+name}线索">${action}线索</button>
    </div>
    <div class="ymPicture">${visible?drawings[i]:''}<strong>燥</strong></div>
    ${visible?value('Scene'+i,clue):'<small>线索已撤去</small>'}
   </section>`
 }).join('')
 return `<div class="ymBoards">${cards}</div>
   <p class="wmNote">同一个字，先看讲的是全局还是一处。撤去一例，另一例照旧。</p>`
}

function diagram(s,context){
 const {seq,name,low,high,idea}=waterFigure(s,context)
 // Place the three lower lines at the same height with or without a top.
 const lines=[...seq].map((bit,i)=>{
   const y=95-i*16-(i>=3?10:0)
   return `<path d="M5 ${y}${bit==='1'?'H115':'H50M70 '+y+'H115'}"/>`
 }).join('')
 const label=high?name+'卦，上'+high+'下'+low:'仅下卦'+low
 return `<div class="ymBoards">
   <section class="wmCard">
    <div class="wmBar"><b>上下卦</b>${button('Top',s.top?'撤去上卦':'补回上卦')}</div>
    <div class="ymDrawing">
     <svg viewBox="0 0 120 102" role="img" aria-label="${label}">${lines}</svg>
     ${high?`<div>上${value('Upper',high)}</div>`:'<small>上卦已撤</small>'}
     <div>下${value('Lower',low)}</div>
     ${name?`<strong>${value('Figure',name)}卦</strong>`:''}
    </div>
   </section>
   <section class="wmCard ymIdea">
    ${s.top?`<div class="wmBar"><b>水与天</b>${button('Symbol','讲者取象',s.symbol)}</div>
     <p>${idea?value('Idea',idea):'讲解已收起。'}</p>
     <div class="wmPair">${button('Flip','换上下卦')}${button('Lab','送卦去推演')}</div>`:
     '<p>先看下卦的三画。补回上卦，才能对读六画。</p>'}
   </section>
  </div>
  <p class="wmNote">${s.top?'坎取水，乾取天。这里只比较讲者的借象。':''}题头的卦跟着试读时辰走。</p>`
}

// A cut edge leaves no caption or implied connection across the gap.
function explanation(words,edges,join){
 const parts=terms.map((term,i)=>`<div class="ymNode${words[i]?'':' ymMissing'}">
   ${words[i]?`<strong>${term}</strong>${value('Word'+i,words[i])}`:'<small>已撤去</small>'}
   ${button('Part'+i,(words[i]?'撤':'补')+term)}
  </div>`)
 const edge=i=>edges[i]?`<span class="ymLine" aria-hidden="true"></span>`:'<span></span>'
 return `<div class="ymChain">${parts[0]}${edge(0)}${parts[1]}${edge(1)}${parts[2]}</div>
   <div class="ymRelations">${edges.map((text,i)=>text?value('Edge'+i,text):'').join('')}</div>
   ${join?`<p>${value('Join',join)}</p>`:''}`
}
function stomachBoard(s){
 const {frames,words,edges,join}=stomachReading(s)
 const record=(frame,i)=>`<div class="ymRecord">
   <b>${'前后'[i]}图</b>
   ${frame.map((word,k)=>word?`<div class="ymCell">
     <span>${'胃肠'[k]}</span><i aria-hidden="true" class="${word==='实'?'ymFull':'ymEmpty'}"></i>
     ${value((k?'Bowel':'Stomach')+i,word)}
    </div>`:'').join('')}
  </div>`
 return `<section class="wmCard ymFrames">
    <div class="wmBar">
     <h3>${value('Text','胃家实')}</h3>
     <div class="wmPair">${s.gut?button('Swap','换例'):''}${button('Gut',s.gut?'撤去肠栏':'补回肠栏')}</div>
    </div>
    <div class="ymCompare">${frames.map(record).join('')}</div>
    <small>${s.gut?'看后图的肠栏。':'只读图中可见的格子。'}空心表示虚，实心表示实。图格只示读法，不计容量。</small>
   </section>
   <section class="wmCard ymTheory">
    <div class="wmBar"><b>回到提纲，看是谁在解释</b>${button('Theory','讲者拆解',s.theory)}</div>
    ${s.theory?explanation(words,edges,join):''}
   </section>`
}

export function yangmingHtml(s,c,back,preview,context){
 return recheckHtml(s,c,back,preview,{
   modes,exercises,style:yangmingStyle,
   notice:'仅供传统文献辨读。示意图不代表气象或人体测量，不用于判断个人病情。',
   reading:()=>({body:[sceneBoard,diagram,stomachBoard][s.mode](s,context),quiz:yangmingQuiz(s),
     ask:s.mode===0?choices('Ask','选择一例',['查甲','查乙'],s.ask):''})
 })
}

const fields=[
 ['Scene0','Scene1'],
 ['Upper','Lower','Figure','Idea'],
 ['Stomach0','Bowel0','Stomach1','Bowel1','Word0','Word1','Word2','Edge0','Edge1','Join']
]
// The tab already says 胃家实. After an answer, Why conveys the analogy.
const afterAnswer=[fields[0],['Upper','Lower','Figure'],fields[2]]
const labels={Scene0:'甲例',Scene1:'乙例',Upper:'上卦',Lower:'下卦',Figure:'全卦',Idea:'讲者取象',
 Stomach0:'前图胃',Bowel0:'前图肠',Stomach1:'后图胃',Bowel1:'后图肠',
 Word0:'通，',Word1:'降，',Word2:'凉，',Join:'合读，'}
export function yangmingFeedback($,s,id){
 recheckFeedback($,s,id,modes,s.answer==null?fields:afterAnswer,labels)
}
