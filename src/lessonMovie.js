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
export function chapterEdition(parts,lang){
 if(!parts.length||parts.length>3)throw Error('请核对章数')
 const first=lessonEdition(parts[0],lang),rows=[]
 let seconds=0
 for(const [i,part] of parts.entries()){
   const edition=i?lessonEdition(part,lang):first
   if(part.source!==parts[0].source||edition.by!==first.by)throw Error('请核对署名与来源')
   for(const r of edition.rows)rows.push({...r,chapter:i+1,number:rows.length+1,start:seconds+r.start,end:seconds+r.end})
   seconds+=edition.seconds
 }
 return {...first,rows,seconds}
}
export async function lessonMovie(pack,lang,{play,player,visual},{preview=false,position=0,save}={}){
 const parts=Array.isArray(pack)?pack:[pack]
 const edition=chapterEdition(parts,lang),steps=parts.flatMap(p=>storySteps(p)),w=(a,b)=>word(a,b,lang)
 const modal=document.createElement('dialog'),status=document.createElement('p'),cancel=document.createElement('button')
 const controller=new AbortController(),{signal}=controller
 cancel.textContent=preview?w('返回编辑','Back to editor'):w('取消制作','Cancel recording')
 if(preview)modal.id='lessonRehearsal'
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
   if(!preview&&document.hidden||model>=0&&(!player.paused||player.current!==models[model]))throw Error(w('画面已切换，请重新制作。','View changed. Restart recording.'))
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
 const advance=async(next=index+1)=>{
   view?.dispose();view=null
   index=next;count=0
   status.textContent=w('准备镜头 ','Preparing shot ')+(index+1)
   if(reading())return render(0)
   const first=model<0
   model=models.indexOf(steps[index])
   if(first)play(models,false,true,null,lang,model)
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
   const start=preview&&Number.isFinite(position)&&position>0&&position<edition.seconds?position:0
   await advance(currentRow(edition,start/edition.seconds).number-1)
   const progress=t=>{status.textContent=(index+1)+' / '+steps.length+' · '+Math.round(t*100)+'%'}
   if(preview){
     canvas.style.cssText='display:block;max-width:80vw;max-height:60vh;margin:auto'
     const pause=document.createElement('button'),choose=document.createElement('select'),seek=document.createElement('input')
     choose.style.maxWidth='70vw'
     choose.setAttribute('aria-label',w('预演镜头','Preview shot'))
     for(const row of edition.rows)choose.add(new Option((parts.length>1?w('第 '+row.chapter+' 章 · ','Ch '+row.chapter+' · '):'')+row.number+' · '+row.start+'s – '+row.end+'s · '+row.title,String(row.number-1)))
     seek.type='range';seek.min='0';seek.max=String(edition.seconds);seek.step='.01'
     seek.setAttribute('aria-label',w('预演秒数','Preview seconds'))
     modal.prepend(canvas,choose,pause,seek)
     let time=start,paused=false,stamp,seekTo
     if(save){
       const mark=document.createElement('button')
       mark.textContent=w('记下整课进度','Bookmark series')
       mark.onclick=()=>{
         toggle(true)
         try{save(time);status.textContent=w('已记下','Saved')+' · '+time.toFixed(1)+'s'}
         catch{status.textContent=w('保存失败','Save failed')}
       }
       modal.append(mark)
     }
     const toggle=v=>{paused=v;stamp=null;pause.textContent=v?w('继续','Resume'):w('暂停','Pause')}
     toggle(false)
     pause.onclick=()=>{if(time>=edition.seconds)seekTo=0;toggle(!paused)}
     choose.onchange=()=>{seekTo=edition.rows[+choose.value].start;toggle(true)}
     seek.oninput=()=>{seekTo=+seek.value;toggle(true)}
     document.addEventListener('visibilitychange',()=>toggle(true),{signal})
     while(!signal.aborted){
       await new Promise(resolve=>setTimeout(resolve,40))
       if(signal.aborted)break
       if(document.hidden)continue
       if(paused&&seekTo==null)continue
       const now=performance.now()
       time=seekTo??Math.min(edition.seconds,time+(stamp==null?0:Math.min(.25,(now-stamp)/1000)))
       seekTo=undefined;stamp=now
       const row=currentRow(edition,time/edition.seconds)
       if(row.number!==index+1){
         await advance(row.number-1)
         stamp=null
       }
       render(phaseAt(row,time))
       choose.value=String(index);seek.value=String(time)
       status.textContent=edition.lang+' · '+time.toFixed(1)+' / '+edition.seconds+'s · '+row.key+' · '+edition.by
       if(time>=edition.seconds)toggle(true)
     }
     return
   }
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
