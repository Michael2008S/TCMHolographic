import {traditionalText} from './chineseScript.js'
import {studyWording} from './teacherWording.js'
import {appendShotProof,appendReference} from './shotEvidence.js'
// The classroom, the compact conversation and the main page use the same
// response, including evidence notes and follow-up actions, rendered as text.
export function drawSceneAnswer(box,reply,ask,close){
 function add(tag,text,fn){
   const el=document.createElement(tag)
   el.textContent=studyWording(text)
   if(fn){el.type='button';el.onclick=fn}
   box.append(el)
   return el
 }
 const phrase=(cn,en)=>reply.language==='en'?en:reply.language==='zh-Hant'?traditionalText(cn):cn
 if(close)add('button',phrase('收起','Close'),close).className='dismissAnswer'
 add('strong',phrase('当前画面 · 本机解读','Current view · Offline'))
 add('p',reply.text).className='pocketReply'+(reply.comparison?' motionCompare':'')
 if(reply.source)add('small',reply.source)
 if(reply.reference)appendReference(box,reply.reference)
 for(const ref of reply.references||[])appendReference(box,ref,reply.language)
 if(reply.shot)appendShotProof(box,reply.shot)
 for(const text of reply.prompts||[])add('button',text,()=>ask(text))
}
