import {seriesShots,renderSeries} from './seriesCard.js'
import {makeFlipbook} from './knowledgeCard.js'
import {appendReference} from './shotEvidence.js'
import {createCard,cardCopy} from './mediaCard.js'

const $=id=>document.getElementById(id)
const cancel=()=>new DOMException('已取消制作','AbortError')
const availableFormats=['video/mp4;codecs=avc1.42E01F','video/webm;codecs=vp8','video/webm','video/mp4']
function supported(){
 if(!globalThis.MediaRecorder?.isTypeSupported||!HTMLCanvasElement.prototype.captureStream)return []
 return availableFormats.filter(m=>MediaRecorder.isTypeSupported(m))
}
export function photo(card){
 card.paint()
 return new Promise((resolve,reject)=>card.canvas.toBlob(blob=>blob?.size?resolve(blob):reject(Error('无法保存图片，请关闭其他窗口后重试。')),'image/png'))
}

export async function record(card,signal,progress,seconds){
 const formats=supported()
 if(!formats.length)throw Error('当前浏览器不支持视频导出，请改用海报。')
 card.paint()
 const stream=card.canvas.captureStream(24)
 let recorder,frame,timeout,error
 try{
   for(const mimeType of formats){
     try{recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:4800000});break}catch{}
   }
   if(!recorder)throw Error('无法启用本机视频编码，请改用海报。')
   const parts=[]
   return await new Promise((resolve,reject)=>{
     let start,last=-Infinity,count=0,done=false
     function finish(reason){
       if(done)return
       done=true;error=reason
       cancelAnimationFrame(frame)
       if(recorder.state!=='inactive')recorder.stop()
       if(reason)reject(reason)
     }
     const stop=()=>finish(cancel())
     const track=stream.getVideoTracks()[0]
     // Canvas recording is asynchronous. Submit a final frame before pausing or stopping.
     const flush=async()=>{
       track.requestFrame?.()
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
     }
     const draw=async now=>{
       if(done)return
       if(signal.aborted||document.hidden)return stop()
       start??=now
       const t=Math.min(1,(now-start)/(seconds*1000))
       if(now-last>=1000/24||t>=1){
         try{
           if(card.transition?.(t)){
             const before=performance.now()
             await flush()
             if(done)return
             recorder.pause()
             await card.advance()
             if(done)return
             if(signal.aborted||document.hidden)return stop()
             recorder.resume()
             start+=performance.now()-before
             track.requestFrame?.()
           }
           card.paint(t,true)
           progress(t)
           last=now;count++
         }catch(e){return finish(e)}
       }
       if(t>=1){
         if(count<6)return finish(Error('当前设备生成的帧数太少，请改用海报。'))
         await flush()
         return finish()
       }
       frame=requestAnimationFrame(draw)
     }
     recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
     recorder.onerror=()=>finish(Error('本机视频编码中断，请改用海报。'))
     recorder.onstop=()=>{
       if(error||signal.aborted)return reject(error||cancel())
       if(!done||!parts.length)return reject(Error('短视频未能完整生成。'))
       resolve(new Blob(parts,{type:recorder.mimeType||parts[0].type}))
     }
     signal.addEventListener('abort',stop,{once:true})
     timeout=setTimeout(()=>{
       const problem=Error('短视频生成超时，请重试或改用海报。')
       finish(problem)
       reject(problem)
     },Math.max(30000,(seconds+10+(card.transition?60:0))*1000))
     recorder.onstart=()=>{if(!done)frame=requestAnimationFrame(draw)}
     recorder.start()
     track.requestFrame?.()
   })
 }finally{
   clearTimeout(timeout)
   cancelAnimationFrame(frame)
   if(recorder&&recorder.state!=='inactive')recorder.stop()
   for(const track of stream.getTracks())track.stop()
 }
}

export function setupMedia({lens,getItem,getTarget,policy,series}){
 const root=$('sceneMedia'),panel=$('mediaOutput'),status=$('mediaStatus')
 const poster=$('makePoster'),video=$('makeVideo'),save=$('saveMedia'),stop=$('cancelMedia')
 const image=$('posterView'),movie=$('movieView'),bar=$('recordBar')
 const book=$('makeBook'),portrait=$('makePortrait')
 // Mount the isolated document only while an interactive card is visible.
 const reader=$('bookTemplate').content.firstElementChild.cloneNode()
 const formats=supported()
 const choose=$('seriesOptions'),multi=$('makeSeries'),all=$('selectSeries')
 const selected=()=>[...$('seriesChoices').querySelectorAll('input:checked')].map(c=>+c.value)
 function chooseSeries(enabled){
   choose.open=false;choose.hidden=true
   const holder=$('seriesChoices')
   holder.replaceChildren()
   if(!enabled||!series)return
   let shots
   try{shots=seriesShots(series.steps())}catch{return}
   if(!shots.length)return
   choose.hidden=false
   for(const shot of shots){
     const row=document.createElement('label'),c=document.createElement('input')
     c.type='checkbox';c.value=shot.index;c.onchange=selectionChanged
     row.append(c,(shot.index+1)+'　'+shot.label)
     holder.append(row)
   }
   busy(false)
   return shots
 }
 all.onclick=()=>{
   const checks=choose.querySelectorAll('input'),on=selected().length!==checks.length
   for(const c of checks)c.checked=on
   selectionChanged()
 }
 function selectionChanged(){
   if(outputSeries)reset()
   else busy(false)
 }
 function busy(active){
   const count=selected().length
   all.disabled=active
   all.textContent=count&&count===choose.querySelectorAll('input').length?'取消全选':'全选镜头'
   multi.disabled=active||count<2
   multi.textContent=count?'制作连续卡 · '+count+' 镜':'制作连续卡'
   for(const c of choose.querySelectorAll('input'))c.disabled=active
   poster.disabled=book.disabled=active
   video.disabled=portrait.disabled=active||!formats.length
 }
 let job,fileUrl,outputSeries=false
 busy(false)
 const hint=formats.length?'海报为 1080 × 1440。互动卡可离线转动视角。竖屏片为 9∶16，含三段字幕。仅渲染模型，无声。':'当前浏览器不支持本机视频编码，仍可生成高清海报。'
 function reset(){
   job?.abort();job=null;outputSeries=false
   panel.hidden=stop.hidden=bar.hidden=true
   reader.remove();reader.removeAttribute('src')
   image.removeAttribute('src')
   if(movie.hasAttribute('src')){movie.pause();movie.removeAttribute('src');movie.load()}
   save.removeAttribute('href')
   if(fileUrl){URL.revokeObjectURL(fileUrl);fileUrl=null}
   busy(false)
   status.textContent=hint
   const item=getItem(),proof=$('mediaProof')
   proof.open=false;proof.replaceChildren()
   if(item&&!item.linkOnly){
     const copy=cardCopy(item.hash)
     const label=document.createElement('summary')
     label.textContent='核对导出资料 · '+(copy.review||'待复核')
     proof.append(label)
     for(const ref of copy.refs)appendReference(proof,ref)
   }
 }
 async function make(layout){
   const multiple=layout==='series',tall=layout==='portrait',flip=layout==='book'||multiple,animated=tall||layout==='video'
   reset()
   const item=getItem()
   if(!item)return
   const token=job=new AbortController()
   const signal=token.signal
   busy(true)
   stop.hidden=false
   bar.hidden=!animated&&!flip;bar.value=0
   status.textContent=multiple?'正在逐镜渲染，请保持页面可见…':flip?'正在生成 19 个观察角度…':animated?'正在渲染三维短视频，请保持本页可见…':'正在渲染高清海报…'
   root.scrollIntoView({block:'nearest'})
   let card
   try{
     await new Promise(resolve=>requestAnimationFrame(resolve))
     if(signal.aborted)return
     const target=getTarget()
     if(!multiple)card=createCard(lens,item,target.url,flip||animated?720:1080,layout,target.caption)
     const progress=t=>{bar.value=t}
     const blob=multiple?await renderSeries(series,selected(),signal,progress,policy()):flip?await makeFlipbook(card,target,signal,progress):animated?await record(card,signal,progress,tall?12:6):await photo(card)
     if(signal.aborted)return
     const ext=flip?'html':animated?(blob.type.startsWith('video/mp4')?'mp4':'webm'):'png'
     outputSeries=multiple
     fileUrl=URL.createObjectURL(blob)
     image.alt='科普海报 · '+item.label
     image.hidden=animated||flip;movie.hidden=!animated
     movie.style.aspectRatio=tall?'9/16':'3/4'
     const preview=flip?reader:animated?movie:image
     preview.src=fileUrl
     if(flip){reader.title=multiple?'连续知识卡预览':'互动知识卡预览';panel.prepend(reader)}
     save.href=fileUrl
     save.download=multiple?'观络-连续知识卡.html':'观络-'+item.label.replace(/[^a-zA-Z0-9+\u3400-\u9fff]/g,'').slice(0,34)+'.'+ext
     save.textContent='保存 '+ext.toUpperCase()
     panel.hidden=false
     status.textContent=(multiple?'连续知识卡 · '+selected().length+' 镜 · HTML':flip?'互动图卡 · 19 个角度 · HTML':tall?'720 × 1280 · 12 秒 · 竖屏':animated?'720 × 960 · 6 秒 · 无声':'1080 × 1440 · 高清海报')+' · '+(blob.size/1048576).toFixed(2)+' MiB'
     panel.scrollIntoView({block:'nearest'})
   }catch(e){
     if(!signal.aborted)status.textContent=e.name==='AbortError'?'已取消制作。':e.message||'制作失败，请重试。'
   }finally{
     card?.dispose()
     if(token===job){
       job=null;busy(false)
       stop.hidden=bar.hidden=true
     }
   }
 }
 function abort(){
   if(!job)return
   reset()
   status.textContent='制作已取消，没有生成或下载文件。'
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)abort()})
 window.addEventListener('pagehide',reset)
 $('atlas').addEventListener('webglcontextlost',abort)
 stop.onclick=abort
 poster.onclick=()=>make('standard')
 video.onclick=()=>make('video')
 book.onclick=()=>make('book')
 portrait.onclick=()=>make('portrait')
 multi.onclick=()=>make('series')
 return {reset,chooseSeries}
}
