import {catalogHint} from './packCatalog.js'
import {creatorClip} from './creatorClip.js'
import {activeLanguage,studyText} from './studyLanguages.js'
import {draftHistory} from './draftHistory.js'
import {storyboard,title,displayShot} from './storyboard.js'
import {availableShots,shotKey} from './shotOptions.js'
import {renderShots} from './shotEvidence.js'
import {licenses,validatePack,parsePack,fromStep,storySteps} from './extensionPacks.js'
import {storySheet,downloadText} from './storySheet.js'
const $=id=>document.getElementById(id)
const draftKey='guanluo.creator.v1'
const slug=()=>'tour-'+Date.now().toString(36)
const fresh=()=>({
 format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:slug(),version:'1.0.0',
 title:'从气道到肺经',author:'本机作者',license:'CC-BY-4.0',source:'依据观络内置图谱与逐镜资料编排。仅供科普，待专业复核。',
 data:{scenes:[{key:'organ:lungs',view:'front',seconds:8},{key:'slice:lungs',axis:'z',seconds:7},{key:'route:LU',seconds:12}]}
})
const metadata=[['title','workTitle'],['author','workAuthor'],['license','workLicense'],['source','workSource']]
function button(parent,text,action,fn){
 const b=document.createElement('button')
 b.dataset.edit=action;b.textContent=text;b.type='button'
 b.onclick=fn;parent.append(b);return b
}
function options(parent,items,value,fn){
 const select=document.createElement('select')
 for(const [id,name] of items)select.add(new Option(name,id))
 select.value=value;select.onchange=()=>fn(select.value);parent.append(select)
 return select
}
export function playPack(pack,play){
 validatePack(pack)
 if(pack.kind!=='story')throw Error('只能播放分镜')
 const notes=pack.data.scenes.map(s=>s.note||'')
 play(storySteps(pack),false,false,{author:pack.author,notes})
}
export function setupCreator({dialog,play,extensions}){
 let draft=fresh()
 function launch(item,hash){
   const clip=creatorClip(hash)
   if(item){
     if(validatePack(item).kind!=='story')return
     draft=JSON.parse(JSON.stringify(item))
     draft.id=slug()
   }
   const history=draftHistory(draft)
   dialog('科普创作',`<section id="creatorPage">
    <div class="makerTabs"><strong>1 – 6 镜 · 本机创作</strong><button id="goExtensions">扩展管理</button></div>
    <section id="workCapture" hidden>
     <strong></strong><p></p>
     <div class="makerTools"><button id="workStart">以此新建</button><button id="workAppend">追加到末尾</button></div>
    </section>
    <p>选镜、调整观看顺序，或用一句话生成初稿。每镜 4 至 20 秒，资料依据随镜头自动附上。</p>
    <div class="makerRow"><input id="workPrompt" autocomplete="off" aria-label="编排提示" placeholder="用一分钟讲解心脏" maxlength="120"><button id="workGenerate">生成初稿</button></div>
    <div id="workStatus" role="status"></div>
    <div id="workFields">
     <label>作品名称<input id="workTitle" maxlength="50" required></label><label>编排署名<input id="workAuthor" maxlength="70" required></label>
     <label>资料说明<input id="workSource" maxlength="210" required></label><label>编排许可<select id="workLicense"></select></label>
    </div>
    <div class="makerRow"><input id="workFilter" type="search" placeholder="搜镜头或编号" aria-label="搜镜头" maxlength="32"><select id="workSelect" aria-label="镜头目录"></select><button id="workAdd">添加镜头</button></div>
    <div class="makerTools"><button id="workUndo">撤销</button><button id="workRedo">重做</button><small>本次编辑 · 不改动已保存草稿</small></div>
    <section id="workScenes"></section>
    <small id="workCount"></small><p id="workCompatibility" role="status"></p>
    <details id="workReferences"><summary>逐镜预览讲稿与出处</summary><div></div></details>
    <div class="makerTools"><button id="workPlay">预览分镜</button><button id="workSave">保存草稿</button><button id="workLoad">打开草稿</button><button id="workDiscard">删除草稿</button></div>
    <p>保存将覆盖此浏览器的一份本机草稿。只在导出时填写希望公开的署名与说明。作者文字不会由语音朗读，也不会写入普通分享链接。</p>
    <label class="makerConfirm"><input id="workConsent" type="checkbox">我可以按所选许可分发编排与补充文字。内置素材沿用原许可。</label>
    <div class="makerTools"><button id="workPack">导出扩展包</button><button id="workSheet">导出讲义</button></div>
    <p>扩展包可在另一台设备的「扩展管理」中导入。讲义可离线阅读或打印，内含每一镜的公开图谱入口。</p>
   </section>`)
   for(const license of licenses)$('workLicense').add(new Option(license,license))
   const message=(text,alert=false)=>{
     const box=$('workStatus')
     box.textContent=text;box.classList.toggle('makerError',alert)
     if(text)box.scrollIntoView({block:'nearest'})
   }
   const guarded=fn=>()=>{
     try{fn()}catch(e){message(e.message,true)}
   }
   const all=availableShots()
   const select=$('workSelect')
   function filter(){
     const query=$('workFilter').value.trim().toLowerCase()
     const list=all.filter(s=>(shotKey(s)+title(s)).toLowerCase().includes(query))
     select.replaceChildren(...list.map(s=>new Option(title(s)+' · '+s.id,shotKey(s))))
     $('workAdd').disabled=!list.length||draft.data.scenes.length>=6
   }
   function changed(edit){
     history.record(draft,edit)
     $('workAppend').disabled=draft.data.scenes.length>=6
     $('workUndo').disabled=!history.canUndo
     $('workRedo').disabled=!history.canRedo
     $('workConsent').checked=false
     $('workStatus').textContent=''
     const items=draft.data.scenes
     $('workCompatibility').textContent=catalogHint(draft,activeLanguage())
     $('workCount').textContent=items.length+' / 6 镜 · 约 '+items.reduce((n,s)=>n+s.seconds,0)+' 秒'
     $('workAdd').disabled=!select.value||items.length>=6
     if($('workReferences').open)references()
   }
   function references(){
     renderShots($('workReferences').querySelector('div'),storySteps(draft))
   }
   function editable(field,update){
     let edit
     field.onfocus=()=>{edit=Symbol()}
     field.oninput=()=>{update(field.value.trim());changed(field.tagName==='INPUT'?edit:null)}
   }
   function draw(){
     const host=$('workScenes')
     host.replaceChildren()
     for(const [i,s] of draft.data.scenes.entries()){
       const row=document.createElement('article')
       row.className='workShot';row.dataset.order=i
       const step=all.find(step=>shotKey(step)===s.key)
       const heading=document.createElement('strong')
       heading.textContent=(i+1)+'　'+title(step)
       row.append(heading)
       const controls=document.createElement('div')
       controls.className='makerTools'
       const items=draft.data.scenes
       const move=n=>{const j=i+n;[items[j],items[i]]=[items[i],items[j]];draw();host.children[j].querySelector('button:not(:disabled)').focus()}
       button(controls,'上移','up',()=>move(-1)).disabled=!i
       button(controls,'下移','down',()=>move(1)).disabled=i===items.length-1
       button(controls,'删除','remove',()=>{items.splice(i,1);draw()}).disabled=items.length===1
       const seconds=options(controls,Array.from({length:17},(_,j)=>[j+4,(j+4)+' 秒']),s.seconds,n=>{s.seconds=+n;changed()})
       seconds.dataset.edit='seconds';seconds.setAttribute('aria-label','第 '+(i+1)+' 镜时长')
       if(['organ','part'].includes(step.kind)){
         options(controls,[['auto','自动'],['front','正面'],['rear','背面'],['side','侧面']],s.view||'auto',v=>{s.view=v;changed()}).setAttribute('aria-label','机位')
       }else if(step.kind==='slice'){
         options(controls,[['x','矢状'],['y','横断'],['z','冠状']],s.axis||'z',v=>{s.axis=v;changed()}).setAttribute('aria-label','切面')
       }
       const note=document.createElement('input')
       note.placeholder='作者补充 · 仅以待审字幕展示（可选）'
       note.maxLength=100;note.setAttribute('aria-label','第 '+(i+1)+' 镜作者补充')
       note.value=s.note||''
       editable(note,text=>{if(text)s.note=text;else delete s.note})
       row.append(controls,note);host.append(row)
     }
     changed()
   }
   function load(){
     for(const [key,id] of metadata){
       $(id).value=draft[key]
       editable($(id),text=>{draft[key]=text})
     }
     draw()
   }
   if(clip){
     const box=$('workCapture')
     const say=(cn,en)=>activeLanguage()==='en'?en:studyText(cn)
     const name=displayShot(clip).title
     box.hidden=false
     box.querySelector('strong').textContent=say('原镜头 · ','Original shot · ')+name
     box.querySelector('p').textContent=say('取自完整场景，每镜从头播放。只带入目录镜头与所列侧别、方向或动作，省略私有文字、视角缩放、播放进度、切面深度与额外图层。新建后可撤销。','Uses the full scene. Only the listed shot, side, orientation or phase will be added. Private text, zoom, playback position, cut depth and extra layers stay out. You can undo starting a new draft.')
     function apply(start){
       if(!start&&draft.data.scenes.length>=6)return
       if(start){
         draft=fresh()
         draft.title=name.replace(/[<>&]/g,' ').slice(0,50).trim()
         draft.data.scenes=[]
       }
       draft.data.scenes.push(fromStep(clip))
       load()
       message(say('已加入原镜头。草稿仍需手动保存。','Added. Save the draft to keep it on this device.'))
     }
     $('workStart').onclick=()=>apply(true)
     $('workAppend').onclick=()=>apply(false)
   }
   $('workUndo').onclick=()=>{draft=history.undo();load()}
   $('workRedo').onclick=()=>{draft=history.redo();load()}
   $('workFilter').oninput=filter
   $('workReferences').ontoggle=()=>{if($('workReferences').open)references()}
   $('workAdd').onclick=()=>{
     if(!select.value||draft.data.scenes.length>=6)return
     draft.data.scenes.push({key:select.value,seconds:8})
     draw()
     $('workScenes').lastChild.scrollIntoView({block:'nearest'})
   }
   $('workGenerate').onclick=guarded(()=>{
     const text=$('workPrompt').value.trim()
     const list=storyboard(text)
     if(!list.length)throw Error('未匹配内置镜头。试试「用一分钟讲解肺经」。')
     const items=list.map(fromStep)
     storySteps({data:{scenes:items}})
     draft.data.scenes=items
     draft.title=title(list[0])+' · 我的导览'
     $('workPrompt').value=''
     load()
     message('已替换当前分镜，导出前请核对镜头与出处。')
   })
   $('workPlay').onclick=guarded(()=>{
     validatePack(draft)
     $('dialog').close()
     playPack(draft,play)
   })
   $('workSave').onclick=guarded(()=>{
     localStorage.setItem(draftKey,JSON.stringify(validatePack(draft)))
     message('已保存一份本机草稿。')
   })
   $('workLoad').onclick=guarded(()=>{
     const raw=localStorage.getItem(draftKey)
     if(!raw)throw Error('尚无本机草稿。')
     const pack=parsePack(raw)
     if(pack.kind!=='story')throw Error('草稿类型不符。')
     draft=pack;load();message('已打开本机草稿。')
   })
   $('workDiscard').onclick=guarded(()=>{
     if(!confirm('删除本机保存的草稿？当前编辑画面会保留。'))return
     localStorage.removeItem(draftKey);message('已删除本机草稿。')
   })
   function publish(sheet){
     validatePack(draft)
     if(!$('workConsent').checked)throw Error('请先确认编排的分发许可。')
     if(sheet)downloadText(draft.id+'.html',storySheet(draft),'text/html')
     else downloadText(draft.id+'.json',JSON.stringify(draft,null,2))
     message('已生成本机文件，没有上传或发布。')
   }
   $('workPack').onclick=guarded(()=>publish(false))
   $('workSheet').onclick=guarded(()=>publish(true))
   $('goExtensions').onclick=extensions
   filter();load()
 }
 $('openCreator').onclick=()=>launch()
 return {open:launch}
}
