import {readPublicInput} from './deckLink.js'
import {publicAtlas,shareBase} from './shareLink.js'
import {publicDestination} from './receiverPolicy.js'
import {verseDefault,verseHash,verseTarget} from './verseLink.js'
import {verseSheet,digitSheet} from './verseSheet.js'
import {drawQr} from './localQr.js'
import {downloadText} from './storySheet.js'
import {timeLang,word} from './timeWords.js'

export function shareVerse(host,index,pair,receive,receiveWrist,selected){
 const lang=timeLang(),t=(cn,en)=>word(cn,en,lang)
 const code=verseHash(index),href=location.href
 const dest=publicDestination(href,document.querySelector('meta[name="guanluo-version"]')?.content)
 const recommended=verseDefault(dest)
 host.innerHTML='<summary>'+t('分享或接收对读','Share or open a pair')+'</summary>'
 host.ontoggle=()=>{
   if(!host.open||!host.isConnected||host.querySelector('select'))return
   const add=(tag,text,fn)=>{
     const el=document.createElement(tag)
     el.textContent=text
     if(fn)el.onclick=fn
     host.append(el)
     return el
   }
   const input=add('input','')
   input.id='verseImport'
   input.autocomplete='off';input.spellcheck=false;input.maxLength=800
   input.placeholder=t('粘贴对读、腕后文化卡编号或链接','Paste a pair or wrist card code or link')
   input.setAttribute('aria-label',input.placeholder)
   const feedback=add('small','')
   feedback.setAttribute('role','status')
   function open(){
     const target=readPublicInput(input.value)
     if(target?.kind==='wristLesson'&&receiveWrist){
       if(!receiveWrist(target))feedback.textContent=t('请先回到图谱，再打开文化卡。','Return to the atlas before opening a card.')
       return
     }
     if(target?.kind!=='versePair'){
       feedback.textContent=t('请核对整组对读编号，单句链接可在分享面板打开。','Check the pair code. Use Share for individual links.')
       return
     }
     receive(target.place??target.index)
   }
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();open()}}
   add('button',t('打开收到的对读或文化卡','Open shared pair or wrist card'),open).id='openVerseCode'
   add('p',t('只带公开原文和编者内容，不含书签、答题或个人文字。','Only public passages and editorial notes. No bookmarks, answers or personal text.'))
   if(index===2)for(const [scope,label] of [
     ['all',t('下载完整三站 · 从所选站起读','All three stops · Selected first')],
     ['pair',t('下载当前站和参照句','Current and comparison')],
     ['single',t('只下载当前站','Current stop only')]]){
     const b=add('button',label,()=>{
       const at=selected?.()??0
       try{
         downloadText('guanluo-digits-'+scope+'-'+(at+1)+'.html',digitSheet(at,scope,lang),'text/html')
         status.textContent=label+' · '+(at+1)+'/3'
       }catch{status.textContent=t('请重新选择段名后再试。','Select a stop and retry.')}
     })
     b.dataset.digitSheet=scope
   }
   add('button',index===2?t('下载原对读 · 足大指与手小指','Original pair · Toe and little finger'):t('下载整组离线读本','Download both to read offline'),()=>{
     try{
       downloadText('guanluo-read-'+(index+1)+'.html',verseSheet(index,lang,mode.value==='here'?recommended:mode.value),'text/html')
       status.textContent=t('已生成读本，链接只指向公开站与整理稿。','Reader ready. Links use only the public atlas and transcription.')
     }catch{status.textContent=t('无法生成读本，请复制整组编号。','Unable to create the reader. Copy the pair code.')}
   }).id='verseSheet'
   const full=add('input','')
   full.readOnly=true;full.value=code;full.id='verseCode'
   full.setAttribute('aria-label',t('整组编号','Pair code'))
   async function copy(el){
     const text=el.value
     try{
       await navigator.clipboard.writeText(text)
       if(el.value===text)status.textContent=t('已复制。','Copied.')
     }catch{
       if(!host.isConnected||el.value!==text)return
       el.focus();el.select()
       status.textContent=t('已选中，请手动复制。','Selected. Copy the text manually.')
     }
   }
   add('button',t('复制整组编号 · 4.13 起','Copy pair code · 4.13+'),()=>copy(full)).id='verseCopyCode'
   const mode=add('select','')
   mode.id='verseTarget'
   mode.setAttribute('aria-label',t('链接内容','Link contents'))
   for(const [i,line] of pair.lines.entries())mode.add(new Option(t('单句','One passage')+' '+(i+1)+' · '+line.reading.line,i?'second':'first'))
   mode.add(new Option(t('整组 · 公开站 4.13 起','Both · Public 4.13+'),'group'))
   if(shareBase(href)!==publicAtlas)mode.add(new Option(t('整组 · 当前 HTTPS 站点','Both · This HTTPS site'),'here'))
   mode.value=recommended
   const hint=add('small',''),url=add('input','')
   url.id='verseURL';url.readOnly=true
   url.setAttribute('aria-label',t('所选链接','Selected link'))
   add('button',t('复制链接','Copy link'),()=>copy(url)).id='verseCopy'
   if(typeof navigator.share==='function')add('button',t('系统分享','Share'),async()=>{
     try{await navigator.share({url:url.value,title:pair.title})}
     catch(e){if(e.name!=='AbortError')status.textContent=t('请改用复制链接。','Use Copy link.')}
   }).id='verseSend'
   const status=add('p',''),qr=add('canvas','')
   qr.id='verseQR';qr.setAttribute('role','img')
   status.setAttribute('role','status')
   function show(){
     status.textContent=''
     url.value=verseTarget(index,mode.value,href)
     hint.textContent=mode.value==='here'?t('收件人需能访问此站点。离线读本仍使用公开站。','Recipients need access to this site. Offline readers use public links.'):
       mode.value==='group'?recommended==='group'?t('打开整组，需 4.13 或以上。','Both passages. Requires 4.13 or later.'):
       t('公开站暂不能确认接收整组。建议发送离线读本或整组编号。','Public support is unconfirmed. Prefer the offline reader or pair code.'):
       t('此链接只打开所选一句。两句一起读，请发离线读本或整组编号。','This link opens one passage. Send the reader or pair code to share both.')
     qr.setAttribute('aria-label',mode.selectedOptions[0].text)
     qr.hidden=false
     try{drawQr(qr,url.value)}catch{qr.hidden=true;status.textContent=t('请复制文字链接。','Copy the link as text.')}
   }
   mode.onchange=show
   show()
 }
}
