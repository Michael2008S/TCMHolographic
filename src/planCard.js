import {lineFor} from './frameDialogue.js'
import {frameShot} from './frameShots.js'
import {renderShots,shotSeconds} from './shotEvidence.js'
import {displayShot} from './storyboard.js'
import {activeLanguage,studyText} from './studyLanguages.js'
import {shotKey,checkedPlan} from './shotOptions.js'
import {local,cloudOnly} from './models.js'
import {hasByokConfig,runByokPlan} from './agentByokClient.js'

export function planCard(add,box,base,play,comparison=false){
 const enabled=local()?(document.body.dataset.planners?.split(',').filter(Boolean)||[]):(hasByokConfig()?['byok']:[])
 const cloud=cloudOnly(),fallback=cloud?'图谱预设分镜':'本机方案'
 let steps=base,job
 const preview=add(box,'small','')
 const sources=add(box,'details','')
 const label=add(sources,'summary','')
 const list=add(sources,'div','')
 const en=activeLanguage()==='en',say=(text,translated)=>en?translated:studyText(text)
 const camera=en?{x:'Sagittal',y:'Transverse',z:'Coronal',front:'Front',rear:'Back',side:'Side'}:{x:'矢状',y:'横断',z:'冠状',front:'正面',rear:'背面',side:'侧面'}
 if(comparison){
   const group=add(box,'div','')
   group.className='comparePhases'
   box.insertBefore(group,sources)
   add(group,'small',say('选择定格，可用上一步和下一步来回对照。','Open a still, then switch with Previous and Next.'))
   for(const [i,s] of base.slice(0,2).entries()){
     const {frame,label}=frameShot(s)
     const copy=displayShot(s)
     const line=lineFor({name:label.split(' · ')[0],group:frame.group},frame.label)
     const pick=add(group,'button',say(line,copy.title),()=>play(base,false,i))
     pick.dataset.phase=frame.id
   }
   add(group,'small',displayShot(base[0]).note)
 }
 const draw=()=>{
   label.textContent=say('逐镜讲稿与出处 · 约 ','Transcript and sources · ~')+steps.reduce((n,s)=>n+shotSeconds(s),0)+say(' 秒',' s')
   renderShots(list,steps)
   preview.textContent=steps.map(s=>[displayShot(s).title,s.kind!=='part'&&camera[s.axis||s.view],s.seconds&&s.seconds+say('秒','s')].filter(Boolean).join(' ')).join(' → ')
 }
 draw()
 const launch=add(box,'button',say('播放三维演示','Play in 3D'),()=>play(steps))
 launch.id='playPlan'
 add(box,'button',say('听语音导览','Play with narration'),()=>play(steps,true)).id='voicePlan'
 const buttons=[]
 function cancel(){
   job?.abort()
   job=null
   for(const b of buttons)b.disabled=false
 }
 async function arrange(provider,name){
   cancel()
   const controller=job=new AbortController()
   const keys=base.map(shotKey)
   for(const b of buttons)b.disabled=true
   steps=base;draw()
   state.textContent=name+' 正在编排，可随时播放'+fallback+'。'
   try{
     let shots
     if(provider==='byok'){
       shots=await runByokPlan({keys,signal:controller.signal})
     }else{
       const response=await fetch('/plan',{method:'POST',headers:{'X-Guanluo':document.body.dataset.models,'Content-Type':'application/json'},
         body:JSON.stringify({provider,keys,consent:true}),signal:controller.signal})
       if(!response.ok)throw Error('plan')
       const data=await response.json()
       shots=data.shots
     }
     if(controller.signal.aborted)return
     steps=checkedPlan(keys,shots);draw()
     state.textContent=name+' 已编排，确认分镜后播放。'
   }catch{
     if(!controller.signal.aborted)state.textContent=name+' 暂不可用或返回内容无效，已保留'+fallback+'。'
   }finally{if(job===controller)cancel()}
 }
 if(!enabled.some(Boolean)){
   if(cloud)add(box,'small','当前为图谱预设分镜。请在 DeepSeek 设置中配置密钥后重新提问。')
   return cancel
 }
 const details=add(box,'details','')
 box.insertBefore(details,sources)
 details.open=cloud
 add(details,'summary',cloud?'DeepSeek · 三维分镜':'可选模型编排')
 const state=add(details,'small','默认使用'+fallback+'。')
 state.setAttribute('role','status')
 if(enabled.includes('ollama')){
   add(details,'small','使用本机 Ollama 已安装的 GGUF 模型，只传候选镜头。')
   buttons.push(add(details,'button','用 Ollama 编排',()=>arrange('ollama','Ollama')))
 }
 if(enabled.includes('deepseek')){
   add(details,'small','点击即同意将候选镜头名称和顺序发给 DeepSeek，可能计费。不发送提问原文和聊天记录。')
   buttons.push(add(details,'button','同意并用 DeepSeek 编排',()=>arrange('deepseek','DeepSeek')))
 }
 if(enabled.includes('byok')){
   add(details,'small','点击即同意将候选镜头名称和顺序发给当前会话的自定义 API（BYOK），可能计费。不发送提问原文和聊天记录。')
   buttons.push(add(details,'button','同意并用自定义 API (BYOK) 编排',()=>arrange('byok','自定义 API (BYOK)')))
 }
 add(details,'button','恢复'+fallback,()=>{cancel();steps=base;draw();state.textContent='已恢复'+fallback+'。'})
 return cancel
}
