import {publicDestination} from './receiverPolicy.js'
import {publicAtlas} from './shareLink.js'
import {wristHash,parseWrist,wristTarget,wristHint} from './wristLink.js'
import {stopCode,parseStop} from './courseStop.js'
import {motionLesson} from './motionLesson.js'
import {bridgeLesson} from './bridgeLesson.js'
import {wristGlosses} from './wristGuide.js'
import {verseQr} from './verseSheet.js'
import {word} from './timeWords.js'
import {downloadText} from './storySheet.js'

const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const link=(url,label)=>'<a rel="noreferrer" href="'+safe(url)+'">'+safe(label)+' ↗</a>'
// The player has no inputs, persistence, remote scripts or automatic playback.
function reader(){
 const pages=[...document.querySelectorAll('article')]
 const bar=document.querySelector('nav'),[prev,play,next,all]=bar.querySelectorAll('button')
 let at=0,timer
 function stop(){
   clearInterval(timer);timer=null
   play.textContent=play.dataset.start
 }
 function show(n){
   at=(n+pages.length)%pages.length
   pages.forEach((page,i)=>{page.hidden=i!==at})
   bar.querySelector('output').textContent=(at+1)+' / '+pages.length
 }
 for(const button of document.querySelectorAll('[data-send]'))button.onclick=async()=>{
   stop()
   const url=button.dataset.send
   try{
     if(button.hasAttribute('data-copy'))await navigator.clipboard.writeText(url)
     else await navigator.share({url})
     button.textContent=button.dataset.done
   }catch(e){if(e.name!=='AbortError')button.textContent=button.dataset.fallback}
 }
 prev.onclick=()=>{stop();show(at-1)}
 next.onclick=()=>{stop();show(at+1)}
 all.onclick=()=>{
   stop()
   pages.forEach(page=>{page.hidden=false})
   bar.querySelector('output').textContent=''
 }
 play.onclick=()=>{
   if(timer)return stop()
   show(at)
   play.textContent=play.dataset.pause
   timer=setInterval(()=>show(at+1),6000)
 }
 document.addEventListener('visibilitychange',stop)
 bar.hidden=false;show(0)
}
export function diagram(phase,n,count,kind){
 if(kind==='cage'||kind==='pulmonary'){
   const inhale=phase==='inhale'
   const shape=kind==='cage'?'<path d="M46 15V83 M254 15V83" stroke="#cfb58e" stroke-width="6"/><path fill="none" stroke="#a7462c" stroke-width="7" d="M46 84 Q150 '+(inhale?'15':'-42')+' 254 84"/>':
     '<path fill="#e6c18b" stroke="#975528" stroke-width="3" d="M80 80Q80 16 140 12Q'+(inhale?'243 3 244 87':'202 8 206 76')+'  L80 80Z"/>'
   return '<svg viewBox="0 0 300 100" aria-hidden="true"><path d="M15 50H285" stroke="#808080" stroke-dasharray="3 4"/>'+shape+'</svg>'
 }
 const open=phase==='fill'
 const drawing=phase?
   '<ellipse cx="150" cy="50" rx="98" ry="36" fill="#f6e3d5" stroke="#90432f"/><path stroke="#963f2b" stroke-linecap="round" stroke-width="8" fill="none" d="'+
   (open?'M56 44Q96 44 103 88 M244 44Q204 44 197 88':'M56 44Q101 30 150 59Q199 30 244 44')+'"/>':
   '<path d="M25 50H275" stroke="#d5c3a7" stroke-width="4"/>'+Array.from({length:count},(_,i)=>
     '<circle cx="'+(25+i*50)+'" cy="50" r="'+(n===i?20:13)+'" fill="'+(n===i?'#a7462c':'#21594e')+'"/><text x="'+(25+i*50)+'" y="55" text-anchor="middle" fill="white">'+(i+1)+'</text>').join('')
 return '<svg viewBox="0 0 300 100" aria-hidden="true">'+drawing+'</svg>'
}
export function cultureBook(code,lang='zh-CN',qr=verseQr){
 const wrist=parseWrist(code),heart=parseStop(code)
 if(!['zh-CN','zh-Hant','en'].includes(lang)||!wrist&&heart?.companion==null)throw Error('无效的文化卡编号')
 const w=(a,b)=>word(a,b,lang)
 const lesson=wrist?bridgeLesson(wrist.side,lang,wrist.reverse):motionLesson(heart.id,lang)
 const title=wrist?wristHint(wrist,'step',lang).label:heart.id!=='cardiac'?lesson.title:w('二尖瓣 · 两幅对照','Mitral valve · Two views')
 const order=wrist?lesson.steps.map((_,i)=>(i+wrist.step)%lesson.steps.length):[heart.step,heart.companion]
 const ids=order.map(n=>n+1).join(' → ')
 const raster=url=>{
   const png=qr(url)
   if(!/^data:image\/(png|gif);base64,[a-zA-Z0-9+/]+=*$/.test(png))throw Error('二维码无效')
   return png
 }
 const send=url=>[false,true].map(copy=>'<button '+(copy?'data-copy ':'')+'data-send="'+safe(url)+'" data-done="'+w('再来一次','Again')+'" data-fallback="'+w('请手动复制链接','Copy link manually')+'">'+(copy?w('复制链接','Copy link'):w('系统分享','Share'))+'</button>').join('')
 const minimum=hash=>!wrist?'4.18.1+':parseWrist(hash).companion==null?'4.15+':'4.24.1+'
 const site=publicDestination(globalThis.location?.href,globalThis.document?.querySelector?.('meta[name="guanluo-version"]')?.content).receiver
 const fallbackStep=hash=>{
   const item=parseWrist(hash)
   if(item?.companion==null)return ''
   const url=wristTarget(item,'single')
   const older=site?.major===4&&site.minor>=15&&(site.minor<24||site.minor===24&&site.patch<1)
   return '<div>'+link(url,(older?w('推荐 · ','Recommended · '):'')+w('4.15+ 仅本幅，同侧，省略对照','4.15+ Same side, one step only'))+
     '<div role="img" aria-label="QR" style="width:148px;max-width:100%;aspect-ratio:1;background:center/contain no-repeat url('+raster(url)+')"></div>'+send(url)+'</div>'
 }
 const pages=order.map(n=>{
   const s=lesson.steps[n]
   const page=wrist?wristHash({...wrist,step:n,companion:n===wrist.step?wrist.companion:n===wrist.companion?wrist.step:undefined}):stopCode(heart.id,n,order.find(i=>i!==n))
   const caption=wrist?w('阅读顺序示意，资料箭头见下方','Reading order. See source arrows below.'):
     heart.id!=='cardiac'?w('同一机位示意，虚线仅作对照，不能量取距离或通气量。','Fixed-view sketch. The guide cannot measure distance or ventilation.'):
     w('编者开合示意，非实测轮廓','Editorial opening diagram. Illustrative shape.')
   return '<article><h2>'+safe((n+1)+' · '+s.label)+'</h2>'+diagram(s.phase?.id,n,lesson.steps.length,lesson.id)+
    '<small>'+caption+'</small><p>'+safe(s.text)+'</p><p>'+safe(s.cue)+'</p>'+
    (s.arrows||[]).map(a=>'<p>'+safe(a)+'</p>').join('')+s.sources.map(a=>link(a.url,a.label)).join(' · ')+
    '<p>'+link(publicAtlas+page,w('从本页打开','Start here'))+'</p><samp style="overflow-wrap:anywhere;user-select:all">'+safe(page)+'</samp>'+
    '<details><summary>'+w('分享这一页','Share this page')+'</summary>'+w('从本幅开始，按图谱目录重建。','Reopens at this view in the atlas.')+' '+minimum(page)+
    '<div role="img" aria-label="QR" style="width:min(100%,230px);aspect-ratio:1;background:center/contain no-repeat url('+raster(publicAtlas+page)+')"></div>'+send(publicAtlas+page)+fallbackStep(page)+'</details></article>'
 }).join('')
 const notes=wrist?'<blockquote>'+safe(lesson.steps.find(s=>s.quote).quote)+'</blockquote>'+
   wristGlosses(lang).map(g=>'<section><h3>'+safe(g.term)+' · '+safe(g.question)+'</h3><p>'+safe(g.note)+' '+safe(g.view)+'</p>'+link(g.source.url,g.source.label)+'</section>').join(''):''
 const legacy=wrist?wristTarget(wrist,'first'):publicAtlas+lesson.steps[heart.step].hash
 const fallback=wrist?w('旧版只读拇指主线一句','Older atlas · thumb line only'):w('旧版只看起始定格','Older atlas · first hold only')
 const jump=(url,text)=>{
   const png=raster(url)
   return '<div><img alt="QR" src="'+png+'">'+link(url,text)+'</div>'
 }
 const play=w('连看','Play')
 return `<!doctype html><html lang="${lang}"><meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>${safe(title)}</title>
 <style>*{box-sizing:border-box}body{margin:auto;max-width:42rem;padding:1rem;background:#faf6eb;color:#193e37;font:17px/1.65 system-ui;overflow-wrap:anywhere}
 h1,h2,h3,blockquote{font-family:serif;line-height:1.3}h1{font-size:1.7em}a{color:#78412a}nav{position:sticky;top:0;background:#faf6eb;padding:.5em 0}
 button{border:0;border-radius:5px;background:#175748;color:white;padding:.6em;font:inherit;margin:2px}
 article,section{padding:1em;margin:1em 0;background:white;border-top:3px solid #bb8155}img,svg{display:block;margin:auto;width:min(100%,300px)}img{width:148px}
 footer{display:grid;grid-template-columns:1fr 1fr;text-align:center;gap:12px}
 @media print{nav{display:none}article[hidden]{display:block}article,section{break-inside:avoid}}</style>
 <body><header>${w('观络 · 观察中医的文化脉络','Guanluo · Cultural readings')}<h1>${safe(title)}</h1>${ids}</header>
 <nav hidden><button>${w('上幅','Prev')}</button><button data-start="${play}" data-pause="${w('暂停','Pause')}">${play}</button><button>${w('下幅','Next')}</button><button>${w('展开全部','Show all')}</button> ${w('读本页码','Page')} <output aria-live="polite"></output></nav>
 <main>${pages}</main><p>${safe(lesson.limit)}</p>${notes}
 <p>${w('文字、图示及翻译待复核。离线直接读，联网核对出处。公开站可能尚未升级，可复制编号到新版分享面板。','Editorial readings, diagrams and translations await review. Read offline. Sources require a connection. If the public site is older, paste this code in Share in an updated atlas.')}</p>
 <p>${w('分享整份读本 · 保留起读处','Complete reader · Original start')}</p><code>${safe(code)}</code><p>${w("链接重建原顺序。离线请发送此文件。","Link restores the original order. Send this file for offline reading.")}</p><p>${minimum(code)}</p>${send(publicAtlas+code)}${fallbackStep(code)}<footer>${jump(publicAtlas+code,minimum(code))}${jump(legacy,fallback)}</footer>
 <script>(${reader.toString()})()</script></body></html>`
}
export function saveBook(code,lang){
 downloadText('guanluo-'+(parseWrist(code)?'wrist':parseStop(code)?.id==='cardiac'?'mitral':parseStop(code)?.id)+'-reader.html',cultureBook(code,lang),'text/html')
}

// Rebuild from the public pair rather than capturing the user's screen.
export async function comparisonCard(code,lang){
 const pair=parseStop(code)
 if(pair?.companion==null)throw Error('需要两幅')
 const lesson=motionLesson(pair.id,lang),w=(a,b)=>word(a,b,lang)
 const canvas=document.createElement('canvas')
 canvas.width=1080;canvas.height=1540
 const ctx=canvas.getContext('2d')
 async function image(url){
   const img=new Image()
   img.src=url
   await img.decode()
   return img
 }
 const qr=await image(verseQr(publicAtlas+code))
 const rows=await Promise.all([pair.step,pair.companion].map(async n=>{
   const step=lesson.steps[n]
   const svg=diagram(step.phase.id,n,lesson.steps.length,pair.id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="900" height="300" ')
   return {step,n,img:await image('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))}
 }))
 function paint(progress=0,video=false){
   ctx.fillStyle='#fbf5e9';ctx.fillRect(0,0,1080,1540)
   function line(str,x,y,size,width=960){
     ctx.fillStyle='#153e36';ctx.font=size+'px system-ui';ctx.fillText(str,x,y,width)
   }
   line(w('观络 · 两幅对照 · 编者示意，待复核','Guanluo · Editorial sketch · Pending review'),60,76,32)
   line(lesson.title,60,153,48)
   rows.forEach(({step,n,img},i)=>{
     const top=196+i*500
     ctx.fillStyle=video&&i===Number(progress>=.5)?'#ffe5b9':'#fff'
     ctx.fillRect(45,top,990,470)
     line((n+1)+' · '+step.part+' · '+step.label,78,top+54,36,914)
     ctx.drawImage(img,240,top+62,600,200)
     const parts=step.text.match(/.{1,30}/gu)||[]
     parts.forEach((text,j)=>line(text,78,top+302+j*34,27,914))
     line(step.sources.map(s=>s.label).join(' / '),78,top+446,23,914)
   })
   ctx.drawImage(qr,790,1230,230,230)
   line(w('两端资料与同机位教学演示见图谱 · 4.18.1+','Both sources and model views · Atlas 4.18.1+'),60,1280,26,690)
   const parts=lesson.limit.match(/.{1,29}/gu)||[]
   parts.forEach((text,i)=>line(text,60,1336+i*32,25,685))
   line(code,60,1500,24)
   if(video){ctx.fillStyle='#a7462c';ctx.fillRect(0,1525,progress*1080,15)}
 }
 return {paint,canvas}
}
