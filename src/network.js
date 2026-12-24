import {isWristPath} from './bridgeLesson.js'
import {inquiryPanel} from './cultureLinks.js'
import {anchorOf,sideAt,sideForNetwork} from './graphSide.js'
import {courseText,say} from './relationLanguage.js'
import {readingPanel} from './readingPanel.js'
import {activeLanguage} from './studyLanguages.js'
import {readingPath,readingPlan} from './relationPath.js'
import {readPaths,togglePath,samePath,routeName} from './networkPaths.js'
import {downloadPath} from './networkCard.js'
import {nodes,networkMatches,adj,opposite,permittedEdge} from './graph.js'
import {graphEvidence} from './graphPanel.js'
import {bodyReference,pairReference,referenceNote} from './bodyLinks.js'
import {networkModel,nodeColor} from './networkModel.js'
import {flatNetwork} from './networkFlat.js'
import {createNetworkSpace} from './networkSpace.js'
export {neighborhood} from './networkModel.js'

export function network(start,{open,locate,share,compose,courses,playChannelLesson,readBridge,readExcerpt,mode='3d',end=null,side='L',saved,readingLanguage,resolveTrial}){
 const modal=document.getElementById('network')
 const $=id=>modal.querySelector('#'+id)
 const initial=saved?.current||{root:start,end:end===start?null:end,mode,side}
 let {root,type='',page=0,focus}=initial
 ;({mode,end,side}=initial)
 const back=saved?.back?.slice()||[]
 let surface,flat,model,noGL=false,views={}
 let language=readingLanguage||saved?.language||activeLanguage()
 const pose=()=>mode==='3d'?surface?.pose():flat?.pose()
 function state(){return {root,type,page,end,mode,side,focus,pose:pose()}}
 function remember(){
   back.push(state())
   if(back.length>32)back.shift()
 }
 function cleanup(){
   surface?.dispose();surface=null
   $('netSurface').onclick=null
   $('netPane').onclick=null
   $('netOptions').onclick=null
   modal.onclose=null
 }
 function leave(fn){
   modal.close()
   cleanup()
   fn?.()
 }
 function move(ref,stage){
   if(!ref)return
   const saved={current:state(),back:back.slice(),language,stage}
   leave(()=>locate(ref,saved))
 }
 const anchor=()=>({id:anchorOf(root,end),side})
 function center(id,goal=null){
   if(!nodes.has(id)||goal&&(goal===id||!nodes.has(goal)))return
   remember()
   side=sideForNetwork(anchor(),id,goal)
   root=id;end=goal;type='';page=0;focus=null;views={}
   render()
   $('netPane').scrollTop=0
 }
 function setSaved(){
   const b=$('netSave')
   b.hidden=!model.path?.length
   if(b.hidden)return
   try{
     const stored=readPaths(localStorage).some(p=>samePath(p,root,end,side))
     b.textContent=stored?'★ 已藏':'☆ 收藏'
     b.setAttribute('aria-pressed',String(stored))
     b.title=routeName({from:root,to:end,side})
     b.setAttribute('aria-label',(stored?'取消收藏':'收藏')+b.title)
     b.disabled=false
   }catch{
     b.disabled=true;b.textContent='无法收藏'
     $('netFeedback').textContent='无法读取本机路径，请检查存储或备份版本。'
   }
 }
 $('netSave').onclick=()=>{
   if(!model.path?.length)return
   try{
     $('netFeedback').textContent=togglePath(localStorage,root,end,side)
     setSaved()
   }catch{$('netFeedback').textContent='未能保存，请检查本机可用空间和存储设置。'}
 }
 function choose(selected){
   $('netFeedback').textContent=''
   focus=selected
   if(mode==='3d')surface?.highlight(focus)
   else flat?.highlight(focus)
   const branch=model.links.find(a=>a.edge.id===focus.edge)?.edge
   const n=nodes.get(focus.node)
   const ref=n?bodyReference(n.id,sideAt(anchor(),n.id)):pairReference(branch?.id)
   const color=n?nodeColor(n.type):'#ffd38b'
   const place=ref?.kind==='route'&&ref.side!=='M'||ref?.closeup==='hand'
   const title=n?n.name:nodes.get(branch.from).name+' · '+branch.relation+' → '+nodes.get(branch.to).name
   const subtitle=n?n.type+(n.type==='经穴'?' · '+n.id:'')+' · '+adj.get(n.id).filter(permittedEdge).length+' 条关系':'关系依据 · '+branch.id
   const actions=[]
   const action=(id,name)=>actions.push('<button id="'+id+'">'+name+'</button>')
   if(ref)action('netBody',branch?'在人体上对照':n.type==='经脉'?'定位经脉':n.type==='经穴'?'定位穴位':'定位人体')
   if(branch)action('netProof','查阅出处')
   if(branch&&!end)action('netTrail','单看这条关系')
   if(place)action('netSide',(ref.side==='R'?'右侧':'左侧')+' ⇄')
   if(n&&(n.id!==root||end))action('netCenter','展开关系')
   if(n)action('netOpen','图谱详情')
   if(n?.type==='脏腑'&&n.action?.[0]==='channel')action('netMeridian','相关经脉')
   const course=end?readingPath(root,end)||resolveTrial?.(root,end):branch&&readingPath(branch.from,branch.to)
   const trialTitle=lang=>say(lang,'本机试读','Local trial')
   const trialNote=lang=>trialTitle(lang)+say(lang,' · 分享链接只保留原图，这组对读尚未公开。',' · Shared links open the original graph. This lesson is unpublished.')
   const reverse=lang=>say(lang,'反向对读','Reverse order')
   const otherSide=lang=>say(lang,side==='R'?'切换到左侧':'切换到右侧',side==='R'?'Switch to left':'Switch to right')
   const reversible=end&&(course?.trial||course?.kind==='bridge'||course?.kind==='paired')
   if(reversible){
     action('netReverse',reverse(language))
     if(!place&&sideAt(anchor(),root)!=='M')action(course.trial?'netTrialSide':'netCourseSide',otherSide(language))
   }
   const bridgeLabel=lang=>say(lang,'逐步查证 · 腕后与两条经','Check each step · Wrist and two channels')
   if(readBridge&&isWristPath(course))action('netBridge',bridgeLabel(language))
   if(course&&playChannelLesson)action('netCourse',courseText(course,language))
   if(share&&course)action('netCard',say(language,'动态关系卡','Interactive card'))
   if(compose&&course)action('netCompose',say(language,'用整段创作','Edit full lesson'))
   if(share)action('shareNetwork','分享网络')
   if(model.path?.length)action('netExport','导出路径图')
   $('netSelection').innerHTML='<small>'+subtitle+'</small><h3 style="color:'+color+'">'+title+'</h3><div class="netActions">'+actions.join('')+'</div>'
   if(course?.trial){
     const label=document.createElement('p')
     label.id='netTrial'
     label.textContent=trialNote(language)
     $('netSelection').prepend(label)
   }
   if($('netBridge'))$('netBridge').onclick=()=>{
     const saved={current:state(),back:back.slice(),language}
     leave(()=>readBridge(saved,course.reverse))
   }
   if(reversible)$('netReverse').onclick=()=>center(end,root)
   if(course&&playChannelLesson)$('netCourse').onclick=()=>{
     const steps=readingPlan(course,side)
     leave(()=>playChannelLesson(steps.map(s=>({...s,seconds:10})),language,course.trial?trialTitle(language):undefined))
   }
   const scene=(root,end)=>({kind:'network',root,end,mode,side})
   const trial=course?.trial?resolveTrial:undefined
   const composePath=compose&&course?()=>leave(()=>compose(scene(course.from,course.to),language,trial)):undefined
   if(composePath)$('netCompose').onclick=composePath
   if(share&&course)$('netCard').onclick=()=>share(scene(course.from,course.to),{language,preview:true,composePath,resolveTrial:trial})
   if(share)$('shareNetwork').onclick=()=>share(scene(root,end),{language,composePath:end?composePath:undefined,resolveTrial:trial})
   if(ref)$('netBody').onclick=()=>move(ref)
   if($('netTrail'))$('netTrail').onclick=()=>center(branch.from,branch.to)
   if($('netExport'))$('netExport').onclick=()=>{
     try{downloadPath({...model,side});$('netFeedback').textContent='已生成 PNG 路径图，请查看本机下载。'}
     catch{$('netFeedback').textContent='无法导出路径图，请检查浏览器画布支持和下载设置。'}
   }
   if(branch)$('netProof').onclick=()=>{
     const source=$('netDetail').querySelector('a')
     source?.scrollIntoView({block:'nearest'});source?.focus({preventScroll:true})
   }
   const sideButton=$('netSide')||$('netTrialSide')||$('netCourseSide')
   if(sideButton)sideButton.onclick=()=>{side=side==='R'?'L':'R';choose(focus);setSaved()}
   if($('netCenter'))$('netCenter').onclick=()=>center(n.id)
   if(n)$('netOpen').onclick=()=>leave(()=>open(n.id,sideAt(anchor(),n.id)))
   if($('netMeridian'))$('netMeridian').onclick=()=>move(bodyReference(n.action[1],sideAt(anchor(),n.action[1])))
   const unavailable=end&&!model.path.length
   let message=ref?referenceNote(ref):n?'没有可直接定位的解剖网格。可沿已收录的关系查看资料。':''
   if(unavailable)message='这两个节点没有可展示的路径。最多查找五步，排除症状、疾病、证候和病机到方药的推荐式串联。'
   if(noGL)message='设备未能启用三维网络，已切换二维。'+message
   const ends=branch?'<div class="netActions netEnds">'+[branch.from,branch.to].map(id=>'<button data-pick="'+id+'">'+nodes.get(id).name+' ↗</button>').join('')+'</div>':''
   $('netDetail').innerHTML=(message?'<p>'+message+'</p>':'')+ends+(branch?graphEvidence([branch]):'')
   if(end&&!course&&model.path.length){
     const sources=document.createElement('div')
     sources.className='netActions'
     sources.id='netSources'
     sources.setAttribute('role','group')
     sources.setAttribute('aria-label',say(language,'路径依据','Path references'))
     for(const e of model.path){
       const b=document.createElement('button')
       b.textContent=say(language,'查阅 ','Source ')+e.id
       b.dataset.sourceId=e.id
       b.setAttribute('aria-pressed',String(branch===e))
       b.onclick=()=>{
         choose({edge:e.id})
         $('netDetail').querySelector('article')?.scrollIntoView({block:'nearest'})
         $('netSources').querySelector('[data-source-id="'+e.id+'"]').focus({preventScroll:true})
       }
       sources.append(b)
     }
     $('netSelection').append(sources)
   }
   const renderInquiry=()=>{
     const subject=n?.id||course?.member?.point||branch?.from
     const old=$('netInquiry')
     const box=inquiryPanel(subject,language,{root,end,center,
       composePair:compose&&((entry,stage,selected,intent)=>{
         const sides=Object.fromEntries(entry.lines.map(l=>[l.channel,sideAt(anchor(),l.channel)]))
         leave(()=>compose(null,language,null,{entry,stage,selected,intent,sides}))
       }),
       selected:old?.dataset.selected??saved?.excerpt,intent:old?.dataset.intent??saved?.intent,
       stage:old?Number(old.dataset.stage):saved?.stage,previousId:old?.dataset.relation,
       move:(key,stage)=>move(pairReference(key),stage),
       read:readExcerpt?(line,stage)=>{
         const snapshot={current:state(),back:back.slice(),language,stage,excerpt:line.channel,intent:box.dataset.intent}
         const where=sideAt(anchor(),line.point)
         leave(()=>readExcerpt(line.index,where,snapshot))
       }:null})
     if(box){
       if(compose&&courses&&['G22','G25','G28','G31','G34','G37'].includes(box.dataset.relation))
         courses(box,language,ctx=>leave(()=>compose(null,language,null,ctx)),side,box.dataset.relation)
       box.open=!!old?.open
       if(old)old.replaceWith(box)
       else $('netSelection').append(box)
     }
   }
   if(course){
     const panel=readingPanel(course,language,value=>{
       language=value
       renderInquiry()
       if(course.trial)$('netTrial').textContent=trialNote(value)
       if(reversible)$('netReverse').textContent=reverse(value)
       if(!place&&sideButton)sideButton.textContent=otherSide(value)
       if($('netBridge'))$('netBridge').textContent=bridgeLabel(value)
       if($('netCourse'))$('netCourse').textContent=courseText(course,value)
       if($('netCard'))$('netCard').textContent=say(value,'动态关系卡','Interactive card')
       if($('netCompose'))$('netCompose').textContent=say(value,'用整段创作','Edit full lesson')
     },side)
     if(panel)$('netSelection').append(panel)
   }
   renderInquiry()
   $('netList').hidden=unavailable
   $('netList').innerHTML='<div class="netListHead">'+(end?model.path.length===model.links.length?'路径依据':'路径与关联经脉':'本组关系')+' · 点关系查依据</div>'+
     model.links.map(({edge:e,level})=>'<div class="netRow level'+level+'"><button data-pick="'+e.from+'">'+nodes.get(e.from).name+'</button><button data-relation="'+e.id+'" aria-pressed="'+(e.id===focus.edge)+'">'+(end&&!course?e.id+' · ':'')+e.relation+' →</button><button data-pick="'+e.to+'">'+nodes.get(e.to).name+'</button></div>').join('')+
     '<p>箭头按资料原意显示。颜色区分概念类别，距离不表示关联强弱。第二层每支最多列两条。内容待审。</p>'
   $('netPane').scrollTop=0
 }
 function closeSearch(){
   $('netSearch').hidden=true;$('netFind').setAttribute('aria-expanded','false')
 }
 function fallback(){
   noGL=true;mode='2d';surface?.dispose();surface=null
   $('net3d').disabled=true
   render()
 }
 function render(view){
   closeSearch()
   model=networkModel({root,type,page,end})
   const {options,total,path}=model
   const space=mode==='3d'
   $('netHint').textContent=space?'拖动旋转 · 双指缩放 · 点连线看依据':'点节点展开 · 点关系看依据'
   $('netName').textContent=nodes.get(root).name+(end?(path.length?' ↔ '+nodes.get(end).name:' · 暂无路径'):' · '+total+' 条关系')
   $('net2d').setAttribute('aria-pressed',String(!space));$('net3d').setAttribute('aria-pressed',String(space))
   $('netFilter').innerHTML='<option value="">全部类型</option>'+options.map(t=>'<option>'+t+'</option>').join('')
   $('netFilter').value=type
   $('netFilter').hidden=!!end
   $('netBack').disabled=!back.length
   $('netPrev').disabled=!page;$('netNext').disabled=(page+1)*5>=total
   $('netPages').hidden=!!end||total<=5
   $('netPage').textContent=(page+1)+' / '+Math.max(1,Math.ceil(total/5))
   $('netScroll').hidden=space;$('netSpace').hidden=!space
   if(!focus)focus=path?.length?{edge:path[0].id}:{node:root}
   if(space){
     $('netSurface').replaceChildren()
     if(!surface){
       try{surface=createNetworkSpace($('netSpace'),choose,fallback)}
       catch{return fallback()}
       if(!surface)return fallback()
     }
     surface.set(model,focus,view)
   }else{
     surface?.dispose();surface=null
     flat=flatNetwork($('netSurface'),model,root,id=>{
       if(id===root&&!end)leave(()=>open(id,sideAt(anchor(),id)))
       else center(id)
     },edge=>choose({edge}),view)
   }
   choose(focus);setSaved()
 }
 function targets(){
   const q=$('netTarget').value.trim()
   const rows=(q?networkMatches(q):adj.get(root).filter(permittedEdge).map(e=>nodes.get(opposite(e,root)))).filter(n=>n.id!==root).slice(0,12)
   $('netOptions').innerHTML=rows.map(n=>'<button data-target="'+n.id+'">'+n.name+'<small>'+n.type+(n.type==='经穴'?' · '+n.id:'')+'</small></button>').join('')||'<p>没有找到另一个节点</p>'
 }
 $('netFind').onclick=()=>{
   if(!$('netSearch').hidden)return closeSearch()
   $('netFind').setAttribute('aria-expanded','true')
   $('netFrom').textContent='从「'+nodes.get(root).name+'」查找路径'
   $('netSearch').hidden=false
   $('netTarget').value='';targets();$('netTarget').focus()
 }
 $('netTarget').oninput=targets
 $('netTarget').onkeydown=e=>{
   if(e.key==='Enter'){$('netOptions').querySelector('button')?.click();e.preventDefault()}
   if(e.key==='Escape'){e.preventDefault();closeSearch();$('netFind').focus()}
   e.stopPropagation()
 }
 $('netSearchClose').onclick=closeSearch
 $('netOptions').onclick=e=>{
   const goal=e.target.closest('[data-target]')?.dataset.target
   if(goal)center(root,goal)
 }
 $('netPane').onclick=e=>{
   const b=e.target.closest('button')
   if(b?.dataset.pick)choose({node:b.dataset.pick})
   if(b?.dataset.relation)choose({edge:b.dataset.relation})
 }
 $('netFilter').onchange=e=>{remember();views={};type=e.target.value;page=0;focus=null;render()}
 $('netBack').onclick=()=>{
   const previous=back.pop()
   if(!previous)return
   ;({root,type,page,end,mode,side,focus}=previous)
   views={}
   if(noGL)mode='2d'
   render(previous.pose)
 }
 $('netPrev').onclick=()=>{views={};page--;focus=null;render()}
 $('netNext').onclick=()=>{views={};page++;focus=null;render()}
 $('net3d').disabled=false
 for(const id of ['2d','3d'])$('net'+id).onclick=()=>{
   if(mode!==id){views[mode]=pose();mode=id;render(views[id])}
 }
 const current=()=>mode==='3d'?surface:flat
 $('netPlus').onclick=()=>current().zoom(1.17)
 $('netMinus').onclick=()=>current().zoom(1/1.17)
 $('netReset').onclick=()=>current().reset()
 // A queued close event from the previous bookmark can arrive after
 // the next one opens. Release its handlers now, never the new ones.
 $('netClose').onclick=()=>leave()
 modal.onclose=()=>{if(!modal.open)cleanup()}
 modal.showModal()
 render(initial.pose)
 if(saved?.stage!=null&&$('netInquiry')){
   $('netInquiry').open=true
   $('netInquiry').querySelector('summary').focus()
 }
 if(saved?.excerpt&&$('netInquiry')){
   const button=[...$('netInquiry').querySelectorAll('[data-excerpt]')].find(b=>b.dataset.excerpt===saved.excerpt)
   if(button){
     $('netInquiry').open=true
     button.focus()
     button.scrollIntoView({block:'nearest'})
   }
 }
}
