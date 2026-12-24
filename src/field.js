import {wristLayers,wristViews} from './fieldWrist.js'
import {fieldModel,fieldName,fieldLayers,fieldAreas,fieldSearch,oppositeField,withoutCounterpart} from './fieldModel.js'
import {fieldChoice} from './fieldSearch.js'
import {fieldScene} from './fieldScene.js'
import {localPair,localKind,localWindow,flipPair} from './fieldDepth.js'
import {fieldChat,chatMenu} from './fieldChat.js'
import {fieldLook} from './fieldDialogue.js'
import {depthMenu,fieldDepthPanel} from './fieldDepthPanel.js'
import {fieldInspection,inspectionMenu} from './fieldInspection.js'
import {fieldFileLimit,writeFieldView,readFieldView} from './fieldFile.js'
import {downloadText} from './storySheet.js'
import {boneCompare,boneMenu} from './boneCompare.js'
import {fieldBytes} from './fieldBytes.js'
import {zaUrl,zaLicense} from './zaParts.js'
import {traditionalText} from './chineseScript.js'

const $=id=>document.getElementById(id)
const lessons=[
 ['肩臂','Shoulder','Acromial part of deltoid muscle.l','Humerus.l'],
 ['前臂','Forearm','Median nerve.l','Flexor carpi radialis.l'],
 ['手掌','Palm','Superficial palmar arch.l','Ulnar nerve.l'],
 ['躯干','Trunk','Intercostal nerves.l','Fifth rib.l'],
 ['腰髋','Hip','Sciatic nerve.l','Piriformis muscle.l'],
 ['膝腿','Knee','Popliteal artery.l','Tibial nerve.l'],
 ['足背','Foot','Dorsalis pedis artery.l','Deep fibular nerve.l']
]
function shell(say){
 const layers=Object.entries(fieldLayers).map(([id,[zh,en,color]])=>'<button data-field="'+id+'" style="--tissue:'+color+'">'+say(zh,en)+'</button>').join('')
 return `<div class="fieldView">
 <canvas id="fieldCanvas" aria-label="${say('可转动的结构参照','Rotatable anatomical reference')}"></canvas>
 <i id="fieldRay" hidden aria-hidden="true"></i>
 <i id="fieldProbe" hidden aria-hidden="true"></i>
 <div class="fieldTitle" aria-live="polite"><b id="fieldName"></b><span id="fieldPair"></span></div>
 <div class="fieldZoom"><button id="fieldMore" aria-label="${say('放大','Zoom in')}">＋</button><button id="fieldLess" aria-label="${say('缩小','Zoom out')}">−</button></div>
 <div class="fieldTools"><button id="fieldAll">${say('全身','Full')}</button><button id="fieldFocus">${say('定位','Fit')}</button><button id="fieldTurn">${say('转到背面','Back')}</button><button id="fieldSolo">${say('单看','Isolate')}</button></div>
 </div>
 <article class="fieldMenu">
 <div class="fieldLayers">${layers}</div>
 <label class="fieldAlpha">${say('背景层','Context')}<input type="range" min="4" max="100" value="100" id="fieldAlpha"><output id="fieldPct">100%</output></label>
 <input id="fieldQuery" type="search" aria-label="${say('在全部结构中搜索','Search all parts')}" placeholder="${say('搜肌群、坐骨神经或来源号','Search by name or source ID')}">
 <small id="fieldMatches" role="status" hidden></small>
 <div class="fieldFilters"><select id="fieldArea" aria-label="${say('区域','Area')}"></select><select id="fieldType" aria-label="${say('组织','Layer')}"></select></div>
 <select id="fieldList" aria-label="${say('切换部件','Select part')}"></select>
 <div class="fieldNav"><button id="fieldPrev" aria-label="${say('上一个','Previous')}">‹</button><output id="fieldCount"></output><button id="fieldNext" aria-label="${say('下一个','Next')}">›</button>
 <button id="fieldOther">${say('换侧','Swap side')}</button><button id="fieldPin"></button></div>
 <strong>${say('原位对照','Compare in place')}</strong>
 <div id="fieldLessons"></div>
 <p id="fieldHint"></p>
 ${chatMenu(say)}
 ${depthMenu(say)}
 ${inspectionMenu(say)}
 ${boneMenu(say)}
 <details id="fieldFile">
 <summary>${say('保存或找回这个角度','Save or restore this view')}</summary>
 <p>${say('单独保存为本机文件。只记录部件编号、镜头和显示设置。请在使用相同网格的全身分层中打开，不写入足迹。','A separate local file with part IDs, camera and display settings only. Reopen it here with the same mesh. No history is written.')}</p>
 <div class="fieldNav"><button id="fieldSaveView">${say('保存视图','Save view')}</button><button id="fieldReadView">${say('从文件找回','Open file')}</button>
 <input id="fieldUpload" type="file" accept="application/json,.json" hidden aria-label="${say('选择视图文件','Choose view file')}"></div>
 <p role="status" id="fieldStatus"></p>
 <div id="fieldConfirm" hidden><button id="fieldApply">${say('恢复视图','Restore view')}</button> <button id="fieldCancel">${say('取消','Cancel')}</button></div>
 </details>
 <details id="fieldSource"><summary>${say('网格来源与位置说明','Source and position notes')}</summary>
 <p id="fieldMeta"></p><details id="fieldUnpaired"></details>
 <p>${say('四套网格共用原始坐标，已简化、量化并着色。按组织与区域浏览，长分支可能横跨多区。无课程经线叠加。位置、中文名称与空间对应均待复核。','Four source layers share one frame. Meshes simplified, quantized and colored. Long branches may span regions. Channel lines are excluded. Labels and alignment await review.')}</p>
 <a href="${zaUrl}" target="_blank" rel="noreferrer">Z-Anatomy · Lluís Vinent Juanico</a> · <a href="${zaLicense}" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></details>
 </article>`
}
let closePrevious
export function openField(dialog,region,geometryFor,sourceId,command,migration,wrist){
 closePrevious?.()
 const lang=document.documentElement.lang
 const say=(zh,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(zh):zh
 const modal=$('dialog')
 dialog(say('全身分层 · 解剖参照','Body layers · Reference'),'<section id="fieldStudy"></section>')
 const root=$('fieldStudy')
 let view,depth,chat,disposed=false,token=0
 const stop=()=>{
   if(disposed)return
   disposed=true;token++
   observer.disconnect()
   modal.removeEventListener('close',stop)
   chat?.dispose();chat=null
   depth?.dispose();depth=null
   view?.dispose();view=null
   root.replaceChildren()
   if(closePrevious===stop)closePrevious=null
 }
 const observer=new MutationObserver(()=>{if(!root.isConnected||!modal.open)stop()})
 observer.observe($('detail'),{childList:true})
 modal.addEventListener('close',stop)
 closePrevious=stop
 function error(){
   chat?.dispose();chat=null
   depth?.dispose();depth=null
   view?.dispose();view=null
   if(disposed)return
   root.textContent=say('模型暂不可用。可重试或关闭后继续原来的探索。','Model unavailable. Retry or close to resume your previous view.')
   const button=document.createElement('button')
   button.textContent=say('重试','Retry')
   button.onclick=load
   root.append(button)
 }
 async function load(){
   const key=++token
   root.textContent=say('正在载入全身网格…','Loading body layers…')
   try{
     const bytes=await fieldBytes()
     if(disposed||key!==token||!modal.open||!root.isConnected)return
     const model=fieldModel(bytes)
     root.innerHTML=shell(say)
     view=fieldScene($('fieldCanvas'),model,p=>choose(p,true),error)
     const {items}=model,visible=new Set(['bone','muscle'])
     const name=p=>fieldName(p,lang)
     const alpha=$('fieldAlpha'),query=$('fieldQuery'),area=$('fieldArea'),layer=$('fieldType'),list=$('fieldList')
     let pendingChoice=false
     let current=items.find(p=>p.name===lessons[0][2]),pin,solo=false,back=false,all=true,rows=[]
     const options=(menu,title,table)=>{
       menu.add(new Option(title,''))
       for(const [key,[cn,en]] of Object.entries(table))menu.add(new Option(say(cn,en),key))
     }
     options(area,say('全部区域','All areas'),fieldAreas)
     options(layer,say('全部组织','All layers'),fieldLayers)
     const frame=()=>view.fit(all?null:[current,pin].filter(Boolean),back)
     function near(region,side=current.side||'L'){
       const pair=localPair(items,region,side)
       if(!pair)return
       ;({current,pin}=pair)
       solo=true;all=false;back=region==='hip'
       alpha.value=14
       syncList();redraw()
       const {point,span}=localWindow(current,pin)
       view.aim(point,[0,0,back?-1:1],span)
     }
     function swap(){
       const pair=flipPair(items,current,pin)
       if(!pair)return
       const region=localKind(current,pin),pose=view.capture()
       const detail=region&&!all&&pose.zoom>1.1*Math.min(1,pose.aspect)/localWindow(current,pin).span
       ;({current,pin}=pair)
       all=false
       syncList();redraw()
       if(detail){
         const {point,span}=localWindow(current,pin)
         view.aim(point,pose.direction,span)
       }else frame()
     }
     const state=()=>({current,pin,solo,back,all,alpha:+alpha.value,visible:[...visible],camera:view.capture()})
     const onMark=()=>chat?.changed()
     function reverse(){
       const camera=view.capture()
       camera.direction=camera.direction.map(v=>-v)
       back=camera.direction[2]<-1e-6
       view.restore(camera)
     }
     depth=fieldDepthPanel(root,{model,say,name,view,state,near,swap,reverse,onMark})
     const facing=()=>{
       const facingBack=view.capture().direction[2]<-1e-6
       const label=facingBack?say('转到正面','Front'):say('转到背面','Back')
       if($('fieldTurn').textContent!==label)$('fieldTurn').textContent=label
       depth.changed()
     }
     view.observe(facing)
     const inspection=fieldInspection(root,model,say,name,view,(point,direction,span)=>{
       all=false;back=false
       redraw()
       view.aim(point,direction,span)
     },onMark)
     function restore(snapshot){
       ;({current,pin,solo,all,back}=snapshot)
       visible.clear()
       for(const k of snapshot.visible)visible.add(k)
       alpha.value=String(snapshot.alpha)
       inspection.clear()
       syncList();redraw();view.restore(snapshot.camera)
     }
     function apply(next,plan,before){
       ;({current,pin,solo}=next)
       const camera=before.camera
       const region=localKind(current,pin)
       const reset=plan.region||before.current!==current||before.pin!==pin
       const direction=fieldLook(plan.view,plan.region?[0,0,region==='hip'?-1:1]:camera.direction)
       back=direction[2]<-1e-6
       if(reset||solo)all=false
       if(plan.region)alpha.value=14
       if(reset)syncList()
       redraw()
       if(reset&&region){
         const {point,span}=localWindow(current,pin)
         view.aim(point,direction,span)
       }else{
         if(reset)frame()
         view.restore({...view.capture(),direction})
       }
     }
     chat=fieldChat(root,{model,view,name,say,state,apply,restore,depth,inspection})
     const compare=boneCompare(root,model,say,name,geometryFor,()=>!disposed&&key===token&&modal.open&&root.isConnected,p=>{
       pin=null;back=false;solo=false
       choose(p)
     })
     const unpaired=$('fieldUnpaired'),summary=document.createElement('summary')
     summary.textContent=say('模型中未匹配对侧 · 逐项待核','No matching model part · pending review')
     unpaired.append(summary)
     for(const p of withoutCounterpart(items)){
       const b=document.createElement('button')
       b.textContent=name(p)+' · ZA-'+p.id
       b.onclick=()=>{pin=null;solo=true;choose(p)}
       unpaired.append(b,say(' 保留意见 · 尚无独立对侧网格，不能推断人体差异。',' Unresolved. A missing mesh cannot establish an anatomical difference.'))
     }
     let syncWrist
     function redraw(){
       syncWrist?.()
       $('fieldName').textContent=name(current)
       $('fieldPair').textContent=pin===current?say('已固定，请选另一项','Pinned. Pick another.'):pin?say('青色参照 · ','Teal · ')+name(pin):say('金色选中 · 点击模型切换','Gold · Tap to select')
       const missingPin=pin?.side&&pin!==current&&!oppositeField(items,pin)
       $('fieldOther').disabled=!!missingPin||!oppositeField(items,current)
       $('fieldSolo').setAttribute('aria-pressed',String(solo))
       $('fieldSolo').textContent=solo?say('还原','Restore'):pin&&pin!==current?say('只看两项','Pair only'):say('单看','Isolate')
       $('fieldPin').textContent=pin?say('取消参照','Unpin'):say('固定参照','Pin')
       $('fieldPin').setAttribute('aria-pressed',String(!!pin))
       $('fieldHint').textContent=say('拖动旋转，双指缩放。固定一项后再选另一项，对照原位。金色、青色始终保留。','Drag to rotate and pinch to zoom. Pin a part and choose another. Gold and teal remain visible.')
       if(missingPin)$('fieldHint').textContent=say('固定的参照没有对应侧。取消参照后再换侧。','The pinned part has no matching side. Unpin it before switching sides.')
       else if($('fieldOther').disabled)$('fieldHint').textContent=say('选中结构没有独立对侧，请转动模型观察。','This part has no separate counterpart. Rotate the model to look around it.')
       $('fieldPct').textContent=alpha.value+'%'
       const meta=p=>p.name+' · ZA-'+p.id+' · '+p.sourceFaces+' → '+p.indices/3+say(' 面',' triangles')
       $('fieldMeta').textContent=[...new Set([current,pin].filter(Boolean))].map(meta).join('\n')
       for(const button of root.querySelectorAll('[data-field]'))button.setAttribute('aria-pressed',String(!solo&&visible.has(button.dataset.field)))
       list.value=pendingChoice||!rows.length?'':current.id
       const idx=pendingChoice?-1:rows.indexOf(current)
       $('fieldCount').textContent=(idx<0?'–':idx+1)+' / '+rows.length
       $('fieldPrev').disabled=$('fieldNext').disabled=rows.length<2
       view.show(current,pin,visible,solo,Number(alpha.value)/100)
       inspection.selection(current,pin)
       compare(current)
     }
     function populate(){
       rows=fieldSearch(items,query.value,layer.value,area.value)
       const hint=$('fieldMatches')
       pendingChoice=!!rows.length&&!fieldChoice(rows,query.value)
       hint.hidden=!pendingChoice&&!!rows.length
       hint.textContent=hint.hidden?'':(pendingChoice
         ?say('有 '+rows.length+' 个候选，请从下方选择。','Choose one of '+rows.length+' matches below. ')
         :say('没有匹配。','No match. '))+say('仍显示','Still showing ')+name(current)
       list.replaceChildren()
       const frag=document.createDocumentFragment()
       if(pendingChoice){
         const placeholder=new Option(say('请选择部件','Select a part'),'')
         placeholder.disabled=true
         frag.append(placeholder)
       }
       for(const p of rows)frag.append(new Option(name(p),p.id))
       if(!rows.length)frag.append(new Option(say('未找到，保留当前视图','No match. View kept.'),''))
       list.append(frag)
       list.disabled=!rows.length
     }
     function syncList(){
       area.value=current.region;layer.value=current.type;query.value=''
       populate()
     }
     function choose(p,fromCanvas=false){
       if(!p)return
       if(pin===p&&p!==current)pin=current
       current=p
       if(!rows.includes(current))syncList()
       if(pendingChoice){
         pendingChoice=false
         $('fieldMatches').hidden=true
         if(list.options[0]?.value==='')list.remove(0)
       }
       all=false
       if(!fromCanvas&&Number(alpha.value)>45)alpha.value=18
       redraw()
       if(!fromCanvas)frame()
     }
     function filter(){
       populate()
       if(!pendingChoice&&rows.length)choose(rows[0])
       else redraw()
     }
     query.oninput=()=>{area.value=layer.value='';filter()}
     area.onchange=layer.onchange=filter
     list.onchange=()=>choose(rows.find(p=>p.id===list.value))
     for(const [key,inc] of [['fieldPrev',-1],['fieldNext',1]])$(key).onclick=()=>{
       const i=pendingChoice?(inc>0?0:rows.length-1):(rows.indexOf(current)+inc+rows.length)%rows.length
       choose(rows[i])
     }
     $('fieldPin').onclick=()=>{
       if(pin)pin=null
       else{
         pin=current
         all=false;alpha.value=18
       }
       redraw();frame()
     }
     $('fieldOther').onclick=swap
     $('fieldSolo').onclick=()=>{solo=!solo;all=false;redraw();frame()}
     $('fieldFocus').onclick=()=>{all=false;frame()}
     $('fieldAll').onclick=()=>{all=true;solo=false;redraw();frame()}
     $('fieldTurn').onclick=()=>{
       back=view.capture().direction[2]>=-1e-6
       const camera=view.capture()
       camera.direction=[0,0,back?-1:1]
       view.restore(camera)
     }
     $('fieldMore').onclick=()=>view.zoom(1.35)
     $('fieldLess').onclick=()=>view.zoom(1/1.35)
     alpha.oninput=()=>{solo=false;redraw()}
     for(const btn of root.querySelectorAll('[data-field]'))btn.onclick=()=>{
       const key=btn.dataset.field
       if(solo){solo=false;visible.clear()}
       if(visible.has(key))visible.delete(key)
       else visible.add(key)
       redraw()
     }
     for(const [cn,en,a,b] of lessons){
       const first=items.find(p=>p.name===a),second=items.find(p=>p.name===b)
       if(!first||!second)continue
       const button=document.createElement('button')
       button.textContent=say(cn,en)
       button.title=name(first)+' · '+name(second)
       button.onclick=()=>{
         pin=second;current=first;back=cn==='腰髋'||cn==='膝腿';solo=false
         alpha.value=14;all=false
         visible.clear();visible.add('bone');visible.add('muscle')
         syncList();redraw();frame()
       }
       $('fieldLessons').append(button)
     }
     // Stage only a validated view from this exact model. The file does
     // not introduce text, change the background study, or write storage.
     const upload=$('fieldUpload'),confirm=$('fieldConfirm'),status=$('fieldStatus')
     let pending,read=0
     function clear(message=''){
       read++;pending=null;confirm.hidden=true;status.textContent=message
     }
     $('fieldSaveView').onclick=()=>{
       try{
         const data=writeFieldView(items,{current,pin,visible,alpha:+alpha.value,solo,back,all,camera:view.capture()})
         downloadText('GuanLuo-ZA-'+current.id+'.json',data)
         clear(say('已生成视图文件。','View file created.'))
       }catch{clear(say('请先点定位，再保存。','Fit the model, then save again.'))}
     }
     $('fieldReadView').onclick=()=>{clear();upload.click()}
     upload.onchange=async()=>{
       clear()
       const file=upload.files[0]
       upload.value=''
       if(!file)return
       const n=read
       const active=()=>!disposed&&root.isConnected&&modal.open&&key===token&&upload.isConnected&&read===n
       try{
         if(!file.size||file.size>fieldFileLimit)throw Error()
         const text=await file.text()
         if(!active())return
         pending=readFieldView(items,text)
         const names=[...new Set([pending.current,pending.pin].filter(Boolean))].map(name)
         status.textContent=names.join(' · ')+(pending.solo?say('，单独显示。',' · Isolated.'):say('，背景层 '+pending.alpha+'%。',' · Context '+pending.alpha+'%.'))+
           say(' 将替换当前视图。',' This will replace the current view.')
         confirm.hidden=false
       }catch{
         if(active())clear(say('文件无效或网格版本不符，已保留当前视图。','Invalid file or different mesh. View kept.'))
       }
     }
     $('fieldCancel').onclick=()=>clear(say('已保留当前视图。','Current view kept.'))
     $('fieldApply').onclick=()=>{
       if(!pending)return
       chat.reset()
       restore(pending)
       clear(say('已恢复。需要重新居中时可点定位。','Restored. Use Fit to center the selection.'))
     }
     if(sourceId){
       const part=items.find(p=>p.id===sourceId)
       if(!part)throw Error('来源编号与网格版本不符')
       current=part
       alpha.value=18;all=false
     }else if(Object.hasOwn(fieldAreas,region)){
       current=items.find(p=>p.region===region&&p.type==='muscle')
       alpha.value=18;all=false
     }
     syncList();redraw();frame()
     if(wrist){
       let observed=wrist.side
       const layers={L:wristLayers(items,'L'),R:wristLayers(items,'R')}
       const nav=document.createElement('section')
       nav.id='wristLayers'
       root.querySelector('.fieldMenu').prepend(nav)
       const sideLabel=s=>s==='L'?say('左腕','Left wrist'):say('右腕','Right wrist')
       const note=document.createElement('p')
       note.textContent=say('原句起始侧 · ','Started at · ')+sideLabel(wrist.side)+' · '+wrist.quote+' · '+say('逐层单看同侧完整部件。再次点层名复位。体表图示另看，空间归属待核。','Isolated whole parts. Select again to reset. Surface diagram separate. Alignment awaits review.')
       nav.append(note)
       function button(label,run){
         const b=document.createElement('button')
         b.textContent=label;b.onclick=run;nav.append(b)
         return b
       }
       function show(i){
         chat.reset()
         clear()
         pendingChoice=false;$('fieldMatches').hidden=true
         current=layers[observed][i].part;pin=null;solo=true;back=false;all=false
         alpha.value=14
         syncList();redraw();frame()

       }
       for(const [i,row] of layers[observed].entries())button(row.label,()=>show(i)).dataset.wristLayer=row.part.type
       const status=document.createElement('p')
       status.setAttribute('role','status')
       button(say('正中神经与月骨近看','Compare nerve and lunate'),()=>{
         chat.reset();clear();near('wrist',observed)
       }).id='wristNear'
       const reference=document.createElement('p')
       for(const [i,row] of wristViews(observed).entries()){
         button(row.label,()=>{
           chat.reset();clear();near('wrist',observed)
           const ray=wristViews(observed)[i]
           const {point,span}=localWindow(current,pin)
           back=ray.direction[2]<0
           view.aim(point,ray.direction,span)
           reference.textContent=say('所选参考视角 · ','Selected reference · ')+ray.id+' · '+ray.label+' · '+ray.note+say(' 转动后请重新选取。',' Select again after rotating.')
         }).dataset.wristRay=i
       }
       nav.append(reference)
       button(say('返回体表原句','Return to surface'),()=>modal.close()).id='wristReturn'
       nav.append(status)
       syncWrist=()=>{
         reference.textContent=''
         if(current.side==='L'||current.side==='R')observed=current.side
         const selected=layers[observed].find(row=>row.part===current)
         for(const b of nav.querySelectorAll('[data-wrist-layer]'))
           b.setAttribute('aria-pressed',String(!!selected&&b.dataset.wristLayer===current.type))
         status.textContent=sideLabel(observed)+' · '+(selected?selected.label+' · ZA-'+current.id:say('选择一层回到手腕','Pick a layer to return to the wrist'))+
           (localKind(current,pin)==='wrist'?' · '+wrist.warning:'')
       }
       show(0)
     }
     if(migration){
       $('fieldFile').open=true
       if(migration.text){
         // Revalidate against the actual decoded mesh after asynchronous loading.
         restore(readFieldView(items,migration.text))
         clear(say('已按文件恢复本次视图。','View restored from the file.'))
       }
       $('fieldSaveView').focus()
     }
     if(command)chat.start(command)
   }catch{if(key===token)error()}
 }
 load()
}
