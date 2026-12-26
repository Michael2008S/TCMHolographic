import {local,cloudOnly} from './models.js'
import {hasByokConfig,runByokGuideCard} from './agentByokClient.js'
import {guideSpec,guideText} from './guided.js'
import {appendShotProof,proofForEdges} from './shotEvidence.js'
import {graphEvidence} from './graphPanel.js'

function add(parent,tag,text,onClick){
 const el=document.createElement(tag)
 el.textContent=text
 if(onClick){el.type='button';el.onclick=onClick}
 parent.append(el)
 return el
}
const names={ollama:'Ollama',deepseek:'DeepSeek',byok:'自定义 API (BYOK)'}
export function guideCard(parent,refs,{read,stop}){
 if(!refs.length)return
 const models=local()?(document.body.dataset.planners?.split(',').filter(k=>Object.hasOwn(names,k))||[]):(hasByokConfig()?['byok']:[])
 if(!models.length)return
 let links
 try{links=guideSpec(refs).triples}catch{return}
 const card=add(parent,'details','')
 card.className='modelGuide'
 add(card,'summary',cloudOnly()?'DeepSeek 导读 · 逐句看出处':'可选模型导读 · 逐句看出处')
 add(card,'small','只提供下列图谱关系和固定选项。模型选择讲法和回顾题，句子与依据在本机生成。不发送提问、录音和学习记录。')
 add(card,'small',links.map(x=>x.join(' · ')).join(' ｜ '))
 const buttons=[]
 let job
 for(const id of models){
   const name=names[id]
   const text=id==='ollama'?'用本机 Ollama 导读':id==='byok'?'同意用自定义 API (BYOK) 导读（可能计费）':'同意发送给 DeepSeek 导读（可能计费）'
   buttons.push(add(card,'button',text,()=>request(id,name)))
 }
 const cancel=add(card,'button','取消请求',()=>abort(true))
 cancel.hidden=true
 const state=add(card,'small','')
 state.setAttribute('role','status')
 const out=add(card,'div','')
 out.className='guidedLines'
 function abort(notify=false){
   if(!job)return
   job.abort();job=null
   cancel.hidden=true
   for(const b of buttons)b.disabled=false
   if(notify)state.textContent='已停止等待。原来的图谱答复仍可阅读。'
 }
 function render(guide){
   out.replaceChildren()
   add(out,'p',guide.intro)
   for(const line of guide.lines){
     const part=add(out,'div','')
     add(part,'span',line.text)
     const source=add(part,'details','')
     add(source,'summary','查出处 · '+line.id)
     // Only pre-existing, local graph records can be rendered.
     add(source,'div','').innerHTML=graphEvidence([line.edge])
   }
   for(const step of proofForEdges(guide.lines.map(line=>line.edge.id)))appendShotProof(out,step)
   add(out,'small',guide.end)
   add(out,'button','朗读导读',()=>read(guide.speech))
   const quiz=add(out,'details','')
   add(quiz,'summary','回想一下　'+guide.question)
   add(quiz,'p',guide.answer+'　·　依据 '+guide.ref)
 }
 async function request(provider,name){
   abort();stop()
   const pending=job=new AbortController()
   for(const b of buttons)b.disabled=true
   cancel.hidden=false
   out.replaceChildren()
   state.textContent=name+' 正在整理导读…'
   try{
     let guide
     if(provider==='byok'){
       guide=(await runByokGuideCard({refs,signal:pending.signal})).guide
     }else{
       const r=await fetch('/guide',{method:'POST',headers:{'Content-Type':'application/json','X-Guanluo':document.body.dataset.models},
         body:JSON.stringify({refs,provider,consent:true}),signal:pending.signal})
       if(!r.ok)throw Error('unavailable')
       guide=guideText(refs,(await r.json()).picks)
     }
     if(job!==pending||!card.isConnected)return
     state.textContent=name+' · 图谱导读 · 待复核'
     render(guide)
     state.scrollIntoView({block:'nearest'})
   }catch{
     if(job===pending)state.textContent='模型不可用或返回无效，保留原图谱答复。'
   }finally{if(job===pending)abort()}
 }
 card.ontoggle=()=>{if(!card.open){abort(true);stop()}}
 return (remove=true)=>{abort(true);if(remove)card.remove()}
}
