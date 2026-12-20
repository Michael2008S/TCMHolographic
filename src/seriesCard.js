import {usesZa,zaNotice} from './zaParts.js'
import {describeShare,parseScene} from './shareLink.js'
import {shareTarget} from './shareTarget.js'
import {createCard,cardCopy} from './mediaCard.js'
import {cues,title} from './storyboard.js'
import {drawQr} from './localQr.js'

const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const frameCount=25
// Each shot is rebuilt from a standalone public link. No author, notes,
// private prompt, theme name, optional layers or previous scene are copied.
export function seriesShots(steps){
 if(!Array.isArray(steps)||steps.length<2||steps.length>6)return []
 return steps.map((step,index)=>{
   const item=describeShare({kind:'projection',plan:{steps:[step],index:0,t:step.kind==='fork'?.84:.5,extra:[]}})
   const s=item&&parseScene(item.hash)
   if(!s||s.kind!=='shot')throw Error('分镜不在公开目录中。')
   const clean=s.steps[0]
   return {index,hash:item.hash,label:title(clean),script:cues(clean),copy:cardCopy(item.hash)}
 })
}
export function pickSeries(steps,selected){
 const list=seriesShots(steps)
 if(!Array.isArray(selected)||selected.length<2||!selected.every((n,i)=>Number.isInteger(n)&&list[n]&&(!i||n>selected[i-1])))throw Error('请按顺序选择至少两个公开镜头。')
 return selected.map(i=>list[i])
}
const aborted=()=>new DOMException('已取消制作','AbortError')
function next(signal){
 return new Promise((resolve,reject)=>{
   if(signal.aborted)return reject(aborted())
   const stop=()=>{cancelAnimationFrame(id);reject(aborted())}
   const id=requestAnimationFrame(()=>{signal.removeEventListener('abort',stop);resolve()})
   signal.addEventListener('abort',stop,{once:true})
 })
}
async function waitForCamera(session,signal){
 const start=performance.now()
 do{
   await next(signal)
   if(!session.ready()&&performance.now()-start>18000)throw Error('画面载入超时，请修复缓存后重试。')
 }while(!session.ready())
}
export async function renderSeries(source,selected,signal,progress,policy){
 const shots=pickSeries(source.steps(),selected)
 const session=source.begin()
 let finished=false,ink=false
 const restore=()=>{if(!finished){finished=true;session.restore()}}
 signal.addEventListener('abort',restore,{once:true})
 try{
   await waitForCamera(session,signal)
   session.remember()
   for(const [i,shot] of shots.entries()){
     if(signal.aborted)throw aborted()
     session.jump(shot.index)
     await waitForCamera(session,signal)
     shot.target=shareTarget(shot.hash,policy)
     const link=shot.target.url
     const card=createCard(session.lens,shot,link,576,'book',shot.target.caption)
     try{
       ink=card.ink
       shot.images=[]
       shot.qr=drawQr(document.createElement('canvas'),link,252).toDataURL()
       for(let f=0;f<frameCount;f++){
         await next(signal)
         const t=f/(frameCount-1)
         session.position(t)
         card.paint(t,true)
         const jpeg=card.canvas.toDataURL('image/jpeg',.84)
         if(!jpeg.startsWith('data:image/jpeg;base64,'))throw Error('图卡渲染失败，请降低画质后重试。')
         shot.images.push(jpeg)
         progress((i+(f+1)/frameCount)/shots.length)
       }
     }finally{card.dispose()}
   }
   return seriesDocument(shots,ink)
 }finally{signal.removeEventListener('abort',restore);restore()}
}

function seriesDocument(shots,ink){
 const cards=shots.map(({label,hash,copy,qr,script,target},i)=>{
   const refs=copy.refs.map(r=>'<p><b>'+escape(r.type)+'</b> · '+(r.url?.startsWith('https://')?'<a href="'+escape(r.url)+'" target="_blank" rel="noopener noreferrer">'+escape(r.label)+' ↗</a>':escape(r.label))+'</p>').join('')
   const captions=script.map(([t,text])=>'<p class="cue" data-time="'+t+'" hidden>'+escape(text)+'</p>').join('')
   return '<article '+(i?'hidden':'')+'><h2>'+escape(label)+'</h2><div class="words">'+captions+'</div><details><summary>资料与依据 · '+escape(copy.review)+'</summary>'+refs+'</details><footer><img src="'+qr+'" alt="此镜头的二维码"><div><a href="'+escape(target.url)+'" rel="noopener noreferrer" target="_blank">'+escape(target.caption)+' ↗</a><small>同版图谱可粘贴镜头编号</small><code>'+escape(hash)+'</code></div></footer></article>'
 }).join('')
 // Only locally encoded JPEG frames enter the script. All descriptive text
 // and all links above are escaped and remain outside executable source.
 const frames=JSON.stringify(shots.map(s=>s.images)).replaceAll('<','\\u003c')
 const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>观络 · 连续知识卡</title>
 <style>*{box-sizing:border-box}[hidden]{display:none!important}body{margin:0;font:16px/1.65 system-ui;${ink?'background:#eee6d5;color:#1a3736;--a:#8f3b26;--panel:#fff9ef':'background:#07161e;color:#edf9f7;--a:#8ee6d3;--panel:#102830'}}main{max-width:650px;margin:auto;padding:16px}header,nav,footer{display:flex;gap:9px;align-items:center}header,nav{justify-content:space-between}header{font-size:14px;color:var(--a)}#picture{display:block;width:100%;max-height:54dvh;object-fit:contain;border-radius:16px;margin:10px auto}button,input,a,summary{font:inherit;cursor:pointer;accent-color:var(--a);color:var(--a)}button{border:1px solid #87b6ad88;border-radius:12px;background:transparent;padding:5px 12px;min-height:44px}button:disabled{opacity:.44}#play{background:var(--a);color:var(--panel);border:none;flex:1}input{width:100%;height:30px;margin:0}article{background:var(--panel);padding:14px 18px;border-radius:16px;margin:10px 0}h2{font:600 21px/1.5 serif;margin:0}p{margin:6px 0;overflow-wrap:anywhere}.words{min-height:3.3em}footer img{width:min(21vw,92px);border-radius:7px}footer{overflow-wrap:anywhere;font-size:14px;margin-top:15px}details{font-size:14px}summary{min-height:38px;padding-top:6px}small{opacity:.85;display:block}#all{display:flex;gap:5px;flex-wrap:wrap}#all button{font-size:14px;padding:6px 10px}#all [aria-current=true]{border-color:var(--a);background:var(--panel)}</style>
 <main><header><b>观络　/　连续知识卡</b><span>待审科普</span></header>
 <img id="picture" alt="三维讲解"><nav><button id="prev">上一镜</button><button id="play">连续播放</button><button id="next">下一镜</button></nav>
 <input id="timeline" type="range" min="0" value="0" aria-label="画面进度">
 <div id="all">${shots.map((s,i)=>'<button aria-label="'+escape(s.label)+'">'+(i+1)+'</button>').join('')}</div>
 ${cards}<small>离线可播放、拖动与查看资料。打开图谱及来源需联网和兼容版本。模型、位置与动画仅供科普，不能用于诊疗或针刺定位。</small>
 <small>BodyParts3D © The Database Center for Life Science · CC BY 4.0 · 简化与配准。体表 MakeHuman，经穴编号 GB/T 12346—2021。${shots.some(s=>usesZa(s.copy))?zaNotice:''}</small></main>
 <script>
 const frames=${frames},$=id=>document.getElementById(id),buttons=[...$('all').children],cards=[...document.querySelectorAll('article')]
 const count=frames[0].length,last=frames.length*count-1,slider=$('timeline')
 slider.max=last
 let current=-1,position=0,timer
 function paint(n){
   position=Math.max(0,Math.min(n,last))
   const i=Math.floor(position/count),f=position%count
   if(current!==i){
     current=i
     cards.forEach((el,j)=>{el.hidden=i!==j;buttons[j].setAttribute('aria-current',String(j===i))})
     $('prev').disabled=i===0;$('next').disabled=i===cards.length-1
     $('picture').alt=cards[i].querySelector('h2').textContent
   }
   const cues=[...cards[i].querySelectorAll('.cue')]
   const cue=cues.filter(el=>+el.dataset.time<=f/(count-1)).pop()
   cues.forEach(el=>el.hidden=el!==cue)
   $('picture').src=frames[i][f];slider.value=position
   slider.setAttribute('aria-valuetext','第 '+(i+1)+' 镜，共 '+cards.length+' 镜')
 }
 function pause(){clearInterval(timer);timer=null;$('play').textContent=position===last?'从头播放':'连续播放'}
 function seek(n){paint(n);pause()}
 $('play').onclick=()=>{
   if(timer)return pause()
   if(position===last)paint(0)
   $('play').textContent='暂停'
   timer=setInterval(()=>{paint(position+1);if(position===last)pause()},180)
 }
 buttons.forEach((b,i)=>b.onclick=()=>seek(i*count))
 $('prev').onclick=()=>seek((current-1)*count)
 $('next').onclick=()=>seek((current+1)*count)
 slider.oninput=()=>seek(+slider.value)
 for(const el of document.querySelectorAll('summary'))el.onclick=pause
 document.addEventListener('visibilitychange',pause);window.addEventListener('pagehide',pause)
 paint(0)
 </script></html>`
 return new Blob([html],{type:'text/html;charset=utf-8'})
}
