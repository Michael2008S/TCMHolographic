import {deckSheet} from './deckSheet.js'
import {downloadText} from './storySheet.js'
import {checkedDeck,saveDeck,deckFile} from './viewDeck.js'
import {studyView} from './studyViews.js'
import {makerText as say} from './creatorLanguages.js'
import {publicAtlas,shareBase,parseScene} from './shareLink.js'
import {publicDestination,deckMode} from './receiverPolicy.js'
import {deckHash,deckTargets,receivesDeck} from './deckLink.js'
import {drawQr} from './localQr.js'

const $=id=>document.getElementById(id)
function add(host,tag,text,click){
 const el=document.createElement(tag)
 el.textContent=text
 if(click){el.type='button';el.onclick=click}
 host.append(el)
 return el
}

export function deckShare({dialog,show,stop,edit,viewTitle,viewSources,pictures}){
 return function open(input,options={}){
   const {received=false,back}=options
   const deck=checkedDeck(input)
   const views=deck.views.map(studyView)
   const hash=deckHash(deck)
   const version=document.querySelector('meta[name="guanluo-version"]')?.content
   const destination=publicDestination(location.href,version)
   const record=destination.receiver
   const recommended=deckMode(destination)
   const note=destination.state==='unknown'?say('公开站版本未知。','Public version unknown. '):
     destination.state==='stale'?say('公开站记录已过期。','Public site record expired. '):
     (destination.state==='current'?say('本站版本 ','This site '):say('公开站记录 ','Public site record '))+record.version+(destination.date?' · '+destination.date:'')+' · '
   const here=shareBase(location.href)!==publicAtlas
   stop()
   dialog(received?say('收到的对照','Shared comparison'):say('分享整组对照','Share comparison'),
    `<section id="groupShare">
     <p id="groupHint"></p>
     <div class="makerTools" id="groupActions"></div>
     <div id="groupStatus" role="status"></div>
     <ol id="groupViews"></ol>
     <div id="groupFiles" class="makerTools"></div>
     <details id="groupSender">
       <summary></summary>
       <label for="groupMode"></label><select id="groupMode"></select>
       <p id="groupScope" role="status"></p>
       <div id="groupSteps"></div>
       <input id="groupURL" readonly autocomplete="off">
       <div class="makerTools" id="groupTools"></div>
       <p id="groupCopyStatus" role="status"></p>
       <canvas id="groupQR" role="img"></canvas>
       <details id="groupCode"><summary></summary><textarea rows="3" readonly spellcheck="false"></textarea></details>
     </details>
     <p id="groupPrivacy"></p>
    </section>`)
   const owner=$('groupShare')
   $('groupHint').textContent=received?say('按对方排列的顺序查看。尚未保存，已有草稿和作品保持不变。','Read in the shared order. Nothing has been saved. Existing work stays in place.'):
     say('请先核对顺序。原画面是对照的依据，可以排在任意位置。','Check the order. The original is the reference and may appear anywhere in the sequence.')
   $('groupPrivacy').textContent=say('仅分享公开部件、侧别、单看状态、阶段和顺序。不含作者、笔记、问答、相机、密钥或录音。模型与阶段待复核。','Only catalogue IDs, side, isolation, phase and order are shared. Author, notes, chat, camera, keys and recordings stay private. Model and phases pending review.')
   $('groupHint').prepend(views.length+say(' 幅 · ',' views · '))
   const start=i=>show(views,i,()=>open(deck,options),deck)
   const actions=$('groupActions')
   add(actions,'button',say('从第一幅看','Start at view 1'),()=>start(0)).id='groupPlay'
   if(back)add(actions,'button',say('返回编排','Back to arrangement'),back).id='groupBack'
   else add(actions,'button',say('编排副本','Edit a copy'),()=>edit(deck)).id='groupEdit'
   if(received)add(actions,'button',say('另存本机','Save a copy'),()=>{
     let text
     try{text=saveDeck(localStorage,deck)?say('已另存到本机作品。','Saved on this device.'):say('本机已有相同对照。','Already saved on this device.')}
     catch{text=say('无法保存。请检查本机存储和 24 份对照上限。','Cannot save. Check storage and the 24-comparison limit.')}
     $('groupStatus').textContent=text
   }).id='groupSave'
   for(const [i,v] of views.entries()){
     const row=add($('groupViews'),'li','')
     const button=add(row,'button',viewTitle(v.label),()=>start(i))
     button.dataset.showView=i
     if(v.hash===deck.origin)add(row,'small',say('原画面','Original'))
     viewSources(row,v)
   }
   add($('groupFiles'),'button',say('下载整组文件 · 4.8 起','Download set · 4.8+'),()=>downloadText('guanluo-views.json',deckFile(deck))).id='groupFile'
   add($('groupFiles'),'small',say('旧版用户可从“对照创作 → 导入对照文件”打开，保留完整顺序。','In earlier versions use Compare views → Import comparison to keep the full order.'))
   const sender=$('groupSender'),mode=$('groupMode'),url=$('groupURL'),qr=$('groupQR')
   sender.open=!received
   sender.querySelector('summary').textContent=say('链接与二维码','Links and QR codes')
   sender.querySelector('label').textContent=say('对方使用的版本','Recipient version')
   $('groupCode').querySelector('summary').textContent=say('完整编号 · 可离线粘贴','Full code · paste offline')
   const code=$('groupCode').querySelector('textarea')
   code.value=hash;code.setAttribute('aria-label',say('整组编号','Group code'))
   url.setAttribute('aria-label',say('选中的链接','Selected link'))
   for(const [key,cn,en] of [
     ['group','4.12 起 · 整组','4.12+ · Full set'],
     ...(here?[['here','当前 HTTPS 站点 · 整组','This HTTPS site · Full set']]:[]),
     ['exact','4.0 至 4.11 · 逐幅','4.0–4.11 · One view at a time'],
     ['holds','3.8.1 至 3.9 · 保留定格','3.8.1–3.9 · Keep phases'],
     ['v38','3.8 · 逐幅简化','3.8 · Simplified views'],
     ['legacy','3.3 至 3.7 · 逐幅兼容','3.3–3.7 · Basic views']
   ])mode.add(new Option(say(cn,en),key))
   mode.value=recommended
   let selectedIndex=0
   const tools=$('groupTools')
   const report=text=>{if(owner.isConnected)$('groupCopyStatus').textContent=text}
   const copy=async field=>{
     const value=field.value
     try{
       await navigator.clipboard.writeText(value)
       if(field.value===value)report(say('已复制。','Copied.'))
     }catch{
       if(!owner.isConnected||field.value!==value)return
       if(field===code)$('groupCode').open=true
       field.focus();field.select()
       report(say('已选中，请手动复制。','Selected. Copy the text manually.'))
     }
   }
   add(tools,'button',say('复制链接','Copy link'),()=>copy(url)).id='groupCopy'
   add(tools,'button',say('复制整组编号','Copy full code'),()=>copy(code)).id='groupCopyCode'
   if(typeof navigator.share==='function')add(tools,'button',say('系统分享','Share'),async()=>{
     try{await navigator.share({url:url.value,title:say('观络 · 人体对照','Guanluo · Comparison')})}
     catch(e){if(e.name!=='AbortError')report(say('请改用复制链接。','Use Copy link.'))}
   }).id='groupSend'
   const print=add(tools,'button',say('下载图文对照页','Download illustrated sheet'),async()=>{
     if(print.disabled)return
     const active=()=>owner.isConnected&&$('dialog').open
     const selection=mode.value==='here'?recommended:mode.value
     const index=selectedIndex
     print.disabled=mode.disabled=true
     report(say('正在本机绘制模型，请保持本页打开。','Rendering locally. Keep this page open.'))
     try{
       const images=await pictures(views,active)
       if(!active()||!images)return
       const html=deckSheet(deck,images,selection,undefined,undefined,index)
       downloadText('guanluo-comparison.html',html,'text/html')
       report(say('已生成离线图文页。图中只含目录模型，链接指向公开站。','Offline sheet ready. It includes catalogue models and public links only.'))
     }catch{
       if(active())report(say('绘图未完成。请等模型加载后重试，或下载整组文件。','Rendering failed. Wait for models to load and retry, or download the set file.'))
     }finally{print.disabled=mode.disabled=false}
   })
   print.id='groupSheet'
   function render(index=0){
     report('')
     selectedIndex=index
     const targets=deckTargets(deck,mode.value,location.href),target=targets[index]
     const steps=$('groupSteps'),scope=$('groupScope')
     steps.replaceChildren()
     url.value=target.url
     scope.dataset.limited=String(!!target.reduced)
     if(target.group){
       const current=mode.value==='here'
       const site=current?say('已选择当前 HTTPS 站点。收件人须能访问此地址，下载图文页仍使用公开站。','Recipients need access to this HTTPS site. Sheets still use public links. '):note
       const caution=!current&&!receivesDeck(record)
       scope.dataset.limited=String(caution)
       scope.textContent=site+(caution?say('无法确认公开站能打开整组。请把完整编号粘贴到 4.12 及以上的“分享”面板，或选择旧版逐幅发送。','The public site may not open this set. Paste the full code into Share on 4.12+ or choose individual links.'):
         say('整组需要 4.12 或以上。可在分享面板粘贴编号。','The set requires 4.12 or later. Paste the code in Share.'))
     }else{
       const selected=parseScene(new URL(target.url).hash)
       for(const [j,v] of views.entries()){
         const b=add(steps,'button',String(j+1)+'　'+viewTitle(v.label),()=>render(j))
         b.setAttribute('aria-pressed',String(j===index));b.dataset.linkView=j
       }
       const left=targets.filter(t=>t.url===target.url).length
       const reduced=target.reduced?say('简化为 ','Simplified to ')+viewTitle(selected.label)+(target.withoutFrame?say(' · 无定格',' · phase omitted'):''):viewTitle(views[index].label)
       scope.textContent=note+say('逐幅发送，仅此一幅。','Send one view at a time. ')+(index+1)+' / '+views.length+' · '+reduced+
         (left>1?say('。简化后有多幅共用此链接。',' · Multiple views share this simplified link.'):'')+
         say('。整组可发离线图文页、4.8 起用文件或 4.12 起粘贴编号。',' Send the whole set as an offline sheet, a file (4.8+) or a code (4.12+).')
     }
     qr.setAttribute('aria-label',target.group?say('整组二维码','QR for full set'):say('单幅二维码','QR for selected view')+' '+(index+1))
     qr.hidden=false
     try{drawQr(qr,target.url)}
     catch{qr.hidden=true;report(say('请复制文字链接。','Copy the text link instead.'))}
   }
   mode.onchange=()=>render()
   render()
 }
}
