import {fieldIntent,planField,describeField} from './fieldDialogue.js'
import {pairProjection} from './fieldDepth.js'

export function chatMenu(say){
 return `<details id="fieldChat"><summary>${say('问当前画面 · 全身分层','Ask about these parts')}</summary>
 <p>${say('只读当前选中项、参照、标记和镜头。在本机按规则回答，不联网，不保存提问。','Uses only this selection, reference, marks and camera. Rule-based, offline. Questions are not saved.')}</p>
 <div class="fieldNav" id="fieldPrompts"></div>
 <div class="fieldAskLine"><input type="search" id="fieldQuestion" autocomplete="off" maxlength="140"
 aria-label="${say('问分层画面','Ask about layers')}" placeholder="${say('换到右侧，从背面看','Right side, back view')}">
 <button id="fieldAsk">${say('提问','Ask')}</button></div>
 <p id="fieldReply" role="status" aria-live="polite"></p>
 <button id="fieldUndo" disabled>${say('撤回上次问答操作','Undo last command')}</button>
 <p>${say('试问“右手腕”“从右侧看”“换侧，只看青色”“回退”。选择按人体左右。关闭分层后清除问答记录。','Try “right wrist”, “from the right”, “swap sides, only teal” or “undo”. Sides refer to the subject. Closing layers clears this session.')}</p>
 </details>`
}

export function fieldChat(root,{model,view,name,say,state,apply,restore,depth,inspection}){
 const el=id=>root.querySelector('#'+id)
 const chat=el('fieldChat'),output=el('fieldReply'),input=el('fieldQuestion'),undo=el('fieldUndo')
 const history=[]
 let question='parts',timer
 function reply(){
   clearTimeout(timer)
   if(!chat.open||!root.isConnected)return
   const selection=state(),pose=view.projection()
   let plot
   if(question!=='source'){
     plot=depth.read()
     if(!plot){
       const {current,pin}=selection
       plot=pairProjection(model.geometry,current,pin,pose)
       plot.sample=plot.pick()
     }
   }
   if(question==='nearby'){
     const {current,pin}=selection
     if(!pin||pin===current)return notice(say('只有一个选中项。请先固定参照并另选一项，才能比较当前投影。','Pin a reference and choose another part before comparing projections.'))
     notice(say('“它”指哪一项？请选择。这里能比较当前投影，不能据此判断解剖相邻或知识关系。','Which part do you mean? Choose one. A projection alone cannot establish anatomical proximity or a knowledge link.'))
     for(const [i,part] of [current,pin].entries()){
       const button=document.createElement('button')
       button.type='button'
       button.textContent=(i?say('青色','Teal'):say('金色','Gold'))+' · '+name(part)
       button.onclick=()=>{
         const now=state()
         if(!button.isConnected||output.hasAttribute('aria-busy')||current!==now.current||pin!==now.pin)return
         const other=i?current:pin
         question='depth'
         reply()
         output.prepend(say('你指的是','You chose ')+name(part)+say('。图中与它对照的是',' compared here with ')+name(other)+say('。对照不代表相邻。','. Comparison does not imply adjacency.')+'\n')
       }
       output.append(button)
     }
     return
   }
   const lines=describeField(selection,pose,plot,inspection.read(),question,say,name)
   output.removeAttribute('aria-busy')
   output.textContent=lines.join('\n')
 }
 function changed(){
   if(!chat.open)return
   clearTimeout(timer)
   output.setAttribute('aria-busy','true')
   timer=setTimeout(reply,135)
 }
 function notice(message){
   clearTimeout(timer)
   output.removeAttribute('aria-busy')
   output.textContent=message
 }
 function ask(raw){
   const plan=fieldIntent(raw)
   if(plan?.undo){
     if(!history.length)return notice(say('尚无可撤回的问答操作。','No command to undo.'))
     restore(history.pop())
   }else{
     const before=state(),next=planField(model.items,before,plan)
     if(!next&&plan?.mode==='named'){
       const labels=[...new Set([before.current,before.pin].filter(Boolean))].map(p=>name(p)+' · ZA-'+p.id)
       return notice(say('未改变画面。请用当前项或参照的完整名称、侧别或编号。','View unchanged. Use the full name, side or ID of one of these parts.')+'\n'+labels.join('\n'))
     }
     if(!next)return notice(say('未改变画面。请核对侧别、参照或整句要求。可先问“这两个是什么”。','View unchanged. Check the side, reference or full request. Try “What are these two?”'))
     if(plan.region||plan.side||plan.mode||plan.view){
       history.push(before)
       if(history.length>8)history.shift()
       apply(next,plan,before)
     }
   }
   undo.disabled=!history.length
   question=plan.question||'parts'
   input.value=''
   reply()
 }
 const examples=[['这两个是什么','What are these two?'],['谁在前面','Which is nearer?'],['标记在哪','What is marked?'],['来源','Sources'],
   ['腕部','Wrist'],['腰髋','Hip'],['换侧','Swap sides'],['反向看','Reverse view']]
 for(const [cn,en] of examples){
   const btn=document.createElement('button')
   btn.textContent=say(cn,en)
   btn.onclick=()=>ask(btn.textContent)
   el('fieldPrompts').append(btn)
 }
 input.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ask(input.value)}
 }
 el('fieldAsk').onclick=()=>ask(input.value)
 undo.onclick=()=>ask('undo')
 chat.ontoggle=()=>{
   if(chat.open)reply()
   else{clearTimeout(timer);output.textContent='';input.value=''}
 }
 return {changed,start(raw){
   chat.open=true
   ask(raw)
   history.length=0;undo.disabled=true
   requestAnimationFrame(()=>{if(root.isConnected)chat.scrollIntoView({block:'nearest'})})
 },reset(){
   history.length=0;question='parts';undo.disabled=true;input.value=''
   changed()
 },dispose(){clearTimeout(timer);history.length=0}}
}
