import {word} from './timeWords.js'
import {versePair} from './verseCatalog.js'
import {wristHash,parseWrist,wristHint,wristTarget} from './wristLink.js'
import {bridgeLesson} from './bridgeLesson.js'
import {drawQr} from './localQr.js'
import {photo,record} from './sceneMedia.js'

// The only text input is a validated public step. The lens renders the
// model into its own target. Never read the screen, form fields or audio.
export function wristContent(code,lang,mode='step'){
 const place=parseWrist(code)
 if(!place)throw Error('无效的腕后编号')
 const lesson=bridgeLesson(place.side,lang,place.reverse)
 const step=lesson.steps[place.step]
 const lines=versePair(0,lang).lines.map(({reading:r,plain})=>({quote:r.line,plain,source:r.heading+' · '+r.start}))
 const w=(a,b)=>word(a,b,lang)
 const scan=mode==='step'&&place.companion!=null?w('扫码回到双幅 · 4.24.1+','Reopen both · 4.24.1+'):
   mode==='single'||mode==='step'?w('扫码回到本幅 · 4.15+','Reopen step · 4.15+'):
   mode==='group'?w('扫码读两句 · 4.13+','Read both lines · 4.13+'):
   mode==='first'?w('扫码读第一句 · 大指','First line · thumb'):w('扫码读第二句 · 次指','Second line · index finger')
 return {code,url:wristTarget(place,mode),scan,label:wristHint(place,'step',lang).label,paired:place.companion!=null,
   title:step.label,description:step.text,source:step.sources.map(s=>s.label).join(' / '),lines}
}

function wristCanvas(content,lang,lens){
 const w=(a,b)=>word(a,b,lang)
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1620
 const ctx=canvas.getContext('2d'),qr=document.createElement('canvas')
 drawQr(qr,content.url,252)
 const view=lens(960,650)
 function line(text,x,y,size,width=960,color='#163f3b'){
   ctx.fillStyle=color;ctx.font=size+'px system-ui';ctx.fillText(text,x,y,width)
 }
 function paint(t=0,video=false){
   ctx.fillStyle='#faf6eb';ctx.fillRect(0,0,1080,1620)
   line(w('观络　/　观察中医的文化脉络','Guanluo  /  Reading the classics'),60,64,30)
   line(content.title,60,137,52,890)
   line(content.label,60,190,30)
   const frame=view.frame(video ? 0.21*Math.sin(2*Math.PI*t):0)
   ctx.fillStyle=view.useInk?'#f5eddf':'#10363b';ctx.fillRect(60,225,960,650)
   ctx.save();ctx.translate(60,875);ctx.scale(1,-1);ctx.drawImage(frame,0,0);ctx.restore()
   line(content.description,60,925,28)
   content.lines.forEach((r,i)=>{
     const top=957+i*147
     ctx.fillStyle=video&&i===Number(t>=.5)?'#ffe1aa':'#fff'
     ctx.fillRect(60,top,960,132)
     line('「'+r.quote+'」',76,top+50,39,620)
     line(r.source,710,top+48,23,290)
     line(r.plain,84,top+100,28,910)
   })
   line(w('《灵枢·经脉第十》 · 观络整理稿','Lingshu · Jingmai 10 · Guanluo text'),60,1310,30,655)
   line(content.source,60,1362,24,655)
   line(w('颜色与路线为编者示意，位置及译注待核。','Editorial diagram. Locations and notes pending review.'),60,1424,24,655)
   line(content.scan,60,1489,32,655)
   line(content.code,60,1548,25,655)
   ctx.drawImage(qr,760,1295,252,252)
   if(video){ctx.fillStyle='#bd7430';ctx.fillRect(0,1606,1080*t,14)}
 }
 return {canvas,paint,dispose:()=>view.dispose()}
}

export function mountWristMedia({add,status,place,lang,lens,publicMode}){
 const w=(a,b)=>word(a,b,lang)
 let task
 const poster=add('button',w('本幅三维海报','3D poster'),'wristPoster',()=>render(false))
 const label=w('导出三维短片 · 无声','Silent 3D clip')
 const movie=add('button',label,'wristMovie',()=>render(true))
 add('small',w('仅使用三维模型和公开讲稿。扫码按目录重开，手动转角不随链接保存。','Public model and text only. QR restores the catalogue view without manual camera edits.'))
 async function render(video){
   if(task){task.abort();return}
   task=new AbortController()
   const {signal}=task
   poster.disabled=true;movie.disabled=!video
   if(video)movie.textContent=w('取消短片','Cancel clip')
   let card
   try{
     const content=wristContent(wristHash(place),lang,publicMode())
     card=wristCanvas(content,lang,lens)
     const blob=video?await record(card,signal,t=>{
       if(!movie.isConnected)task.abort()
       status.textContent=Math.round(t*100)+'%'
     },8):await photo(card)
     if(signal.aborted||!movie.isConnected)return
     const a=document.createElement('a')
     a.download='guanluo-wrist-'+place.side+'-'+(place.step+1)+(video?(blob.type.startsWith('video/mp4')?'.mp4':'.webm'):'.png')
     a.href=URL.createObjectURL(blob)
     try{a.click()}finally{setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
     status.textContent=w('已生成，查看下载。','Ready. Check downloads. ')+content.scan
   }catch(e){
     status.textContent=e.name==='AbortError'?w('已取消','Cancelled'):w('请等待镜头稳定后重试，或下载离线读本。','Wait for the model, or download the reader.')
   }finally{
     card?.dispose();task=null;poster.disabled=movie.disabled=false;movie.textContent=label
   }
 }
}
