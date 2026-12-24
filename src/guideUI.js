import {guideRequest,parseTask,resolveTask,themes} from './guideTask.js'
import {displayShot} from './storyboard.js'
import {readingLink} from './readings.js'
import {activeLanguage} from './studyLanguages.js'
import css from './guideUI.css'

export function add(host,tag,text,click){
 const n=document.createElement(tag)
 n.textContent=text
 if(click){n.type='button';n.onclick=click}
 host.append(n)
 return n
}
export function setupGuide({capture,play,pause}){
 const modal=document.createElement('dialog')
 modal.id='guideMaker'
 modal.setAttribute('aria-labelledby','guideName')
 modal.innerHTML='<header><h2 id="guideName">制作导览</h2><button type="button">关闭</button></header><form><textarea maxlength="160" rows="2" aria-label="导览任务" placeholder="说出展项、受众和讲解时长" required></textarea><button>制作</button></form><nav></nav><section aria-live="polite"></section>'
 document.body.append(modal)
 add(document.head,'style',css)
 const input=modal.querySelector('textarea'),out=modal.querySelector('section')
 const examples=['用一分钟带我看懂肺经为什么分成两条线。','帮我比较古籍中的手大指和足大指。','给小学生制作一段通俗的呼吸过程讲解。','将当前三维画面制作成一段可以分享的科普内容。']
 Object.values(themes).forEach((s,i)=>add(modal.querySelector('nav'),'button',s,()=>{input.value=examples[i];input.focus()}))
 modal.querySelector('header button').onclick=()=>modal.close()
 function render(t){
   out.replaceChildren()
   const result=resolveTask(t)
   if(result.issue){if(t.blocked)input.value='';return add(out,'p',result.issue)}
   add(out,'small',['本机规则',t.lang,t.audience==='child'?'儿童':'游客',t.topic==='middle'?'文字对读':t.seconds+' 秒'].join(' · '))
   if(result.choose){
     const side=result.choose==='side'
     add(out,'p',side?'原文未指定左右。想观察哪一侧？':'请选择导览主题。')
     for(const [id,label] of Object.entries(side?{L:'左腕',R:'右腕'}:themes))
       add(out,'button',label,()=>render({...t,[result.choose]:id}))
     return
   }
   if(result.textOnly){
     const {reading,note}=result.textOnly
     add(out,'blockquote',reading.line)
     add(out,'p',note)
     const a=add(out,'a','核对《灵枢·经脉》整理稿 · 待复核')
     a.href=readingLink(reading);a.target='_blank';a.rel='noreferrer'
     return
   }
   if(result.notice)add(out,'p',result.notice)
   if(result.reading){
     for(const s of result.steps){
       add(out,'blockquote',s.quote)
       add(out,'p',s.ref+' · '+s.note)
     }
     return
   }
   const list=add(out,'ol','')
   result.steps.forEach(s=>add(list,'li',displayShot(s,t.lang).title+' · '+s.seconds+' s'))
   add(out,'button',result.notice?'确认画面并播放':'播放导览',()=>{
     modal.close()
     play(result.steps,t.lang)
   })
 }
 function submit(){
   render(parseTask(input.value,{...capture(),lang:activeLanguage()}))
 }
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();submit()}
 function open(q=''){
   pause()
   input.value=q
   out.replaceChildren()
   add(out,'p','从上方选择示例或输入任务。仅供文化科普，请勿输入个人信息或病情。')
   modal.showModal()
   if(q)submit()
   else input.focus()
 }
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-make-guide]'))open()})
 return {request(q){if(!guideRequest(q))return false;open(q);return true}}
}
