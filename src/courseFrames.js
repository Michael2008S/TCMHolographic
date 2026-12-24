import {observationRows} from './courseSpace.js'
import {lessonPose} from './motionLesson.js'
import {word} from './timeWords.js'

export function framePair(lesson,at){
 const s=lesson.steps[at],motion=lesson.kind==='motion'
 if(!s||!motion&&!s.quote)return
 const w=(a,b)=>word(a,b,lesson.lang)
 const rows=observationRows(lesson,s)
 const other=at===lesson.steps.length-1?at-1:at+1
 const frames=motion?[at,other].map(i=>({angle:0,position:i,label:lesson.steps[i].label})):
   [{angle:0,label:w('当前腕侧','Current wrist view')},{angle:Math.PI,label:w('反向观察','Opposite view')}]
 return {frames,details:[lesson.id+' · '+(lesson.side||''),...s.models,...s.sources.map(r=>r.label+' '+r.url),
   ...rows.map(r=>r.id+' · '+r.label+' · '+r.detail),
   w('课堂画面供检查遮挡，固定视线编号是另列资料，不能从截图推断接触、深度或临床结论。专业意见待填。','Inspect occlusion only. Ray IDs refer to separate observations. No inference of depth, contact or clinical conclusions. Professional review pending.')]}
}
export function compareFrames(panel,lesson,index,{pause,ready,lens,pose,current,view:camera}){
 const pair=framePair(lesson,index)
 if(!pair)return
 const w=(a,b)=>word(a,b,lesson.lang)
 const b=document.createElement('button'),out=document.createElement('div')
 b.id='courseFrames'
 b.textContent=w('定格对照与留档','Capture paired views')
 panel.append(b,out)
 b.onclick=()=>{
   pause();out.replaceChildren()
   const saved=current()
   let view
   try{
     if(!ready())throw Error(w('镜头就绪后再试','Wait for the camera'))
     view=lens(640,480)
     const canvas=document.createElement('canvas')
     canvas.width=1280;canvas.height=550;canvas.style.width='100%'
     const ctx=canvas.getContext('2d')
     ctx.fillStyle=view.useInk?'#faf6eb':'#10363b';ctx.fillRect(0,0,1280,550)
     ctx.fillStyle=view.useInk?'#163d39':'#faf6eb';ctx.font='23px system-ui'
     for(const [i,frame] of pair.frames.entries()){
       if(frame.position!=null)pose(lessonPose(lesson,frame.position))
       ctx.save();ctx.translate(i*640,480);ctx.scale(1,-1)
       ctx.drawImage(view.frame(frame.angle),0,0);ctx.restore()
       ctx.fillText(frame.label,18+i*640,524,600)
     }
     const file=document.createElement('article')
     file.append(canvas)
     for(const text of [...pair.details,
       w('构建','Build')+' · '+document.querySelector('meta[name=guanluo-build]')?.content,
       w('原进度','Original position')+' · '+saved,
       w('拍摄机位','Camera')+' · '+JSON.stringify(camera?.()),
       w('遮挡、可见标志、复核意见 · 待填','Occlusion, landmarks, review · pending')]){
       const p=document.createElement('p')
       p.textContent=text;file.append(p)
     }
     const image=document.createElement('img')
     image.src=canvas.toDataURL();image.style.maxWidth='100%'
     canvas.replaceWith(image)
     const save=document.createElement('a')
     save.textContent=w('保存对照与来源','Save views and sources')
     save.download=lesson.id+'-'+(index+1)+'.html'
     save.href='data:text/html;charset=utf-8,'+encodeURIComponent('<!doctype html><meta charset="utf-8"><title>观络</title>'+file.outerHTML)
     out.append(file,save)
   }catch(e){out.textContent=e.message}
   finally{
     view?.dispose()
     if(lesson.kind==='motion')pose(lessonPose(lesson,saved))
   }
 }
}
