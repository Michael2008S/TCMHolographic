import {changePack,kinds,limit,parsePack,readPacks,storySteps,validatePack} from './extensionPacks.js'
import {packScope,choices,checks,checklist} from './packReview.js'
import {translationBase,lockedPhrases} from './phrases.js'
import {refreshExtensions} from './languages.js'
import {openPackModel} from './packViewer.js'
import {playPack} from './creator.js'
import {downloadText} from './storySheet.js'
import {title} from './storyboard.js'
import samples from '../data/addon-samples.json' with {type:'json'}
const $=id=>document.getElementById(id)
function add(host,kind,text,fn){
 const elem=document.createElement(kind)
 if(text)elem.textContent=text
 if(fn){elem.type='button';elem.onclick=fn}
 host.append(elem)
 return elem
}
export function extensions({dialog,creator,play,locate}){
 const open=()=>{
   dialog('扩展管理',`<section id="packsPage">
    <div class="makerTabs"><strong>本机扩展 · v1</strong><button id="goCreator">科普创作</button></div>
    <p>只读取本机 JSON 数据，不运行外部脚本。来源和许可由提供者声明，扩展内容均待独立复核。最多 12 个，每个不超过 512 KiB。</p>
    <input id="packFile" type="file" accept=".json,application/json" aria-label="选择扩展包">
    <div id="packStatus" role="status"></div><section id="packInspect" hidden></section>
    <h3>已安装</h3><div id="packList"></div>
    <h3>内置示例</h3><div id="packSamples" class="makerTools"></div>
    <p>点示例可先查看详情、下载模板或安装。配色采用最后启用的可用主题，水墨有独立配色。翻译安装后可到「中文 / EN」选择。补充资料列入辞典的「扩展」分类。第三方模型独立预览，不能替换人体。</p>
    <button id="packLanguage">界面语言 · Language</button>
   </section>`)
   const status=$('packStatus'),inspect=$('packInspect'),list=$('packList')
   const tell=(text,error=false)=>{
     status.textContent=text;status.classList.toggle('makerError',error)
     status.scrollIntoView({block:'nearest'})
   }
   const guard=fn=>async()=>{
     try{await fn()}catch(e){tell(e.message,true)}
   }
   function view(pack){
     $('dialog').close()
     if(pack.kind==='story')return playPack(pack,play)
     if(pack.kind==='locale')return $('localeSwitch').click()
     if(pack.kind==='model')return openPackModel(pack,locate)
     if(pack.kind==='resource'){
       $('terms').click()
       $('termGroup').value='扩展'
       $('termGroup').dispatchEvent(new Event('change'))
     }
   }
   function row(host,pack){
     const p=add(host,'article')
     p.dataset.pack=pack.id
     add(p,'strong',pack.title)
     add(p,'small',kinds[pack.kind]+' · '+pack.id+' v'+pack.version+' · 待独立复核')
     add(p,'p',pack.author+' · '+pack.license+' · '+pack.source)
     return p
   }
   function details(p,pack){
     const d=pack.data
     add(p,'p','生效范围　'+packScope[pack.kind][0])
     if(pack.kind==='story')storySteps(pack).forEach((s,i)=>{
       add(p,'p',(i+1)+' · '+title(s)+' · '+s.seconds+' 秒　'+(d.scenes[i].note||''))
     })
     if(pack.kind==='model')add(p,'p',d.vertices.length+' 个顶点 · '+d.triangles.length+' 个面 · 跳转目标 '+d.anchor)
     if(pack.kind==='palette'){
       const samples=add(p,'div')
       for(const hex of [d.accent,d.highlight]){
         const swatch=add(samples,'span',hex)
         swatch.style.backgroundColor=hex;swatch.className='swatch'
       }
     }
     if(pack.kind==='resource')for(const entry of d.entries)add(p,'p',entry.name+' · '+entry.text+' · '+entry.source+' · '+entry.key)
     if(pack.kind==='locale'){
       add(p,'p',d.language+' · '+Object.keys(d.strings).length+' 条译文')
       const disclosure=add(p,'details');add(disclosure,'summary','核对译文')
       for(const [id,text] of Object.entries(d.strings))add(disclosure,'p',translationBase[id][0]+' → '+text+(lockedPhrases.includes(id)?'（受保护，不生效）':''))
     }
   }
   function review(host,pack){
     const panel=add(host,'details')
     panel.className='packChecks'
     add(panel,'summary','逐项核对并导出记录')
     add(panel,'p',packScope[pack.kind][1])
     const fields=[]
     for(const [key,hint] of Object.entries(checks)){
       const row=add(panel,'label')
       add(row,'span',hint)
       const select=add(row,'select')
       select.dataset.check=key
       for(const [id,text] of Object.entries(choices))add(select,'option',text).value=id
       fields.push([key,select])
     }
     const state=add(panel,'small')
     function refresh(){
       const count=value=>fields.filter(([,s])=>s.value===value).length
       state.textContent='已核对 '+count('checked')+' / '+fields.length+'　有疑问 '+count('issue')+'。仅限本次查看。导出含包编号、类型、版本、内容摘要与选项，不作为专业签核。'
     }
     panel.onchange=refresh;refresh()
     add(panel,'button','导出核对单',guard(async()=>{
       const report=await checklist(pack,Object.fromEntries(fields.map(([k,s])=>[k,s.value])))
       if(panel.isConnected)downloadText(pack.id+'-v'+pack.version+'-review.json',JSON.stringify(report,null,2))
     })).dataset.packAction='report'
   }
   function save(pack){downloadText(pack.id+'.json',JSON.stringify(pack,null,2))}
   function modify(action,p){
     changePack(action,p.id,p)
     inspect.hidden=true;inspect.replaceChildren()
     refreshExtensions();render()
     tell(action==='install'?'已安装并启用。':action==='remove'?'已从本机移除。':'已更新本机开关。')
   }
   function preview(raw){
     const pack=validatePack(raw)
     inspect.replaceChildren()
     const panel=row(inspect,pack)
     details(panel,pack)
     review(panel,pack)
     const buttons=add(panel,'div')
     buttons.className='makerTools'
     add(buttons,'button','安装到本机',guard(()=>modify('install',pack))).id='installPack'
     add(buttons,'button','下载模板',()=>save(pack))
     add(buttons,'button','取消',()=>{inspect.hidden=true;inspect.replaceChildren();status.textContent=''})
     inspect.hidden=false
     tell('格式检查通过。请核对来源、许可和内容，尚未安装。')
   }
   function render(){
     list.replaceChildren()
     let items
     try{items=readPacks()}catch{add(list,'p','本机扩展目录不可用。不会覆盖旧文件。');return}
     if(!items.length)add(list,'p','尚无本机扩展。先从下面的示例开始。')
     for(const {pack,enabled} of items){
       const el=row(list,pack)
       const more=add(el,'details');add(more,'summary','内容详情');details(more,pack)
       review(el,pack)
       const actions=add(el,'div')
       actions.className='makerTools'
       el.dataset.enabled=String(enabled)
       if(enabled&&pack.kind!=='palette')add(actions,'button','观看',guard(()=>view(pack))).dataset.packAction='open'
       if(pack.kind==='story')add(actions,'button','编辑副本',guard(()=>creator(pack))).dataset.packAction='edit'
       add(actions,'button',enabled?'停用':'启用',guard(()=>modify('toggle',pack))).dataset.packAction='toggle'
       add(actions,'button','导出',()=>save(pack)).dataset.packAction='export'
       add(actions,'button','移除',guard(()=>{
         if(confirm('从本机移除「'+pack.title+'」？如需保留请先导出。'))modify('remove',pack)
       })).dataset.packAction='remove'
     }
   }
   $('packLanguage').onclick=()=>$('localeSwitch').click()
   $('goCreator').onclick=()=>creator()
   let request=0
   $('packFile').onchange=guard(async()=>{
     const input=$('packFile'),file=input.files[0]
     if(!file)return
     input.value=''
     const token=++request
     inspect.hidden=true;inspect.replaceChildren()
     if(file.size>limit)throw Error('文件超过 512 KiB。')
     const raw=await file.text()
     if(!inspect.isConnected||token!==request)return
     preview(parsePack(raw))
   })
   for(const item of samples){
     add($('packSamples'),'button',kinds[item.kind],guard(()=>{request++;preview(item)})).dataset.sample=item.kind
   }
   render()
 }
 return open
}
