// Prompt: prompts/six-taiyang.prompt.md

import {controls,recheckHtml,recheckFeedback} from './timeAtlasSixRecheckView.js'
import {modes,organs,exercises,taiyangReading} from './timeAtlasSixTaiyang.js'
import {taiyangStyle} from './timeAtlasSixTaiyangStyle.js'

const {button,value,choices}=controls('hs')
const icons=[
 `<path d="M12 34Q14 53 32 53T52 34Z" fill="#24615d" stroke="#9ce5d2" stroke-width="2"/>
  <path d="M14 38Q24 34 32 38T50 38M9 33H55" fill="none" stroke="#9ce5d2" stroke-width="2" stroke-linecap="round"/>
  <path d="M32 6Q29 12 25 18A8 8 0 1 0 39 18Q35 12 32 6" fill="#ffcd82"/>`,
 `<path d="M11 30Q13 50 32 50T53 30Z" fill="#215452" stroke="#9ce5d2" stroke-width="2"/>
  <path d="M21 54H43M9 30H55" fill="none" stroke="#9ce5d2" stroke-width="2" stroke-linecap="round"/>
  <g fill="#ffcd82"><ellipse cx="20" cy="22" rx="3" ry="5" transform="rotate(-40 20 22)"/><ellipse cx="31" cy="20" rx="3" ry="6" transform="rotate(34 31 20)"/><ellipse cx="42" cy="23" rx="3" ry="5" transform="rotate(45 42 23)"/><ellipse cx="37" cy="10" rx="3" ry="4" transform="rotate(40 37 10)"/></g>`,
 `<path d="M7 28Q32 -5 57 28Q44 23 32 28Q20 23 7 28Z" fill="#255953" stroke="#9ce5d2" stroke-width="2"/>
  <path d="M20 27Q25 17 32 12Q41 18 44 27M32 10V6" fill="none" stroke="#9ce5d2" stroke-width="2"/>
  <g fill="#ffcd82"><path d="M20 33Q10 46 20 46T20 33M43 33Q33 46 43 46T43 33M32 43Q23 55 32 55T32 43"/></g>`
]

function paired(s,{topic,pair,fact,extra}){
 const tabs=organs.map((item,i)=>button('Organ'+i,
   `<svg viewBox="0 0 64 64" aria-hidden="true">${icons[i]}</svg>${item.topic}`,s.organ===i)).join('')
 return `<div class="wmRow wmN3 hsOrgans" role="group" aria-label="选择参读的对象">${tabs}</div>
  <div class="wmBar hsTopic">
   <div><strong>${value('Topic',topic)}</strong>${value('Pair',pair)}</div>
   ${fact?button('Water','查水液运行'):''}
  </div>
  <div class="wmRow wmN2 hsBoards">
   <section class="wmCard">
    <div class="wmBar"><b>职能叙述</b>${button('Text',fact?'撤职能':'补职能')}</div>
    ${fact?value('Fact',fact):'<small>职能已撤去</small>'}
   </section>
   <section class="wmCard">
    <div class="wmBar"><b>讲者补读</b>${button('Gloss',extra?'收起补读':'展开补读')}</div>
    ${extra?value('Extra',extra):'<small>补读已收起</small>'}
   </section>
  </div>`
}

function trigram(s,{seq,sign,line,image,idea}){
 const stacked=seq.length===6
 // Draw from the bottom. Leave a literal space when the middle is missing.
 const strokes=[...seq].map((bit,i)=>{
   if(bit===' ')return ''
   const y=(stacked?130:60)-i*20-(i>=3?10:0)
   return `<path${i%3===1?' class="hsCenter"':''} d="M6 ${y}${bit==='1'?'H114':'H50M70 '+y+'H114'}"/>`
 }).join('')
 const label=line?(stacked?'上下两组相同，':'')+'上下两画断开，中爻'+(line==='阳'?'相连':'断开'):'上下两画断开，中间空缺'
 return `<div class="wmRow wmN2 hsBoards">
  <section class="wmCard">
   <div class="wmBar"><b>${stacked?'六画':'三画'}</b>${button('Middle',line?'撤去中爻':'补回中爻')}</div>
   <div class="hsFigure">
    <svg role="img" aria-label="${label}" viewBox="0 0 120 ${stacked?140:80}">${strokes}</svg>
    ${line?`<div>中爻　${value('Line',line)}<br>卦名　${value('Sign',sign)}<br>取象　${value('Image',image)}</div>`:'<small>中间空缺</small>'}
   </div>
   ${stacked?`<div class="wmBar"><b>${value('Stacked','上下皆'+sign)}</b>${button('Lab','送卦去推演')}</div>`:''}
  </section>
  <section class="wmCard">
   ${line?`<div class="wmBar"><b>读中爻</b>${button('Explain','讲者取象',s.explain)}</div>
    ${idea?value('Idea',idea):'<small>讲解已收起</small>'}
    <div class="wmPair">${button('Change','换中爻')}${button('Stack',stacked?'还原三画':'重叠为六画')}</div>`:
    '<p>先看留下的两画。补回中爻后，再试着换画或重叠。</p>'}
  </section>
 </div>
 <p class="wmNote">这里改的是课堂示意。六子排行中太阳配震，题头的消息卦随试读时辰走。</p>`
}

const sources=['水','阳','寒']
const marks=[
 '<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0C19 11 15 7 12 2Z"/>',
 '<circle cx="12" cy="12" r="5"/><path d="M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4"/>',
 '<path d="M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7L15 4M9 20L12 17L15 20M4 10L8 10L7 6M20 14L16 14L17 18M4 14L8 14L7 18M20 10L16 10L17 6"/>'
]
const arrows=[
 `<path d="M21 82C-2 68 19 52 12 29M4 41L12 29L24 37" stroke="#ffd088"/>
  <path d="M51 67Q61 59 53 51M72 65Q82 57 74 49M93 67Q103 59 95 51"/>`,
 `<path d="M129 29C153 44 132 61 139 82M127 74L139 82L147 70" stroke="#a7dbff"/>
  <path d="M57 48L52 58M80 48L75 58M103 48L98 58M66 62L61 72M89 62L84 72"/>`
]
function weather(i){
 return `<svg viewBox="0 0 152 105" aria-hidden="true">
   <path d="M49 39a12 12 0 1 1 2-24Q63-3 82 14Q104 6 106 21a9 9 0 0 1 0 18Z" fill="#225757"/>
   <path d="M29 86q11-7 22 0t22 0t22 0t22 0M43 96q11-6 22 0t22 0t22 0"/>
   ${arrows[i]}
  </svg>`
}
function cycle(s,{ways,links,whole}){
 const parts=sources.map((name,i)=>button('Part'+i,(s.parts[i]?'撤':'补')+name)).join('')
 const active=sources.map((name,i)=>s.parts[i]?
   `<b><svg viewBox="0 0 24 24" aria-hidden="true">${marks[i]}</svg>${value('Source'+i,name)}</b>`:'').join('')
 const panels=ways.map((way,i)=>`<div class="hsSide">${way?
   `${weather(i)}<b>${value('Way'+i,way)}</b>${links[i]?value('Link'+i,links[i]):''}`:
   '<small>这段条件不齐</small>'}</div>`).join('')
 return `<div class="wmRow wmN3" role="group" aria-label="撤补图上条件">${parts}</div>
  <section class="wmCard hsCycle">
   <div class="wmBar">
    <div class="hsSources">${active||'<small>条件已撤去</small>'}</div>
    ${button('Bridge','经腑类比',s.bridge)}
   </div>
   <div class="wmRow wmN2">${panels}</div>
   ${whole?value('Whole',whole):''}
  </section>`
}

export function taiyangHtml(s,c,back,preview,context){
 return recheckHtml(s,c,back,preview,{
   modes,exercises,style:taiyangStyle,
   notice:'仅供传统文献辨读。图示为讲者的比方，不作气象预测、人体测量或个人判断。',
   reading:()=>{
     const reading=taiyangReading(s,context)
     return {body:[paired,trigram,cycle][s.mode](s,reading),quiz:reading.quiz,
       ask:s.mode===2?choices('Ask','选择一处比方',['查汗','查渴'],s.ask):''}
   }
 })
}

const fields=[
 ['Topic','Pair','Fact','Extra'],
 ['Line','Sign','Image','Idea','Stacked'],
 ['Source0','Source1','Source2','Way0','Link0','Way1','Link1','Whole']
]
const labels={Fact:'职能叙述，',Extra:'讲者补读，',Line:'中爻',Sign:'卦名',Image:'取象',Source0:'条件'}
export function taiyangFeedback($,s,id){
 recheckFeedback($,s,id,modes,fields,labels)
}
