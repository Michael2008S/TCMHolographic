import {storySteps} from './extensionPacks.js'
import {lessonEdition,currentRow} from './lessonEdition.js'
import {encodeLesson} from './lessonWebm.js'
import {record} from './sceneMedia.js'
import {word} from './timeWords.js'

export const phaseAt=(row,time)=>Math.max(0,Math.min(1,(time-row.start)/(row.end-row.start)))

export function captionPage(lines,measure,t,limit=7){
 const wrapped=[]
 for(const text of lines.filter(Boolean)){
   let line=''
   for(const char of text){
     if(line&&measure(line+char)>668){wrapped.push(line);line=''}
     line+=char
   }
   wrapped.push(line)
 }
 const total=Math.max(1,Math.ceil(wrapped.length/limit))
 const index=Math.min(total-1,Math.floor(t*total))
 return {lines:wrapped.slice(index*limit,(index+1)*limit),index,total}
}

// Use the projector's fixed camera and a separate WebGL render target.
// Loading the next shot is excluded from the recording clock.
export async function lessonMovie(pack,lang,{play,player,visual}){
 const edition=lessonEdition(pack,lang),steps=storySteps(pack),w=(a,b)=>word(a,b,lang)
 const modal=document.createElement('dialog'),status=document.createElement('p'),cancel=document.createElement('button')
 const controller=new AbortController(),{signal}=controller
 cancel.textContent=w('取消制作','Cancel recording')
 cancel.onclick=modal.oncancel=()=>controller.abort()
 modal.append(status,cancel);document.body.append(modal);modal.showModal()
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=1080
 const ctx=canvas.getContext('2d')
 const models=steps.filter(s=>s.kind!=='reading')
 let view,index=-1,count=0,model=-1
 const reading=()=>steps[index]?.kind==='reading'
 const check=()=>{
   signal.throwIfAborted()
   if(document.hidden||model>=0&&(!player.paused||player.current!==models[model]))throw Error(w('画面已切换，请重新制作。','View changed. Restart recording.'))
 }
 const render=t=>{
   check()
   const row=edition.rows[index]
   if(reading()){
     ctx.fillStyle='#123d39';ctx.fillRect(0,0,720,720)
     ctx.fillStyle='#eccc99';ctx.font='26px system-ui'
     ctx.fillText(edition.title,34,74,650)
     ctx.fillRect(34,109,74,3)
     ctx.fillText(row.ref,34,650,650)
     ctx.font='40px serif';ctx.fillStyle='#fff8e9'
     const passage=captionPage(['「'+row.quote+'」'],s=>ctx.measureText(s).width,t,8)
     passage.lines.forEach((line,i)=>ctx.fillText(line,26,180+i*56,668))
   }else{
     player.preview(t)
     visual.render(performance.now(),true)
     ctx.fillStyle=view.useInk?'#faf6eb':'#10363b';ctx.fillRect(0,0,720,1080)
     ctx.save();ctx.translate(0,720);ctx.scale(1,-1);ctx.drawImage(view.frame(),0,0);ctx.restore()
   }
   ctx.fillStyle='#faf6eb';ctx.fillRect(0,720,720,360)
   ctx.font='22px system-ui'
   const page=captionPage([row.title,
     row.quote?'「'+row.quote+'」':'',row.ref,row.relation,
     (row.adapted?w('作者白话','Author reading'):w('导读','Reading'))+' · '+row.plain,
     row.guide?w('编者说明','Editorial guide')+' · '+row.guide:'',row.note?row.noteLabel+' · '+row.note:''],text=>ctx.measureText(text).width,t)
   ctx.fillStyle='#914126'
   ctx.fillText((index+1)+' / '+steps.length+' · '+row.key+' · '+row.pending+'  '+(page.index+1)+'/'+page.total,26,749,668)
   ctx.fillStyle='#163d39'
   page.lines.forEach((line,i)=>ctx.fillText(line,26,785+i*32))
   ctx.font='17px system-ui'
   ;[edition.by,...row.credits].forEach((credit,i)=>ctx.fillText(credit,26,1010+i*27,668))
   count++
 }
 const advance=async()=>{
   view?.dispose();view=null
   index++;count=0
   status.textContent=w('准备镜头 ','Preparing shot ')+(index+1)
   if(reading())return render(0)
   model++
   if(!model)play(models,false,true,null,lang)
   else player.jump(model)
   const deadline=performance.now()+9000
   do{
     await new Promise(resolve=>setTimeout(resolve,40))
     check()
     if(performance.now()>deadline)throw Error(w('模型加载超时','Model timeout'))
   }while(!visual.captureReady())
   view=visual.lens(720,720)
   render(0)
 }
 const card={canvas,advance,transition(t){
   if(currentRow(edition,t).number===index+1)return false
   if(count<6)throw Error(w('可用帧数不足','Insufficient frames'))
   render(1)
   return true
 },paint(t=0){render(phaseAt(edition.rows[index],t*edition.seconds))}}
 try{
   await advance()
   const progress=t=>{status.textContent=(index+1)+' / '+steps.length+' · '+Math.round(t*100)+'%'}
   const blob=await encodeLesson(card,signal,progress,edition.seconds)??await record(card,signal,progress,edition.seconds)
   check()
   if(index!==steps.length-1||count<6)throw Error(w('镜头不完整','Incomplete shots'))
   const a=document.createElement('a')
   a.download=pack.id+'-3d.'+(blob.type.startsWith('video/mp4')?'mp4':'webm')
   a.href=URL.createObjectURL(blob);a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }finally{
   controller.abort();view?.dispose();modal.close();modal.remove()
   if(model>=0)player.stop()
   canvas.width=canvas.height=1
 }
}
