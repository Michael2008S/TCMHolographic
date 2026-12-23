import {mountWristMedia} from './wristMedia.js'
import {saveBook} from './cultureBook.js'
import {handoff,wristHash,wristMode,wristTarget,wristHint,parseWrist} from './wristLink.js'
import {publicDestination} from './receiverPolicy.js'
import {publicAtlas,shareBase} from './shareLink.js'
import {bridgeLesson} from './bridgeLesson.js'
import {versePair} from './verseCatalog.js'
import {readingLink} from './readings.js'
import {verseQr} from './verseSheet.js'
import {drawQr} from './localQr.js'
import {word,timeLang} from './timeWords.js'
import {downloadText} from './storySheet.js'

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function wristSheet(value,lang=timeLang(),mode='first',make=verseQr){
 if(!['zh-CN','zh-Hant','en'].includes(lang))throw Error('未知语言')
 const code=wristHash(value),place=parseWrist(code),w=(a,b)=>word(a,b,lang)
 const lesson=bridgeLesson(place.side,lang,place.reverse),step=lesson.steps[place.step]
 const {label,note}=wristHint(place,mode,lang)
 const url=wristTarget(place,mode),image=make(url)
 if(!/^data:image\/png;base64,[a-zA-Z0-9+/]+=*$/.test(image))throw Error('二维码无效')
 const link=(url,title)=>'<a rel="noreferrer" href="'+escape(url)+'">'+escape(title)+' ↗</a>'
 const pair=versePair(0,lang)
 const quotes=pair.lines.map(({reading:r,plain})=>'<article><blockquote lang="zh-Hant">'+escape(r.line)+'</blockquote><p>'+
   escape(plain)+'</p>'+link(readingLink(r),r.heading+' · '+w('第 '+r.start+' 字起','from character '+r.start))+'</article>').join('')
 return '<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">'+
   '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">'+
   '<title>'+escape(pair.title+' · '+label)+'</title><style>*{box-sizing:border-box}body{max-width:820px;margin:auto;padding:clamp(16px,4vw,36px);font:16px/1.65 system-ui;color:#173c39;background:#fbfaf4;overflow-wrap:anywhere}h1,h2,blockquote{font-family:serif;line-height:1.4}h1{font-size:26px}h2{font-size:21px}article,section{padding:15px;background:white;border-left:4px solid #127268;margin:12px 0;break-inside:avoid}article:first-of-type{border-color:#a07832}blockquote{margin:0;font-size:22px}p{margin:6px 0}a{color:#17635e}code{display:block;padding:10px;background:#e8eee4}img{width:186px;max-width:100%;display:block;margin:auto}</style>'+
   '<body><header>'+w('观络 · 腕后文化卡','Guanluo · Wrist reading')+'<h1>'+escape(label)+'</h1></header><main><h2>'+
   escape(lesson.title)+'</h2><section><strong>'+escape(step.label+' · '+step.part)+'</strong><p>'+escape(step.text)+'</p><p>'+escape(step.cue)+'</p>'+
   step.arrows.map(s=>'<div>'+escape(s)+'</div>').join('')+step.sources.map(s=>'<p>'+link(s.url,s.label)+'</p>').join('')+
   '<small>'+escape(lesson.limit)+'</small></section><h2>'+w('两句原文与编者白话','Two quotations and editorial notes')+'</h2>'+quotes+'</main><footer><p>'+escape(note)+'</p><code>'+escape(code)+'</code>'+
   '<img alt="QR" src="'+image+'">'+link(url,w('联网打开所选内容','Open selected content online'))+
   '<p>'+w('离线可读本幅与两句。链接需联网，原文未指定左右，词义、图示和翻译待复核。','Read the step and both lines offline. Links require a connection. The text does not specify a side. Glosses, diagrams and translations await review.')+'</p></footer></body></html>'
}
export function mountWristCard(host,lesson,i,companion,lens){
 host.replaceChildren();host.open=false;host.hidden=lesson.id!=='wrist-bridge'
 if(host.hidden)return
 const {lang,side,reverse}=lesson,place={side,reverse,step:i,companion}
 const w=(a,b)=>word(a,b,lang)
 const href=location.href,version=document.querySelector('meta[name="guanluo-version"]')?.content
 const destination=publicDestination(href,version),r=destination.receiver
 const pair=companion!=null
 const suggested=pair&&wristMode(destination)==='step'&&r.minor<=24&&!(r.minor===24&&r.patch>=1)?'single':wristMode(destination)
 const add=(tag,text,id,click)=>{
   const el=document.createElement(tag)
   el.textContent=text
   if(id)el.id=id
   if(click)el.onclick=click
   host.append(el)
   return el
 }
 add('summary',w('分享本幅 · 腕后文化卡','Share this step · Wrist card'))
 host.ontoggle=()=>{
   if(!host.isConnected||!host.open||host.querySelector('select'))return
   const title=wristHint(place,'step',lang).label
   add('strong',title)
   add('small',w('只分享固定课程、腕侧、读序和步骤。不会附带书签或问答。','Only lesson, wrist, direction and step are shared. No bookmarks or questions.'))
   const code=add('input','','wristCode')
   code.readOnly=true;code.value=wristHash(place)
   code.setAttribute('aria-label',w('本幅编号','Step code'))
   const status=add('small','','wristStatus')
   status.setAttribute('role','status')
   async function copy(input){
     try{await navigator.clipboard.writeText(input.value);status.textContent=w('已复制。','Copied.')}
     catch{input.focus();input.select();status.textContent=w('请手动复制选中内容。','Copy the selected text manually.')}
   }
   add('button',pair?w('复制双幅编号 · 4.24.1 起','Copy pair · 4.24.1+'):w('复制本幅编号 · 4.15 起','Copy step code · 4.15+'),'wristCopyCode',()=>copy(code))
   const dest=destination.receiver
   add('small',dest?(destination.state==='current'?w('本站版本 ','This site '):w('公开站记录 ','Public site record '))+dest.version+(destination.date?' · '+destination.date:''):
     w('公开站接收版本尚未确认。','Public receiver version unconfirmed.'))
   const mode=add('select','','wristTarget')
   mode.setAttribute('aria-label',w('接收方式','Receiver format'))
   for(const [id,label] of [
     ['step',pair?w('双幅 · 4.24.1 起','Pair · 4.24.1+'):w('本幅 · 公开站 4.15 起','Step · public 4.15+')],
     ...(pair?[['single',w('仅本幅 · 4.15 起','Step only · 4.15+')]]:[]),
     ['group',w('两句 · 公开站 4.13 起','Both lines · public 4.13+')],
     ['first',w('第一句 · 大指','First line · thumb')],
     ['second',w('第二句 · 次指','Second line · index finger')]
   ])mode.add(new Option(label,id))
   if(shareBase(href)!==publicAtlas)mode.add(new Option(w('本幅 · 当前 HTTPS 站点','Step · this HTTPS site'),'here'))
   mode.value=suggested
   const hint=add('p','','wristHint')
   const url=add('input','','wristURL')
   url.readOnly=true;url.setAttribute('aria-label',w('所选链接','Selected link'))
   add('button',w('复制链接','Copy link'),'wristCopy',()=>copy(url))
   if(typeof navigator.share==='function')add('button',w('系统分享','Share'),'wristSend',async()=>{
     try{await navigator.share({title,text:combined.value,...(mode.value==='here'?{}:{url:url.value})})}
     catch(error){if(error.name!=='AbortError')status.textContent=w('请改用复制。','Try copying instead.')}
   })
   add('button',w('下载本幅与两句 · 离线卡','Download step and lines · Offline'),'wristSheet',()=>{
     try{
       downloadText('guanluo-wrist-'+side+'-'+(reverse?'back':'read')+'-'+(i+1)+'.html',wristSheet(place,lang,mode.value==='here'?suggested:mode.value),'text/html')
       status.textContent=w('已生成离线卡，图谱链接只用公开站。','Offline card ready. Atlas links point only to the public site.')
     }catch{status.textContent=w('无法生成离线卡，请复制本幅编号。','Could not make the card. Copy the step code.')}
   })
   add('button',w('下载六幅动态读本','Download six-step reader'),'wristBook',()=>{
     try{saveBook(wristHash(place),lang)}
     catch{status.textContent=w('未能导出，请复制编号。','Export failed. Copy code instead.')}
   })
   if(lens)mountWristMedia({add,status,place,lang,lens,publicMode:()=>mode.value==='here'?suggested:mode.value})
   const preview=add('small','','wristPreview')
   preview.setAttribute('role','status')
   const combined=add('textarea','','wristPackage')
   combined.readOnly=true;combined.hidden=true;combined.rows=6
   combined.setAttribute('aria-label',w('完整交接文字','Complete sharing text'))
   add('button',w('一起复制 · 说明、链接和编号','Copy note, link and code'),'wristCopyAll',async()=>{
     const text=combined.value
     try{
       await navigator.clipboard.writeText(text)
       if(text===combined.value)status.textContent=w('已复制说明、公开链接和本幅编号。','Note, public link and step code copied.')
     }catch{
       combined.hidden=false;combined.focus();combined.select()
       status.textContent=w('请手动复制完整文字。','Select and copy the full note.')
     }
   })
   const qr=add('canvas','','wristQR')
   qr.setAttribute('role','img')
   function show(){
     status.textContent=''
     const id=mode.value
     const warned=id==='here'?w('本站链接用于单独复制和扫码。系统分享、一起复制及离线卡仍用公开站。','Copy or scan this site link separately. Sharing, bundled text and offline cards use the public site.'):
       id==='step'&&suggested!=='step'||id==='group'&&suggested==='first'?w('公开站未确认支持所选方式。请另发本幅编号或离线卡。','Public support unconfirmed. Send the code or offline card as well.'):''
     const copyMode=id==='here'?suggested:id
     combined.hidden=true
     combined.value=handoff(place,copyMode,lang)
     const opens=copyMode==='group'?w('两句对读，未定位本幅','Both lines without the step'):
       copyMode==='step'?w('本幅，需 4.15 或更新版本','Exact step with 4.15+'):
       versePair(0,lang).lines[copyMode==='first'?0:1].reading.line
     preview.textContent=w('一起复制的公开链接指向「','Bundled public link targets “')+opens+
       w('」。4.16.1 起可把整段粘贴到分享面板打开本幅。旧版可单独复制编号。','”. Paste the full note into Share in 4.16.1+ or copy the code separately in 4.15+.')
     if(pair)preview.textContent=wristHint(place,copyMode,lang).note
     url.value=wristTarget(place,id,href)
     hint.textContent=wristHint(place,id,lang).note+' '+warned
     qr.setAttribute('aria-label',mode.selectedOptions[0].text)
     qr.hidden=false
     try{drawQr(qr,url.value)}catch{qr.hidden=true;status.textContent=w('请复制文字链接。','Copy the text link.')}
   }
   mode.onchange=show;show()
 }
}
