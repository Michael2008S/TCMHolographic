import {appendShotProof,appendReference} from './shotEvidence.js'
// The classroom, the compact conversation and the main page use the same
// response, including evidence notes and follow-up actions, rendered as text.
export function drawSceneAnswer(box,reply,ask,close){
 function add(tag,text,fn){
   const el=document.createElement(tag)
   el.textContent=text
   if(fn){el.type='button';el.onclick=fn}
   box.append(el)
   return el
 }
 if(close)add('button','收起',close).className='dismissAnswer'
 add('strong','当前画面 · 本机解读')
 add('p',reply.text).className='pocketReply'+(reply.comparison?' motionCompare':'')
 if(reply.source)add('small',reply.source)
 if(reply.reference)appendReference(box,reply.reference)
 if(reply.shot)appendShotProof(box,reply.shot)
 for(const text of reply.prompts||[])add('button',text,()=>ask(text))
}
