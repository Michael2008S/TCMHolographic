import {anchorOf,pathAnchor,sideAt,sideForNetwork} from './graphSide.js'
import {unsupportedCommand} from './sceneLanguages.js'
import {resumeShelf} from './libraryResume.js'
import {positionLabel,readPositions} from './libraryPositions.js'
import {setupCourseHome,reopenCourse,readCourses} from './coursePlaces.js'
import {word} from './timeWords.js'
import {activeLanguage,studyText} from './studyLanguages.js'
import {traditionalText} from './chineseScript.js'
import {structureNames} from './atlasNames.js'
import {channelFor} from './channelLessons.js'
import {seriesSteps} from './wristShot.js'
import {frameShot} from './frameShots.js'
import {frameGroups,selectedFrame,frameFor,framePose} from './teachingFrames.js'
import {atlasFact,greeting,guard,topicText} from './chatKnowledge.js'
import {dialogue} from './dialogue.js'
import {pointLayers} from './point-layers.js'
import {regionAt} from './surface.js'
import {openDetail} from './local-detail.js'
import {sceneConversation,sceneIntent} from './sceneContext.js'
import {drawSceneAnswer} from './sceneAnswer.js'
import {describeShare} from './shareLink.js'
import {courseRoom} from './courseRoom.js'
import {motionLesson} from './motionLesson.js'
import {bridgeLesson} from './bridgeLesson.js'
import {studyCompare} from './studyCompare.js'
import {setupSharing} from './sharing.js'
import {seasonPlace} from './seasonPlaces.js'
import {setupReadingMode,textPosition} from './readingMode.js'
import {qiComparison,qiExamples} from './qiComparison.js'
import {qiLegend} from './qiDirections.js'
import {symbolicPreset,configureSymbol,readingKey} from './theory.js'
import {local,modelPanel,cloudOnly} from './models.js'
import {lectureFor} from './lectures.js'
import {formulas,studyQuery} from './study.js'
import {formulaState,formulaView,pathState,pathView,practiceView,studyEvidence} from './studyPanel.js'
import {initTeacher} from './teacherPanel.js'
import {herbs,herbIn,herbPhase} from './herbs.js'
import {colors,routeSide} from './routes.js'
import {graphMap,graphPanel,graphEvidence,graphView,counts} from './graphPanel.js'
import {graphQuery,networkMatches,nodes,edges,graphTopics} from './graph.js'
import {lessons,stage,phase,simulationPanel,caseInfo} from './cases.js'
import {relation,matchRelation,panel,info as relationInfo,modes as relationModes} from './relations.js'
import {channels,lookup,menu,sourceLinks,routeInfo} from './routes.js'
import {stepPart} from './handMuscles.js'
import {studies,makeStudy,studyLabel,partHint} from './detailAtlas.js'
import {anatomyPanel,anatomyInfo,selected,makePlate} from './dissect.js'
import {catalog,systems,entries} from './organs.js'
import {rhythmViews} from './structures.js'
import {book,course,modes,normalize,parseQuery,resolve,evidence} from './knowledge.js'
import {createScene} from './scene.js'
import {createAgentBus} from './agentBus.js'
import {createAgentAdapters,mountApprovalHost} from './agentAdapters.js'
import {connectAgentBridge} from './agentBridgeClient.js'
import {createAgentRouter} from './agentRouter.js'
import {mountAgentModeUI} from './agentModeUI.js'
import {createLivePlanner} from './agentPlannerClient.js'
import {library} from './library.js'
import {setupJournal} from './journal.js'
import {lab} from './lab.js'
import {journeys} from './journeys.js'
import {bindInk} from './ink.js'
import {openGuide} from './help.js'
import {handTour} from './handTour.js'
import {network as openNetwork} from './network.js'
import {anatomyTopics,anatomyButtons,referenceNote,referenceMarkers,linkedTopicAt} from './bodyLinks.js'
import {createGuideClock} from './guideTiming.js'
import {setupGuide} from './guideUI.js'
import {setupTurns} from './interlude.js'
import {timeFor} from './topicShots.js'
import {detailFor} from './detailShots.js'
import {relationFor} from './relationShots.js'
import {projector,displayShot} from './storyboard.js'
import {setupLanguages,refreshExtensions} from './languages.js'
import {extensions} from './extensionManager.js'
import {courseShelf,timeShelf} from './cultureClass.js'
import {setupCreator} from './creator.js'
import {checkedPlan as extensionShot} from './shotOptions.js'
import {setupFlight} from './flight.js'
import {sceneBasis,addReview,shotReviewKey} from './reviewPanel.js'
import {setupEasy} from './easyView.js'
import {topicBook} from './topicBook.js'
import {renderShots} from './shotEvidence.js'
import {setupTimeAtlas} from './timeAtlas.js'
import {setupObservation} from './observation.js'
import {setupPocket} from './pocket.js'
import {narrator} from './narrator.js'
import {snapshotLayers} from './viewState.js'
import {routeIntent} from './navigation.js'
import {commandPanel} from './commands.js'
import {mountLayers,levels,routeLayers} from './transparency.js'
import {setupSheet} from './sheet.js'
import {exploration,regions} from './explore.js'
import {setupDaily,destination} from './daily.js'
import {pointIndex} from './atlasProgress.js'
import {readings} from './readings.js'
import {refreshVerseHome,verseKey,readPlaces} from './versePlaces.js'
import {verseShelf} from './versePairs.js'
import {excerptPath} from './cultureLinks.js'
import {icon} from './icons.js'
import {firstWalk} from './firstWalk.js'
import {openField} from './field.js'
import {fieldRequest} from './fieldDialogue.js'
import {inspectionFor} from './inspection.js'
import {setupFinder} from './finder.js'
import {themes} from './themes.js'

const $=id=>document.getElementById(id)
const btn=(key,text,cls='')=>'<button class="'+cls+'" data-go="'+key+'">'+text+'</button>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sideName=s=>s==='M'?'正中':s==='L'?'左':'右'
const placement=s=>sideName(s)+(s==='M'?'线':'侧')
let tour=false
let route=channels.LU,points=route.points
const labels=['十二经脉','气机升降','咳嗽辨析','方药归经']
const names=['经脉解读','气机解读','病机解读','方药解读']
const options=[['main','branch','inner'],['spread','sink','reverse'],['cough','cold','asthma','reflux'],['herb','formula','distribution']]
let visual,card=resolve('main'),point=null,side='L',time=0,playing=false,speed=1,loop=false,prevFrame=0
let autoTissue=false
let layers={particles:!matchMedia('(prefers-reduced-motion: reduce)').matches,selected:selected(0),mix:false,opacity:.24,labels:true,organs:true,bones:true,stomach:false,skin:1}
const appearance=bindInk(enabled=>visual?.setInk(enabled))
let toastTimer,asked='',generation=0
const questionList=['四君子汤配伍','逍遥散组方','咳嗽有哪些病机','腹泻推演','失眠病机','胃气上逆','脾肾阳虚','肝火犯肺','甘草归哪些经','茯苓归经','白术归经','薄荷归经','失眠和太溪有什么联系','桔梗汤与少商的关系','足三里图谱','逍遥散组成','肝郁脾虚','模拟肺气上逆','心肾不交','手部','头面','足部','血管','任脉','督脉','百会','印堂','神阙','肝木生心火','五脏六腑','十二经脉','大肠经怎么走？','右侧合谷在哪里？','足三里','膀胱经','查看心脏','显示肌肉','肺经体表怎么走？','中焦和中府有什么区别？','肺经支脉走向哪里？','右侧列缺在哪里？','什么是宣发？','什么是肃降？','肺气上逆怎么画？','为什么会咳嗽？','哮喘和咳嗽有什么关系？','胃食管反流也会咳嗽吗？','桔梗归哪条经？','桔梗汤有哪些组成？','桔梗只到肺吗？']
const layersMenu=[['particles','循行粒子 · 方向示意'],['labels','穴位名称'],['organs','气道与肺部血管'],['bones','胸廓与脊柱'],['stomach','食管与胃']]
const noteKey='guanluo/notes/'+book.model.id
document.querySelectorAll('[data-icon]').forEach(el=>{
  el.innerHTML=icon(el.dataset.icon)
  if(el.title)el.setAttribute('aria-label',el.title)
})
$('nav').innerHTML=modes.map((key,i)=>btn(i?key:'all',icon(['meridian','wind','activity','leaf'][i],17)+labels[i])).join('')
$('nav').insertAdjacentHTML('beforeend',btn('formula',icon('leaf',17)+'方剂配伍'))
$('nav').insertAdjacentHTML('beforeend',btn('anatomy',icon('layers',17)+'人体解剖'))
$('nav').insertAdjacentHTML('beforeend',btn('relations',icon('activity',17)+'脏腑关系'))
$('nav').insertAdjacentHTML('beforeend',btn('simulation',icon('wind',17)+'病机推演'))
$('nav').insertAdjacentHTML('beforeend',btn('pathways',icon('activity',17)+'症状推演'))
$('nav').insertAdjacentHTML('beforeend',btn('graph',icon('sparkle',17)+'知识图谱'))
let formula=formulaState(),path=pathState(),returnTo=null
function enterStudy(mode,id){
  if(mode==='formula')formula=formulaState(id)
  else path=pathState(id)
  go(mode)
}
function paintStudy(){
  const mode=card.action
  const view=mode==='formula'?formulaView(formula):pathView(path)
  $('headline').textContent=view.title
  $('eyebrow').textContent=view.en
  $('subline').innerHTML='<i></i>'+view.sub
  $('sectionName').textContent=mode==='formula'?'组方解读':'多路径对读'
  $('source').hidden=false
  $('content').innerHTML=view.info+'<button class="bodyNetAction" data-public-study>分享此专题</button>'
  $('graphMap').innerHTML=view.diagram
  $('suggestions').innerHTML=view.prompts.map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
  for(const b of $('nav').children)b.setAttribute('aria-pressed',String(b.dataset.go===mode))
}
function studyClick(b){
  const d=b.dataset
  if(d.practice!==undefined)return practiceView(card.action,card.action==='formula'?formula:path,dialog)
  if(d.recipe)return enterStudy('formula',d.recipe)
  if(d.symptom)return enterStudy('pathways',d.symptom)
  if(d.backStudy)return go(d.backStudy)
  if(d.trace||d.replay||d.studyGraph){
    returnTo=card.action
    if(d.trace)return showHerb(d.trace)
    if(d.replay)return runCase(d.replay)
    return explore(d.studyGraph)
  }
  const groups=formulas[formula.id].groups
  if(d.group!==undefined){
    formula.group=+d.group
    formula.focus=groups[formula.group].ids[0]
    formula.compare=null
  }else if(d.ingredient){
    formula.focus=d.ingredient
    if(!groups[formula.group].ids.includes(formula.focus))
      formula.group=groups.findIndex(g=>g.ids.includes(formula.focus))
    formula.compare=null
  }else if(d.compare){
    formula.compare=formula.compare===d.compare?null:d.compare
  }else if(d.lane!==undefined){
    path.branch=+d.lane
    if(d.level!==undefined)path.step=+d.level
  }else if(d.step!==undefined)path.step=+d.step
  else return
  if(tutor.active)tutor.close()
  paintStudy()
  const next=[...document.querySelectorAll('#graphMap button,#content button')].find(el=>
    Object.keys(d).every(k=>el.dataset[k]===d[k])&&el.textContent===b.textContent)
  next?.focus({preventScroll:true})
}
let graph={id:'heartCase',page:0},history=[]
let networkReturn=null
function bodyLink(id){
  const button=$('bodyRelation')
  button.hidden=!id
  if(!id)return
  button.dataset.bodyTopic=id
  button.setAttribute('aria-label','在三维知识网络查看'+nodes.get(id).name)
}
function returnLink(){
  if(!networkReturn)return ''
  const {ref,origin}=networkReturn
  return '<section class="returnLink"><b>'+(layers.plate?.study?'来自 ':'')+ref.label+'</b><button class="netReturn" data-network-return>返回关系网络</button>'+
   (origin?'<button class="netPaneButton" data-network-origin>'+(origin.kind==='graph'?'原关系图':'原观察位置')+'</button>':'')+
   '<small>'+referenceNote(ref)+'</small></section>'
}
const currentPath=()=>card.action==='route'?{id:route.id,point,side}:null
const graphAnchor=()=>({id:anchorOf(graph.id,graph.end),side:graph.side})
function relationsNetwork(id,end=null,mode='3d',saved=null,storedSide=null,readingLanguage,resolveTrial){
  if(!nodes.has(id))return
  const origin=networkReturn?.origin||(card.action==='graph'?{kind:'graph',state:{...graph},history:history.slice()}:(['anatomy','route'].includes(card.action)||walks.reader.snapshot())&&visual?captureBody(true):null)
  const verseBack=networkReturn?.verseBack||walks.reader.returnToHour
  const preferred=storedSide||(card.action==='route'?side:layers.closeSide)
  guide.stop();setPlaying(false);tutor.stopMic()
  openNetwork(id,{
    courses:courseShelf,
    compose:(scene,lang,resolve,pair)=>creator.open(null,scene?describeShare(scene)?.hash:null,false,lang,resolve,pair),
    playChannelLesson:(steps,lang,trial)=>runPlan(steps,false,false,trial?{author:trial,notes:[]}:null,lang),
    readBridge:canReadCourse()?(saved,reverse)=>{
      const {root,end,side,mode}=saved.current
      const back=()=>relationsNetwork(root,end,mode,saved,side,saved.language,resolveTrial)
      if(!classroom.start(bridgeLesson(side,saved.language,reverse),back))back()
    }:null,
    readExcerpt:(index,where,snapshot)=>{
      const {root,end,mode,side}=snapshot.current
      const inquiry=()=>relationsNetwork(root,end,mode,snapshot,side,snapshot.language,resolveTrial)
      walks.reader.select(index,'sketch',{...verseBack,inquiry},where)
    },
    readingLanguage,resolveTrial,share:sharing.open,mode,end,saved,side:preferred==='R'?'R':'L',
    open:(topic,s)=>explore(topic,null,false,s),
    locate(ref,bookmark){
      layers.xray=null;layers.mix=false
      if(ref.kind==='route')go(ref.code,ref.index,ref.side,ref.index==null?'':channels[ref.code].points[ref.index].name)
      else{
        dissect([...ref.ids],ref.closeup||'',ref.side)
        if(ref.solo>=0)layers.plate=makePlate(ref.ids,ref.solo,0)
      }
      networkReturn={ref,saved:bookmark,origin,verseBack}
      layers.networkLabels=referenceMarkers(ref)
      showContent();sync(!!layers.networkLabels||ref.solo>=0)
      $('info').scrollTop=0
    }
  })
}
function explore(id,end=null,semantic=false,preferred){
  if(!nodes.has(id))return
  if(card.action==='graph'){
    history.push(graph)
    if(history.length>32)history.shift()
  }else history=[]
  const origin=card.action==='graph'?graphAnchor():null
  graph={id,end:end===id?null:end,page:0,semantic,side:preferred||sideForNetwork(origin,id,end)}
  go('graph')
}
function openConcept(id,preferred){
  const selected=preferred||(card.action==='graph'?sideAt(graphAnchor(),id):undefined)
  const a=nodes.get(id)?.action
  if(!a)return dialog('关系依据',graphEvidence(graphView(graph).list))
  if(['formula','pathways'].includes(a[0]))return enterStudy(...a)
  if(a[0]==='herb')return showHerb(a[1])
  if(a[0]==='case')return runCase(a[1])
  if(a[0]==='point')return go(a[1],a[2],selected||a[3],nodes.get(id).name)
  if(a[0]==='channel'&&selected)return go(a[1],null,selected)
  go(a[1])
}
function paintGraph(){
  $('headline').textContent=graph.end?'关联路径':'知识图谱'
  $('eyebrow').textContent='KNOWLEDGE GRAPH'
  $('subline').innerHTML='<i></i>'+counts
  $('sectionName').textContent='资料关系'
  $('source').hidden=false
  $('content').innerHTML='<div class="netLaunch"><button id="showNetwork" class="bodyNetAction">三维知识网络</button><button id="expandNet" class="bodyNetAction">二维关系图</button></div>'+graphPanel(graph)+'<button class="bodyNetAction" data-public-study>分享关系</button>'
  $('showNetwork').onclick=()=>relationsNetwork(graph.id,graph.end,'3d',null,graph.side)
  $('expandNet').onclick=()=>relationsNetwork(graph.id,graph.end,'2d',null,graph.side)
  $('graphMap').innerHTML=(history.length?'<button id="gBack">← 上一步</button>':'')+graphMap(graph)
  $('suggestions').innerHTML=['失眠和太溪的关系','桔梗汤与少商的关系','足三里图谱'].map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.go==='graph')))
  const input=$('gQuery'),list=$('gResults')
  let lookupVersion=0
  function showCandidates(rows){
    list.innerHTML=rows.map(n=>'<button data-graph="'+n.id+'">'+n.name+'<small>'+n.type+(n.type==='经穴'?' · '+n.id:'')+'</small></button>').join('')||'<p class="note">暂无对应节点</p>'
  }
  async function semanticSearch(){
    const version=++lookupVersion,q=input.value.trim()
    if(!q||!native||!hasModel||!$('ai').checked)return
    if(['safety','distribution'].includes(parseQuery(q).key))return ask(q)
    list.innerHTML='<p class="note">正在检索本机图谱…</p>'
    try{
      const res=await fetch('/nodes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q}),signal:AbortSignal.timeout(7000)})
      const data=await res.json()
      if(version!==lookupVersion||!input.isConnected)return
      if(!$('ai').checked){list.hidden=true;return}
      const matches=data.ids.map(id=>nodes.get(id)).filter(Boolean)
      showCandidates(matches)
      if(matches.length)list.insertAdjacentHTML('afterbegin','<p class="note">语义候选 · 请选择要查阅的概念</p>')
    }catch{if(version===lookupVersion)list.innerHTML='<p class="note">本机检索暂不可用，请输入准确名称。</p>'}
  }
  input.oninput=()=>{
    lookupVersion++
    const rows=networkMatches(input.value).slice(0,10)
    list.hidden=!input.value.trim()
    showCandidates(rows)
    if(native&&hasModel&&$('ai').checked&&!rows.length){
      list.innerHTML='<button id="semanticSearch">使用本机语义搜索 ↗</button>'
      $('semanticSearch').onclick=semanticSearch
    }
  }
  input.onkeydown=e=>{
    if(e.key==='Enter'&&!list.hidden)list.querySelector('button')?.click()
    if(e.key==='Escape')list.hidden=true
  }
  input.onfocus=()=>input.oninput()
  $('info').scrollTop=0
}
document.addEventListener('pointerdown',e=>{if($('gResults')&&!e.target.closest('.graphSearch'))$('gResults').hidden=true})
layers.caseId='liverCase';layers.normal=false
function runCase(id,normal=false){
  sandbox.leave()
  layers.caseId=id;layers.normal=normal
  go('simulation')
}
function paintCase(){
  const {caseId:id,normal}=layers,l=lessons[id]
  layers.relation=l
  $('headline').textContent=l.title
  $('eyebrow').textContent='PATHOMECHANISM　/　'+(normal?'常态':'病机')
  $('subline').innerHTML='<i></i>中医理论示意　·　'+(normal?'常态对照':'分步推演')
  $('sectionName').textContent='病机推演'
  $('source').hidden=false
  $('content').innerHTML=sandbox.active?'':simulationPanel(id,normal)
  if(sandbox.active)sandbox.paint()
  else{
    $('content').insertAdjacentHTML('afterbegin','<button id="startLab" class="atlasLink related">进入病机沙盘 · 双路径对照 →</button>')
    $('startLab').onclick=()=>sandbox.open(id)
  }
  $('suggestions').innerHTML=['心肾不交','模拟肺气上逆','肝郁脾虚'].map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.go==='simulation')))
}
let kind=0,element=0,cycleTimer=null
function stopCycle(){
  clearInterval(cycleTimer);cycleTimer=null
  if($('cycle')){$('cycle').textContent='依次演示';$('cycle').setAttribute('aria-pressed','false')}
}
function selectRelation(newKind,newIndex){
  kind=newKind;element=newIndex%(kind===2?6:5)
  go('relations')
}
function paintRelation(){
  const r=relation(kind,element)
  layers.relation=r
  $('headline').textContent=kind===2?'脏腑表里':'五行'+relationModes[kind]
  $('eyebrow').textContent='ZANG FU　/　'+(element+1)
  $('subline').innerHTML='<i></i>中医理论示意　·　'+(r.targets.length?'解剖位置参照':'概念对照')
  $('sectionName').textContent='脏腑关系'
  $('source').hidden=false
  $('content').innerHTML=panel(kind,element,!!cycleTimer)
  $('suggestions').innerHTML=['肝木生心火','金克木','五脏六腑'].map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.go==='relations')))
  $('caption').innerHTML='<b style="color:'+r.colors[0]+'">'+r.first+'</b><span>'+(kind===2?'表里':r.verb)+'</span><b style="color:'+r.colors[1]+'">'+r.last+'</b>'
}
function dissect(keys,closeup='',chosenSide){
  layers.closeup=closeup
  if(chosenSide)layers.closeSide=chosenSide
  else if(closeup==='foot')layers.closeSide='R'
  else if(closeup==='hand')layers.closeSide='L'
  layers.selected=keys
  go('anatomy')
}
$('rhythmFocus').onclick=()=>{
  $('rhythmGuide').showModal()
  $('rhythmGuide').scrollTop=0
}
$('rhythmClose').onclick=()=>$('rhythmGuide').close()
for(const b of $('rhythmViews').querySelectorAll('button'))b.onclick=()=>{
  $('rhythmGuide').close()
  guide.stop()
  layers.xray=null;layers.mix=false
  dissect([...rhythmViews[b.dataset.rhythm].ids])
  if($('pulse').getAttribute('aria-pressed')==='false')toast('节律已暂停，点「播放」查看联动。')
}
function repaintPlate(reframe=true){
  paintAnatomy()
  sheet.reset()
  $('info').scrollTop=0
  sync(reframe)
}
function openStudy(key,side=layers.closeSide||'L',focus,isolated=false,family=false,unframed=false){
  walks.almanac.leave()
  guide.stop()
  const previous=directing?null:layers.plate?.study?layers.plate.previous:captureBody(true)
  if(card.action!=='anatomy')dissect([...studies[key].ids])
  layers.xray=layers.overlay=layers.slice=layers.networkLabels=null
  layers.mix=false;layers.closeup='';layers.closeSide=side
  layers.selected=[...studies[key].ids]
  const plate=makeStudy(key,side,focus,-1,family)
  if(unframed)plate.unframed=true
  if(isolated)plate.solo=plate.focus
  plate.previous=previous
  layers.plate=plate
  repaintPlate()
}
function pickPart(i){
  if(showcase.active)return
  const p=layers.plate
  if(!p||!p.pieces[i])return
  if(p.study){
    guide.stop()
    const change=p.focus!==i
    if(p.family&&(!change||p.pieces[i].family!==p.pieces[p.focus].family))delete p.family
    p.focus=i
    if(p.solo>=0)p.solo=change?i:-1
    else if(!change)p.solo=i
    // Picking a new part in place should not reset a user's rotation.
    repaintPlate(!change||p.solo>=0)
    return
  }
  p.solo=p.solo===i?-1:i
  if(p.solo<0)delete p.context
  p.animate=p.solo<0
  repaintPlate()
}
function paintAnatomy(){
  $('viewer').classList.toggle('sourcePlate',!!layers.plate?.pieces[layers.plate.solo]?.base)
  const {title,html}=anatomyPanel(layers)
  $('headline').textContent=layers.plate?.study?title:layers.plate?.pieces[layers.plate.solo]?.label||title;$('eyebrow').textContent='HUMAN ANATOMY'
  $('subline').innerHTML='<i></i>解剖参照　·　'+layers.selected.length+' 个图层'
  if(layers.networkLabels&&!layers.plate){
    const region=layers.networkLabels[0].regional
    const sideLabel=region&&layers.closeup==='hand'?(layers.closeSide==='R'?'右手':'左手'):''
    $('headline').textContent=sideLabel+layers.networkLabels.map(n=>n.name).join('与')
    $('subline').innerHTML=region?'<i></i>体表区域 · 骨性参照':'<i></i>传统关系 · 解剖位置对照'
  }
  const linked=layers.selected.length===1&&entries[layers.selected[0]].link
  const topics=anatomyTopics(layers)
  bodyLink(topics.length===1?topics[0]:null)
  $('content').innerHTML=returnLink()+anatomyButtons(topics)+html+(linked?'<button class="atlasLink related" data-channel="'+linked+'">相关课程　'+channels[linked].name+' →</button>':'')
  $('sectionName').textContent='人体解剖'
  $('closeViews').hidden=false
  $('closeViews').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    if(b.dataset.view==='reset')visual?.reset()
    else visual?.portrait(b.dataset.view)
  }
  $('source').hidden=false
  $('suggestions').innerHTML=['查看心脏','显示骨骼','查看肌肉'].map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.go==='anatomy')))
  const p=layers.plate
  if($('fieldOpen'))$('fieldOpen').onclick=()=>openField(dialog,undefined,id=>visual.mapData().geometryFor(id))
  for(const b of $('content').querySelectorAll('[data-study]'))b.onclick=()=>openStudy(b.dataset.study)
  if(p?.study){
    $('closeViews').hidden=true
    $('plateBtn').onclick=()=>{
      if(p.previous)return restoreVisit(p.previous)
      if(p.study==='ankle')return dissect(['feet','sole'],'foot',layers.closeSide)
      if(p.study==='wrist')return dissect(['hands','palm'],'hand',layers.closeSide)
      dissect(layers.selected)
    }
    if($('studySide'))$('studySide').onclick=()=>openStudy(p.study,layers.closeSide==='R'?'L':'R',p.focus,p.solo>=0,p.family)
    $('studySolo').onclick=()=>pickPart(p.focus)
    $('studyPrev').onclick=()=>pickPart(stepPart(p,-1))
    $('studyNext').onclick=()=>pickPart(stepPart(p,1))
    for(const b of $('content').querySelectorAll('[data-valve-time]'))b.onclick=()=>{
      if(!showcase.active)chooseFrame(frameGroups.heart.find(f=>f.time===+b.dataset.valveTime))
    }
    for(const b of $('content').querySelectorAll('[data-valve]'))b.onclick=()=>{
      if(+b.dataset.valve!==p.focus)pickPart(+b.dataset.valve)
    }
    if($('motionLesson'))$('motionLesson').onclick=()=>classroom.start(motionLesson(p.study))
    if($('studyContrast'))$('studyContrast').onclick=compareQi
    for(const b of $('content').querySelectorAll('[data-respire]'))b.onclick=()=>{
      if(!showcase.active)chooseFrame(frameGroups.air.find(f=>f.time===+b.dataset.respire))
    }
    for(const b of $('content').querySelectorAll('[data-lobe]'))b.onclick=()=>{
      if(+b.dataset.lobe!==p.focus)pickPart(+b.dataset.lobe)
    }
    for(const b of $('content').querySelectorAll('[data-muscles]'))b.onclick=()=>{
      if(showcase.active)return
      const group=b.dataset.muscles!=='all'
      openStudy('wrist',layers.closeSide,group?+b.dataset.muscles:p.focus,false,group)
    }
    for(const b of $('content').querySelectorAll('[data-detail]'))b.onclick=()=>pickPart(+b.dataset.detail)
    return
  }
  for(const b of $('content').querySelectorAll('[data-inspect-layer]'))b.onclick=()=>{
    layers.selected=[b.dataset.inspectLayer]
    layers.xray=layers.slice=layers.networkLabels=null
    layers.mix=false;layers.closeup=''
    layers.plate=makePlate(layers.selected)
    repaintPlate()
  }
  if($('enterTube'))$('enterTube').onclick=()=>{
    guide.stop();tutor.interrupt();setPlaying(false)
    visual.passage.open(layers.selected.includes('arteries')?'aorta':'left')
  }
  $('plateBtn').onclick=()=>{
    layers.xray=layers.slice=null
    layers.plate=p?null:makePlate(layers.selected)
    repaintPlate()
  }
  if(p){
    $('closeViews').hidden=true
    $('content').querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>pickPart(+b.dataset.part))
    if($('allParts'))$('allParts').onclick=()=>pickPart(p.solo)
    if($('inPlace')){
      $('inPlace').onclick=()=>{p.context=!p.context;repaintPlate(false)}
      $('anatomyPrev').onclick=()=>pickPart((p.solo+p.pieces.length-1)%p.pieces.length)
      $('anatomyNext').onclick=()=>pickPart((p.solo+1)%p.pieces.length)
    }
    const range=$('partSpread')
    if(range){
      const move=(n,animate)=>{
        p.spread=n;p.animate=animate
        range.value=n;range.nextElementSibling.textContent=n+'%'
        sync()
      }
      range.oninput=()=>move(+range.value,false)
      $('content').querySelectorAll('[data-spread]').forEach(b=>b.onclick=()=>move(+b.dataset.spread,true))
    }
    return
  }
  $('opacity').oninput=e=>{layers.opacity=1-e.target.value/100;e.target.nextElementSibling.textContent=e.target.value+'%';sync()}
  if($('changeSide'))$('changeSide').onclick=()=>{
    // Reframe in place. Entering the region again would restore its default
    // side and discard the current cut plane and story.
    layers.closeSide=layers.closeSide==='R'?'L':'R'
    paintAnatomy();sync(true)
    $('changeSide').focus({preventScroll:true})
  }
  $('sliceBtn').onclick=()=>{
    layers.xray=null
    layers.slice=layers.slice?null:{axis:'z',depth:45}
    paintAnatomy();sync()
  }
  if(layers.slice){
    $('sliceAxis').onchange=e=>{layers.slice.axis=e.target.value;sync()}
    $('sliceDepth').oninput=e=>{
      layers.slice.depth=+e.target.value
      e.target.nextElementSibling.textContent=e.target.value+'%'
      sync()
    }
  }
  $('mix').onclick=()=>{layers.mix=!layers.mix;paintAnatomy()}
}
function toast(text){
  clearTimeout(toastTimer);$('toast').hidden=false;$('toast').textContent=text
  toastTimer=setTimeout(()=>$('toast').hidden=true,2800)
}
function clearSlice(){
  if(layers.slice||layers.plate){layers.slice=layers.plate=null;paintAnatomy();sync(true)}
}
function compareQi(){
  if(showcase.active)return
  const study=layers.plate?.study
  const previous=study?layers.plate.previous:null
  const diagram=layers.xray?.symbol==='qi'
  if(diagram&&layers.xray.moving)$('symbolPlay').click()
  if(study&&$('pulse').getAttribute('aria-pressed')==='true')$('pulse').click()
  dialog('气机与呼吸对照',qiComparison())
  $('qiSkip').onclick=()=>{
    $('qiAnatomy').focus({preventScroll:true})
    $('qiComparison').lastElementChild.scrollIntoView({block:'end'})
  }
  $('qiTraditional').onclick=()=>{
    $('dialog').close()
    if(previous?.layers?.xray?.symbol==='qi')return restoreVisit(previous)
    if(diagram)return aboutSymbol()
    illustrate('qi')
    if(layers.xray.moving)$('symbolPlay').click()
  }
  for(const b of $('detail').querySelectorAll('[data-qi-study]'))b.onclick=()=>{
    const key=b.dataset.qiStudy
    $('dialog').close()
    openStudy(key,'L',qiExamples[key].focus)
    visual.restorePose({...visual.pose(),time:0,breathing:true,beating:false,paused:true})
  }
}
function aboutSymbol(){
  toggleLayers(false)
  if(layers.xray?.symbol==='qi'){
    if(layers.xray.moving)$('symbolPlay').click()
    dialog('气机 · 升降出入',qiLegend(layers.xray.phase))
    $('qiContrast').onclick=compareQi
    for(const button of $('detail').querySelectorAll('[data-qi-index]'))button.onclick=()=>{
      $('dialog').close()
      chooseFrame(frameGroups.qi[+button.dataset.qiIndex])
    }
    return
  }
  dialog('传统意象 · 图例与出处',readingKey+relationInfo+'<button class="atlasLink related" id="showQi">查看气机 · 升降出入</button>')
  $('showQi').onclick=()=>{$('dialog').close();illustrate('qi')}
}
function illustrate(target){
  const state=layers.xray
  const style=target==='qi'?target:state?.symbol&&state.symbol!=='off'?state.symbol:'combined'
  guide.stop();landing.home()
  layers.xray={...symbolicPreset}
  configureSymbol(layers.xray,style,matchMedia('(prefers-reduced-motion: reduce)').matches)
  sync(true)
}
$('symbolKey').onclick=aboutSymbol
$('hideSymbol').onclick=()=>{
  if(!layers.xray)return
  if(Object.entries(symbolicPreset).every(([k,v])=>layers.xray[k]===v))layers.xray=null
  else layers.xray.symbol='off'
  sync(card.action==='all')
}
function fitLayerMenu(){
  const panel=$('layers')
  if(panel.hidden)return
  const bottom=Math.min($('viewer').getBoundingClientRect().bottom,innerHeight,document.body.classList.contains('hasSheet')?$('sheetGrip').getBoundingClientRect().top:Infinity)
  panel.style.maxHeight=Math.max(94,Math.min(534,bottom-panel.getBoundingClientRect().top-10))+'px'
}
new ResizeObserver(fitLayerMenu).observe($('viewer'))
function toggleLayers(on){
  $('layers').hidden=!on;$('layerBtn').setAttribute('aria-expanded',String(on))
  if(on){
    if(layers.overlay){layers.overlay=null;showContent();sync()}
    $('layers').innerHTML='<h3>显示图层</h3>'+layersMenu.map(([id,name])=>'<label>'+name+'<input type="checkbox" data-layer="'+id+'" '+(layers[id]?'checked':'')+'></label>').join('')+
      '<label for="skin">体表不透明度 <span>'+Math.round(layers.skin*100)+'%</span></label><input aria-label="体表不透明度" id="skin" type="range" min="0" max="100" value="'+Math.round(layers.skin*100)+'"><p>不同人体的配准示意，位置待复核。</p>'
    mountLayers($('layers'),layers.xray,state=>{if(autoTissue){autoTissue=false;showContent()}layers.xray=state;clearSlice();sync(card.action==='all'&&$('symbolBar').hidden===!!(state?.symbol&&state.symbol!=='off'))},routeLayers('auto',card.action,route.id,layers,document.body.classList.contains('home')),{about:aboutSymbol,fit:illustrate})
    $('layers').classList.toggle('anatomyOnly',card.action==='anatomy')
    visual?.graphics.menu($('layers'))
    const reader=document.createElement('button')
    reader.textContent='打开文字图谱'
    reader.id='readText'
    reader.onclick=()=>{toggleLayers(false);readingMode.open()}
    const share=document.createElement('button')
    share.id='shareLayer'
    share.textContent='分享当前场景'
    share.onclick=()=>{toggleLayers(false);sharing.open()}
    $('layers').prepend(share)
    $('layers').append(reader)
    $('layers').scrollTop=0
    fitLayerMenu()
    $('skin').oninput=e=>{layers.skin=e.target.value/100;e.target.previousElementSibling.querySelector('span').textContent=e.target.value+'%';sync()}
  }
}
$('layerBtn').onclick=()=>toggleLayers($('layers').hidden)
$('layers').onchange=e=>{if(e.target.dataset.layer){layers[e.target.dataset.layer]=e.target.checked;sync()}}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.layerHost'))toggleLayers(false)})
function sync(reframe=false){
  layers.diagrams=sandbox.diagrams
  const follow=autoTissue&&point!==null&&card.action==='route'&&visual
  const scope=follow&&pointLayers(visual.anchor(point,side).position)
  const effective=scope?{...layers,xray:{...levels('骨骼肌肉'),scope},overlay:null}:layers
  const display=layers.forkHands?{...effective,extra:[...new Set([...(effective.extra||[]),'hands'])]}:effective
  visual?.update(card.action,point,side,display,reframe)
}
function head(title,sub){
  const i=card.topic<0?4:card.topic
  $('headline').textContent=title||course.topics[i][0]
  $('eyebrow').textContent=course.topics[i][1]
  $('subline').innerHTML='<i></i>'+sub
  $('sectionName').textContent=names[i]||'查询结果'
  $('source').hidden=!card.sources.length
  document.querySelectorAll('nav button').forEach((b,n)=>b.setAttribute('aria-pressed',String(i<4&&n===i)))
  $('suggestions').innerHTML=course.questions[i].map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
}
function showHerb(id){
  layers.herb=id;layers.unison=false
  go('herb')
}
function paintHerb(){
  const h=herbs[layers.herb]
  head(h.name+'归经','传统中药学　·　'+h.codes.length+' 条经脉')
  $('eyebrow').textContent='MERIDIAN TROPISM'
  $('suggestions').innerHTML=['甘草归哪些经','茯苓归经','桔梗只到肺吗'].map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
  $('content').innerHTML='<div class="tabs"><button class="selected" data-go="herb">传统归经</button>'+btn('formula','方剂组成')+btn('distribution','人体分布')+'</div>'+
    '<div class="herbGrid">'+Object.entries(herbs).map(([id,item])=>'<button data-herb="'+id+'" aria-pressed="'+(layers.herb===id)+'">'+item.name+'</button>').join('')+'</div>'+
    '<div class="heroRow"><h3>'+h.name+'<em> '+h.codes.length+' 经</em></h3><button id="together" aria-pressed="'+!!layers.unison+'">'+(layers.unison?'恢复轮播':'全部点亮')+'</button></div>'+
    '<p class="note">点击经名暂停并突出该经。明暗和先后仅用于对照资料，不表示药物移动、浓度或作用强弱。</p>'+
    '<div class="herbRows">'+h.codes.map((code,i)=>'<div><button data-beat="'+i+'" style="--trace:'+colors[channels[code].index]+'"><i></i>'+channels[code].name+'<small>'+code+'</small></button><button data-channel="'+code+'">循行 →</button></div>').join('')+'</div>'+
    '<button class="atlasLink related" data-graph="'+layers.herb+'">'+h.name+' · 知识图谱 →</button>'
}
function showContent(){
  bodyLink(card.action==='route'?(point!==null?points[point].id:route.id):null)
  const study=['formula','pathways'].includes(card.action)
  const network=card.action==='graph'||study
  $('viewer').classList.toggle('studyMode',study)
  $('viewer').setAttribute('aria-label',study?'教学图解':network?'知识图谱':'人体模型')
  $('backStudy').hidden=!returnTo
  if(returnTo){
    $('backStudy').dataset.backStudy=returnTo
    $('backStudy').textContent='← 返回'+nodes.get(returnTo==='formula'?formula.id:path.id).name+(returnTo==='formula'?'配伍图':'推演')
  }
  $('viewer').classList.toggle('readingGraph',network)
  $('graphMap').hidden=!network
  $('caption').hidden=card.action!=='relations'
  $('layerBtn').hidden=['relations','simulation','tropism'].includes(card.action)
  if(card.action==='tropism')return paintHerb()
  if(study)return paintStudy()
  if(network)return paintGraph()
  if(card.action==='simulation')return paintCase()
  if(card.action==='relations')return paintRelation()
  if(card.action==='anatomy')return paintAnatomy()
  const i=card.topic,k=card.key
  const multi=k==='all',extra=k==='channel'
  if(multi){
    head(layers.central?'十四经脉':'十二经脉','传统经络 · 体表示意')
    $('eyebrow').textContent='MERIDIAN ATLAS'
    $('sectionName').textContent='流注次序'
    $('content').innerHTML='<p class="note">按流注次序排列。点击经线或名称可逐穴查看。浅色虚影表示被遮挡的路段。</p>'+menu('')+'<button id="tour" class="atlasLink related">'+icon('play',14)+'依次播放十二经</button>'
    $('content').insertAdjacentHTML('beforeend','<div class="extraGrid"><button data-channel="CV">任脉 · CV</button><button data-channel="GV">督脉 · GV</button><button id="central" aria-pressed="'+!!layers.central+'">'+(layers.central?'隐藏任督':'叠加任督')+'</button></div>')
    $('suggestions').innerHTML=['合谷','足三里','膀胱经'].map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
    return
  }
  const sub=k==='main'?'从胸走手　·　左右各十一穴':i===1?'中医理论示意　·　'+card.tab:i===2?(k==='cough'?'中医病机示意':'现代医学资料'):card.tab
  head(extra?route.name:null,extra?route.direction+(route.midline?'':'　·　双侧体表示意'):sub)
  if(extra){
    $('eyebrow').textContent='MERIDIAN　/　'+route.id
    $('suggestions').innerHTML=[route.next.name,route.partner?.name||'十四经脉','十二经脉'].filter((q,i,a)=>a.indexOf(q)===i).slice(0,2).map(q=>'<button data-q="'+q+'">'+q+'</button>').join('')
  }
  let html=asked?'<div class="asked">'+icon('sparkle',14)+esc(asked)+'</div>':''
  if(i===0)html+='<div class="routeBar"><button data-go="all">'+icon('meridian',15)+'十二经总览</button><button data-channel="'+route.next.id+'">'+(tour?(route.index+1)+'/12　':'')+route.next.name+' '+icon('right',13)+'</button></div>'
  if(!extra&&i>=0&&i!==2)html+='<div class="tabs">'+options[i].map(key=>btn(key,course.cards[key].tab,key===k?'selected':'')).join('')+'</div>'
  $('linkFocus').hidden=card.action!=='route'||!route.organ
  if(!$('linkFocus').hidden){
    $('linkFocus').textContent=(layers.overlay?'关闭':'联动')+entries[route.organ].label
    $('linkFocus').setAttribute('aria-pressed',String(!!layers.overlay))
  }
  if(i===1)html+='<button class="underlay" id="qiIntro">气机图例 · 升降出入</button>'
  if(card.action==='route'&&route.organ)html+='<button class="underlay" aria-pressed="'+!!layers.overlay+'" id="underlay">'+icon('layers',15)+(layers.overlay?'关闭':'开启')+entries[route.organ].label+'联动 · 传统关联示意</button>'
  const arrow='<span class="arrow">'+icon('arrow',19)+'</span>'
  if(point!==null){
    const p=points[point]
    html+='<div class="heroRow"><h3>'+p.name+' <em>'+p.id+'</em></h3><button id="focusPoint">'+icon('focus',15)+'聚焦</button></div>'
    if(extra)html+='<p class="desc">'+placement(side)+' · '+route.name+'　'+p.id+'。'+(p.id==='GV28'?'龈交仍用唇部代标。分层视图提供口周拟合后的牙龈候选，待复核。':'体表坐标为示意，待复核。')+'</p>'
    else html+='<p class="desc">'+sideName(side)+'侧'+course.region[point]+' · 肺经第 '+(point+1)+' 穴。'+(point===0?'这是体表首穴。':point===10?'这是体表主线的末穴。':'上接'+points[point-1].name+'，下接'+points[point+1].name+'。')+'</p>'
    const mark=visual?.anchor(point,side)
    const localKind=['GV26','GV27','GV28','CV24'].includes(p.id)?'口腔':mark?.position&&regionAt(...mark.position)
    if(mark)html+='<button class="underlay" id="autoTissue" aria-pressed="'+autoTissue+'">'+(autoTissue?'退出随穴透视':'开启随穴透视')+'</button>'
    if(mark&&autoTissue){
      const area=pointLayers(mark.position).region
      html+='<p class="desc" id="tissueArea">'+area+' · 体表、肌肉与骨骼'+(area==='踝部'?'，附跟腱及韧带示意':'')+'。按区域显示，不代表穴位与结构直接接触。</p>'
    }
    if(localKind)html+='<button class="underlay" id="localDetail" data-local-kind="'+localKind+'">查看'+localKind+'分层</button>'
    html+='<div class="pointOptions"><button id="swap">'+icon('rotate',15)+'切到'+sideName(side==='L'?'R':'L')+'侧</button><button id="note">'+icon('note',15)+'复核笔记</button>'+btn(extra?route.id:'main','返回概览')+'</div>'
  }else{
    html+='<h3 class="hero">'+card.title+(card.end?arrow+card.end:'')+'</h3><p class="desc">'+card.text+'</p>'
  }
  if(k==='main'||extra){
    if(point===null&&!route.midline)html+='<div class="junction"><span>在'+route.junction+'交接</span><button data-channel="'+route.next.id+'">接'+route.next.name+' →</button></div>'
    html+='<div class="listHead"><h4>'+(extra?'示意穴位':'沿线穴位')+'</h4><span>'+points.length+' 穴</span></div><div class="pointList">'+points.map((p,j)=>
      '<button class="point" data-idx="'+j+'" aria-pressed="'+(point===j)+'"><small>'+p.id+'</small>'+p.name+'</button>').join('')+'</div>'
  }else if(i===2){
    html+='<div class="listHead"><h4>不同解释</h4></div><div class="cases">'+options[i].map(key=>btn(key,'<span>'+(key==='cough'?'中医':'现代')+'</span>'+course.cards[key].tab+icon('right',15),key===k?'selected':'')).join('')+'</div>'
  }else if(i<0){
    html+='<div class="cases">'+modes.map((key,j)=>btn(key,labels[j]+icon('right',15))).join('')+'</div>'
  }else{
    html+='<div class="listHead"><h4>'+(k==='distribution'?'现有资料的边界':'资料关联')+'</h4></div>'
    for(const edge of card.edges){
      const [a,b,c]=evidence(edge)
      html+='<div class="relation"><b>'+a+'</b><span>'+b+'</span><b>'+c+'</b></div>'
    }
    if(i===1)html+='<p class="note">箭头代表传统理论中的运动趋向，速度由演示设定。</p>'+btn('cough','了解咳嗽的不同解释 '+icon('right',15),'jump')
    if(i===3)html+=btn(k==='formula'?'herb':'main',(k==='formula'?'查看桔梗归经':'回看肺经循行')+icon('right',15),'jump')
    if(i===0)html+=btn('main','回看体表主线 '+icon('right',15),'jump')
  }
  if(card.action==='route'&&!route.midline)html+='<div class="routeBar bottom"><button data-channel="'+route.partner.id+'">表里经 · '+route.partner.name+'</button>'+(route.organ?'<button data-structure="'+route.organ+'">解剖参照 · '+entries[route.organ].label+'</button>':'')+'</div>'

  if(card.action==='route')html+='<button class="atlasLink related" data-graph="'+(point!==null?points[point].id:route.id)+'">在知识图谱中查看 →</button>'
  if(k==='formula')html+='<div class="routeBar"><button data-herb="herb">桔梗归经</button><button data-herb="gc">甘草归经</button></div>'
  const linked={herb:'herb',formula:'jgt',reverse:'reverse',cough:'cough',cold:'cold',asthma:'asthma',reflux:'reflux'}[k]
  if(linked)html+='<button class="atlasLink related" data-graph="'+linked+'">在知识图谱中查看 →</button>'
  $('content').innerHTML=returnLink()+html
  if($('qiIntro'))$('qiIntro').onclick=()=>illustrate('qi')
  $('info').scrollTop=0
  if(point!==null){
    $('swap').hidden=!!route.midline
    if($('autoTissue'))$('autoTissue').onclick=()=>{
      setPlaying(false)
      autoTissue=!autoTissue
      showContent();sync()
      if(autoTissue)visual.focusPoint(point,side)
    }
    if($('localDetail'))$('localDetail').onclick=()=>{setPlaying(false)
      const kind=$('localDetail').dataset.localKind
      visual?.approach(point,side,back=>openDetail(kind,visual.detailSource,side,back))
    }
    $('focusPoint').onclick=()=>{setPlaying(false);visual?.focusPoint(point,side)}
    $('swap').onclick=()=>{
      if(walks.reader.switchHand())return
      choose(point,side==='L'?'R':'L');visual?.focusPoint(point,side)
    }
    $('note').onclick=openNote
  }
}
const guide=narrator($('guideVoice'),$('guideCaption'),()=>{
 const lang=activeLanguage()
 const local=text=>lang==='zh-Hant'?traditionalText(text):text
 if(lang==='en'){
   if(card.action==='route')return displayShot({kind:'route',id:route.id},lang).cues.map(v=>v[1]).join(' ')
   const plate=layers.plate
   if(plate?.study){
     const name=studyText(studyLabel(plate,layers.closeSide),lang)
     const part=plate.pieces[plate.focus]
     const hint=studyText(partHint(plate.study,part),lang)
     return name+'. '+(plate.family?'Group view. '+studyText(part.family,lang)+'. ':plate.solo>=0?'Isolated view. ':'Gold marks your selection. ')+hint+' Placement pending review.'
   }
   return 'Visible layers. '+layers.selected.map(id=>structureNames[id]).join(', ')+'. Rotate the model or tap a part to isolate it. Alignment pending review.'
 }
 if(card.action==='route')return local(route.name+'。'+route.summary+' 体表示意从'+points[0].name+'到'+points.at(-1).name+'。')
 if(layers.plate?.study){
   const p=layers.plate
   return local(studyLabel(p,layers.closeSide)+'。'+(p.family?'正在对照'+p.pieces[p.focus].family+'。':'')+(p.solo>=0?'目前单独显示。':'金色高亮，周围半透明结构供对照。')+partHint(p.study,p.pieces[p.focus])+'位置待复核。')
 }
 const names=layers.selected.map(id=>entries[id].label).join('、')
 return local($('headline').textContent+'。当前显示'+names+'。单指旋转模型，轻点结构可以单独观察。空间配准仍待复核。')
})
function setPlaying(on){
  if(card.action==='route'&&playing!==on){
    if(on)guide.read()
    else guide.clear()
  }
  playing=on
  walks.reader.setButton(playing)
  const title=(on?'暂停':'播放')+(card.action==='route'?'循行':card.action==='tropism'?'归经':'气机')
  $('play').innerHTML=icon(on?'pause':'play',18)
  $('play').title=title;$('play').setAttribute('aria-label',title)
  $('play').dataset.playing=on?'true':'false'
  $('play').setAttribute('aria-pressed',String(on))
}
function seek(value,align=false){
  time=value
  layers.blend=sandbox.blend
  if(sandbox.active){layers.diagrams=sandbox.diagrams;sandbox.align(time)}
  visual?.setTime(value)
  $('seek').value=Math.round(value*1000);$('progress').style.width=(value*100)+'%'
  if(card.action==='route'&&visual){
    const i=visual.progress.reduce((best,s,j)=>Math.abs(s-time)<Math.abs(visual.progress[best]-time)?j:best,0)
    if(align&&i!==point){
      side=routeSide(route,side,point,i)
      point=i;sync();showContent()
    }
    walks.reader.align(value,i)
    $('motionName').textContent=align||point!==null?points[i].name:'循行演示'
  }else if(card.action==='tropism'){
    const {active}=herbPhase(layers.codes,time)
    $('motionName').textContent=layers.unison?'全部归经':channels[active].name.slice(3)
    document.querySelectorAll('[data-beat]').forEach((b,i)=>{
      const selected=String(layers.unison||layers.codes[i]===active)
      if(b.getAttribute('aria-pressed')!==selected)b.setAttribute('aria-pressed',selected)
    })
  }else if(card.action==='simulation'){
    const baseline=layers.normal||layers.blend===0
    const i=baseline?0:phase(value)
    const name=sandbox.title||stage(layers.caseId,value,baseline)[0]
    if($('motionName').textContent!==name||!document.querySelector('.steps [aria-pressed=true]')){
      $('motionName').textContent=name
      document.querySelectorAll('[data-stage]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    }
  }else $('motionName').textContent=card.action==='route'?'循行演示':'气机示意'
}
function go(key,idx=null,s='L',q='',frame=true){
  $('viewer').classList.remove('sourcePlate')
  networkReturn=layers.networkLabels=null
  if(!directing&&showcase.active)showcase.stop()
  layers.extra=null;layers.forkHands=false;layers.fork=false;layers.forkTime=null
  layers.slice=layers.plate=null
  $('linkFocus').hidden=true
  walks.leave()
  if(key!=='simulation')sandbox.leave()
  if(frame&&!walks.clock.changing)sheet.reset()
  if(!Object.hasOwn(channels,key)&&!['all','anatomy'].includes(key))layers.xray=null
  if(layers.xray&&(key==='all'||Object.hasOwn(channels,key)))layers.xray.meridian='auto'
  $('closeViews').hidden=true
  landing.leave()
  $('sceneAnswer').hidden=true
  if(!tutor.following)tutor.close()
  if(!['simulation','herb','graph'].includes(key))returnTo=null
  if(!$('proposeBar').hidden)stopPick()
  stopCycle()
  tour=false
  if(frame)layers.overlay=null
  generation++
  $('dialog').close();toggleLayers(false);$('toast').hidden=true
  if(key==='central'){layers.central=true;key='all'}
  else if(key==='all'&&q)layers.central=false
  const extended=Object.hasOwn(channels,key)&&key!=='LU'
  route=extended?channels[key]:channels.LU
  points=route.points
  visual?.activate(route.id)
  const info={key:'channel',topic:0,action:'route',sources:['GX'],title:points[0].name,end:points.at(-1).name,text:route.summary}
  card=extended?info:key==='all'?{key,topic:0,action:'all',sources:['GX']}:['anatomy','relations','simulation','graph','formula','pathways'].includes(key)?{key,action:key}:resolve(key==='LU'?'main':key)
  if(card.action==='tropism'){
    layers.herb??='herb';layers.codes=herbs[layers.herb].codes
    layers.unison=false
  }
  point=card.action==='route'?idx:null;side=route.midline?'M':s;asked=q
  if(frame){
    if(!walks.clock.changing)$('info').scrollTop=0
    layers.stomach=card.action==='digestive'
    layers.organs=!extended&&!['all','digestive','clear','tropism'].includes(card.action)
    if(extended||key==='all')layers.bones=false
    else if(key==='LU')layers.bones=true
  }
  const tracing=card.action==='route'
  $('guideVoice').hidden=tutor.active||!(tracing||card.action==='anatomy')
  if($('guideVoice').hidden)guide.stop()
  const qi=['sink','spread','reverse','simulation','tropism'].includes(card.action)
  $('routePicker').value=route.id
  $('cinema').hidden=!tracing||route.index>=12
  $('routeNumber').textContent=String(route.index+1).padStart(2,'0')+' / 12'
  if(frame)setFollow(false)
  $('motion').hidden=!(tracing||qi)
  for(const name of ['prev','next','ticks'])$(name).hidden=!tracing
  $('motion').classList.toggle('short',qi)
  $('hint').innerHTML=matchMedia('(any-pointer: coarse)').matches?'单指旋转 · 双指缩放或平移':icon('mouse',14)+'<span>拖动旋转　·　滚轮缩放'+(tracing?'　·　点击穴位':'')+'</span>'
  setPlaying(qi&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
  loop=qi;$('loop').setAttribute('aria-pressed',String(loop))
  showContent();sync(frame)
  if(card.action==='anatomy')guide.read()
  else if(tracing&&!playing)guide.clear()
  seek(point===null?0:visual?.progress[point]||0)
  if((q||autoTissue)&&point!==null)visual?.focusPoint(point,side)
  if(matchMedia('(max-width: 820px)').matches&&frame&&visual&&!walks.clock.changing&&!tutor.following)window.scrollTo(0,0)
}
function choose(i,s){
  if(intro.active||easy.active)return
  if(showcase.active)return turns.pick(points[i].id,s)
  go(route.id,i,s,'',false)
  if($('scale').textContent!=='100%'||$('viewSide').textContent!=='正面')visual?.focusPoint(i,s)
}
function step(d){
  const i=point===null?(d<0?points.length-1:0):(point+d+points.length)%points.length
  choose(i,routeSide(route,side,point,i))
}
function togglePlay(){
  if(!visual)return
  if(playing){setPlaying(false);return}
  if(card.action==='tropism'&&layers.unison){$('together').click();return}
  if(time>=.9999)seek(0,true)
  if(card.action==='route'){if(!following())visual.reset();seek(time,true)}
  setPlaying(true)
}
$('play').onclick=togglePlay
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
$('seek').oninput=e=>{
  const value=e.target.value/1000
  setPlaying(false)
  walks.reader.scrub(value)
  seek(value,true)
  if(following())visual.follow(performance.now(),true)
}
$('speed').onclick=()=>{speed=({1:1.5,1.5:2,2:.5,.5:1})[speed];$('speed').textContent=speed+'×'}
$('loop').onclick=()=>{tour=false;loop=!loop;$('loop').setAttribute('aria-pressed',String(loop))}
const reduceCamera=matchMedia('(prefers-reduced-motion: reduce)')
function setFollow(on){
  $('follow').setAttribute('aria-pressed',String(on&&!reduceCamera.matches))
  $('follow').disabled=reduceCamera.matches
  $('follow').title=reduceCamera.matches?'系统已开启减少动态效果':'实圈为近侧光点，虚圈为被遮挡的投影。图谱换段时暂时隐去光点，不跨越空白连线。拖动模型会暂停，再点播放可继续。'
}
reduceCamera.addEventListener('change',()=>setFollow(false))
const following=()=>$('follow').getAttribute('aria-pressed')==='true'
$('follow').onclick=()=>{
  setFollow(!following())
  if(!following())visual?.reset()
  else if(!playing)togglePlay()
}
function linkOrgan(on){
  if(on)layers.xray=null
  layers.overlay=on?route.organ:null
  showContent();sync(true)
}
function playThrough(id,follow=true){
  const linked=!!layers.overlay
  go(id)
  if(linked&&route.organ)linkOrgan(true)
  tour=true
  setFollow(follow)
  togglePlay()
}
$('routePicker').replaceChildren(...Object.values(channels).filter(r=>r.index<12).map(r=>new Option(r.name,r.id)))
$('routePicker').onchange=()=>playThrough($('routePicker').value,following())
$('previousRoute').onclick=()=>playThrough(route.prev.id,following())
$('nextRoute').onclick=()=>playThrough(route.next.id,following())
function stopTracking(){
  if(card.action==='route'&&following())setPlaying(false)
}
for(const event of ['pointerdown','wheel'])$('atlas').addEventListener(event,stopTracking,{passive:true})
for(const id of ['spin','reset','plus','minus'])$(id).addEventListener('click',stopTracking)
function tick(now){
  const delta=Math.min(.12,(now-prevFrame)/1000);prevFrame=now
  if(document.hidden||timeAtlas.active||readingMode.blocked||preview.active||walks.active||visual.passage.active){requestAnimationFrame(tick);return}
  if(playing&&!document.hidden&&!walks.reader.tick(delta*speed)){
    let t=time+delta*speed/(card.action==='route'?visual.duration:card.action==='tropism'?layers.codes.length*3:card.action==='simulation'?15:5.2)
    if(t>=1&&tour&&route.index<11){
      const message=route.name+' · '+route.junction+'交接 · '+route.next.name
      playThrough(route.next.id,following())
      toast(message)
      t=0
    }else if(t>=1&&!loop){t=1;tour=false;setPlaying(false)}
    seek(loop?t%1:t,true)
  }
  if(playing&&following()&&!document.hidden)visual.follow(now)
  showcase.tick(delta)
  visual.render(now,showcase.paused)
  requestAnimationFrame(tick)
}
function dialog(title,html){
  tutor.interrupt()
  stopCycle();setPlaying(false)
  $('detail').onclick=null
  $('dialogTitle').textContent=title;$('detail').innerHTML=html
  $('dialog').showModal()
  $('dialog').scrollTop=0
}
$('close').onclick=()=>$('dialog').close()
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close()})
$('source').onclick=()=>{
  showReferences()
  const basis=sceneBasis({
    action:card.action,key:card.key,route:route.id,point,selected:layers.selected,
    topic:walks.almanac.snapshot(),minute:walks.clock.snapshot(),reading:walks.reader.snapshot(),
    study:layers.plate?.study&&{id:layers.plate.study,side:layers.closeSide},
    formula,path,caseId:layers.caseId,herb:card.action==='tropism'&&layers.herb,
    edges:card.action==='graph'?graphView(graph).list:card.action==='tropism'?edges.filter(e=>e.from===layers.herb&&e.relation==='归经'):[],
    simple:easy.index,symbol:layers.xray?.symbol,ink:appearance.enabled
  })
  addReview($('detail'),basis)
}
function showReferences(){
  if(['formula','pathways'].includes(card.action))return dialog('教学资料与出处',studyEvidence(card.action,card.action==='formula'?formula:path))
  if(card.action==='tropism')return dialog('归经与资料依据',graphEvidence(edges.filter(e=>e.from===layers.herb&&e.relation==='归经')))
  if(card.action==='graph')return dialog('关系依据',graphEvidence(graphView(graph).list))
  if(card.action==='simulation')return dialog('病机与教学依据',caseInfo(layers.caseId))
  if(card.action==='relations')return dialog('理论依据与图例',relationInfo)
  if(card.action==='anatomy')return dialog('解剖图层来源',anatomyInfo(layers))
  if(card.key==='all')return dialog('经脉 · 资料与依据','<p>十二经按流注次序列出，任督两脉按前后正中线单列。经脉与现代解剖网格分开建模，全部为待审核示意。</p>'+sourceLinks)
  if(card.key==='channel')return dialog('经脉与标注依据',(point===null?'':'<p>'+points[point].name+' · '+points[point].id+'_'+side+' · '+book.model.id+'</p>')+routeInfo(route)+sourceLinks)
  const keys=[...new Set([...card.sources,...(point!==null?book.model.source:[])])]
  dialog('资料与依据','<div class="status">内部草稿 · 知识与空间标注待复核</div>'+
    (point===null?'':'<p>'+points[point].name+' · '+points[point].nodes[side==='L'?0:1]+' · '+book.model.id+'<br>穴名与次序见教学资料。模型中的坐标为示意标注。</p>')+
    keys.map(key=>{
      const s=book.sources[key]
      return '<article><h3>'+s.locator+'</h3>'+
        card.edges.filter(e=>e.source===key).map(e=>'<p><code>'+e.id+'</code> '+evidence(e).join(' · ')+'<br><small>'+e.context+'</small></p>').join('')+
        '<a href="'+esc(s.url)+'" rel="noreferrer noopener" target="_blank">打开原始资料 '+icon('link',15)+'</a></article>'
    }).join('')+(card.action==='route'?sourceLinks:'')+'<p class="note">外部原文需要联网。资料页中的描述不能用于推断个体诊断或疗效。</p>')
}
$('examples').onclick=()=>dialog('可以这样问','<div class="questions">'+questionList.map(q=>'<button data-q="'+q+'">'+q+icon('arrow',16)+'</button>').join('')+'</div>')
function notes(){try{return JSON.parse(localStorage.getItem(noteKey))||{}}catch{return {}}}
function stopPick(){
  $('viewer').classList.remove('proposing')
  $('proposeBar').hidden=true;visual?.propose(null)
}
function startPick(text,old){
  $('dialog').close();$('viewer').classList.add('proposing')
  $('proposeBar').hidden=false
  const sub=$('proposeText')
  sub.textContent='点选'+placement(side)+'体表，记录'+points[point].name+'的建议位置'
  $('confirmPick').disabled=true
  visual.focusPoint(point,side)
  visual.propose(result=>{
    if(!result){toast(route.midline?'请点选人体正中线附近':'请在所选侧的人体表面点选');return}
    sub.textContent='候选网格面 '+result.triangle+' · 仅作复核'
    $('confirmPick').disabled=false
    $('confirmPick').onclick=()=>{stopPick();openNote(text,result)}
  })
  $('cancelPick').onclick=()=>{stopPick();openNote(text,old)}
  $('viewer').scrollIntoView({block:'nearest'})
}
function openNote(draft,proposed){
  if(typeof draft!=='string')draft=undefined
  const id=points[point].nodes[side==='R'?1:0],saved=notes()
  const anchor=visual?.anchor(point,side)
  if(draft===undefined)proposed=saved[id]?.proposed
  dialog('空间复核笔记','<h3>'+placement(side)+points[point].name+' · '+id+'</h3><p>模型 '+book.model.id+'　网格面 '+(anchor?.triangle??'未知')+'</p><div class="proposal"><button id="changePoint">'+icon('pin',15)+(proposed?'重新标记':'在模型上标记建议位置')+'</button>'+(proposed?'<span>候选面 '+esc(proposed.triangle)+'</span><button id="dropPoint">移除</button>':'')+'</div><label for="memo">标注意见</label><textarea id="memo" maxlength="800" placeholder="记录点位偏差、参考条款或待核实事项">'+esc(draft??saved[id]?.text??'')+'</textarea><p class="note">只保存在本浏览器，不改变审核状态。请勿记录个人健康信息。</p><div class="noteActions"><button id="save">保存笔记</button><button id="export">'+icon('download',15)+'导出全部笔记</button></div>')
  $('changePoint').disabled=!visual
  $('changePoint').onclick=()=>startPick($('memo').value,proposed)
  if(proposed)$('dropPoint').onclick=()=>openNote($('memo').value,null)
  function collect(){
    const text=$('memo').value.trim()
    if(text||proposed)saved[id]={text,anchor,proposed,updated:new Date().toISOString()}
    else delete saved[id]
    return saved
  }
  $('save').onclick=()=>{
    try{localStorage.setItem(noteKey,JSON.stringify(collect()));$('dialog').close();toast('已保存到本机')}
    catch{$('save').textContent='保存失败，请导出'}
  }
  $('export').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify({modelId:book.model.id,notes:collect()},null,2)],{type:'application/json'}))
    a.download='观络-空间复核笔记.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }
}
function buildLabel(){
 const meta=key=>document.querySelector('meta[name="guanluo-'+key+'"]').content
 const mode=local()?'本机服务':location.protocol==='file:'?'离线单文件':window.matchMedia('(display-mode: standalone)').matches?'已安装的网页应用':'网页预览'
 return '<p class="status" id="edition">观络 v'+esc(meta('version'))+' · '+mode+' · <span>构建 '+esc(meta('build'))+'</span></p>'
}
$('help').onclick=()=>openGuide({chat,dialog,observation:observation.privacy,packs,version:buildLabel(),play:runPlan,visit:walks.show})
function focusViewer(on){
 if(!on)guide.stop()
 if(!on&&document.body.classList.contains('focusViewer')&&card.action==='route')setPlaying(false)
 document.body.classList.toggle('focusViewer',on)
 $('leaveFocus').hidden=!on
 if(on)toast('单指旋转 · 双指缩放或平移')
}
$('linkFocus').onclick=()=>$('underlay')?.click()
$('leaveFocus').onclick=()=>focusViewer(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('leaveFocus').hidden&&!document.querySelector('dialog[open]'))focusViewer(false)})
$('pins').addEventListener('click',()=>focusViewer(false),true)
$('fullscreen').onclick=async()=>{
  if(matchMedia('(any-pointer: coarse)').matches&&!document.body.classList.contains('readingGraph'))return focusViewer(true)
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('当前浏览器不支持全屏')}
}
document.onfullscreenchange=()=>{$('fullscreen').innerHTML=icon(document.fullscreenElement?'exit':'full');$('fullscreen').title=document.fullscreenElement?'退出全屏':'全屏'}
const native=document.body.dataset.localModel==='apple'
if(native){
  $('aiOption').lastChild.textContent=' 启用 Mac 本机中文语义匹配和图谱搜索'
  $('ai').onchange=()=>{if($('gResults'))$('gResults').hidden=true}
}
const hasModel=(native||document.body.dataset.localModel==='true')&&local()
$('aiOption').hidden=!hasModel
let savedRoute=null
function captureRoute(){
  return {id:route.id,time,point,side,follow:following(),tour,speed,loop,camera:visual?.view(),layers:snapshotLayers(layers)}
}
function rememberRoute(){
  if(card.action!=='route'||showcase.active)return
  if(!savedRoute||playing)savedRoute=captureRoute()
  setPlaying(false)
}
function restoreRoute(saved,play=true){
  savedRoute=null
  go(saved.id,saved.point,saved.side)
  Object.assign(layers,saved.layers)
  tour=saved.tour;speed=saved.speed;loop=saved.loop
  $('speed').textContent=speed+'×'
  $('loop').setAttribute('aria-pressed',String(loop))
  setFollow(saved.follow);sync();showContent()
  seek(saved.time,false)
  visual?.restoreView(saved.camera)
  setPlaying(play)
}
$('teacherBtn').addEventListener('click',guide.stop,true)
const conversation=sceneConversation({
  capture(){
    if(!visual||showcase.active||!$('proposeBar').hidden)return null
    const state=captureBody(true)
    if(!state)return null
    return {...state,ink:appearance.enabled,running:playing,vitals:!$('vitals').hidden&&$('pulse').getAttribute('aria-pressed')==='true'}
  },
  revision:()=>generation,
  spatial:params=>visual.spatial(params),
  restore:s=>restoreVisit(s,true),
  act(action){
    if(tutor.active)rememberRoute()
    guide.stop();setPlaying(false)
    if(action.type==='hold'||action.type==='motionPlay'){
      const target=action.go
      if(target?.symbol==='qi')illustrate('qi')
      else if(target?.study)openStudy(target.study,'L',target.focus)
      if(action.type==='hold'){
        const current=captureBody(true)
        if(current)applyFrame(frameFor(current,action.id))
      }else if(action.group==='qi'){
        if(layers.xray?.symbol==='qi'&&!!layers.xray.moving!==action.play)$('symbolPlay').click()
      }else{
        const toggle=action.group==='air'?'airToggle':'beatToggle'
        const pose=visual.pose()
        if($('vitals').hidden||$(toggle).hidden)return
        visual.restorePose({...pose,...(action.play?{[action.group==='air'?'breathing':'beating']:true}:{}),paused:!action.play})
      }
      return
    }
    if(action.type==='topic')return walks.almanac.restore(action.target)
    if(action.type==='detail'){
      if(action.portrait){
        openStudy(action.study,action.side,action.focus)
        visual.portrait(action.portrait)
        return
      }
      const p=layers.plate
      if(action.family)return openStudy(action.study,action.side||layers.closeSide,action.focus,false,true)
      if(p?.study!==action.study)return openStudy(action.study,action.side||layers.closeSide,action.focus)
      if(p.focus===action.focus&&!action.side)return
      if(action.side&&action.side!==layers.closeSide)return openStudy(p.study,action.side,action.focus,p.solo>=0,p.family&&p.pieces[action.focus].family===p.pieces[p.focus].family)
      if(action.focus!==p.focus)pickPart(action.focus)
      return
    }
    if(action.type==='swap'){
      layers.closeSide=action.side
      paintAnatomy();sync(true);return
    }
    layers.mix=false;layers.xray=null
    if(action.type==='route'){
      go(action.id,action.point,action.side,action.point==null?'':channels[action.id].points[action.point].name)
    }else if(action.type==='component'){
      dissect([action.id])
      layers.plate=makePlate([action.id],action.solo,0)
      if(action.context)layers.plate.context=true
      repaintPlate()
    }else if(action.type==='parts'){
      dissect(action.ids,'',action.side)
      if(action.portrait)visual.portrait(action.portrait)
      if(action.cut){layers.slice={axis:'z',depth:35};paintAnatomy();sync()}
    }
  }
})
const chat=dialogue(()=>{
  if(card.action==='route')return 'atlas-'+(point==null?route.id:route.points[point]?.id)
  if(card.action==='anatomy'&&layers.selected.length===1)return 'atlas-'+layers.selected[0]
  return 'none'
})
function showChat(view){
  if(!visual||!view)return
  conversation.remember()
  guide.stop();setPlaying(false)
  layers.xray=null;layers.mix=false
  if(view.target)openConcept(view.target)
  else {dissect([...view.ids]);visual.portrait(view.view)}
}
const tutor=initTeacher({
  chat,showChat,openStudy:target=>timeAtlas.fromBook(target),
  toast,conversation,
  rememberRoute,
  onDirect(cmd){
    if(['route','organ','add','plus','minus','front','back'].includes(cmd.op))conversation.remember()
    if(cmd.op!=='resume')rememberRoute()
    const response=(text,topic)=>({text,topic})
    switch(cmd.op){
      case 'plan':
        queueMicrotask(()=>runPlan(cmd.steps))
        return response('按提问顺序展示'+cmd.title+'。')
      case 'route':
        savedRoute=null
        go(cmd.id)
        setFollow(true)
        togglePlay()
        return response(cmd.title+'。拖动可以暂停，也可以说“暂停演示”。',cmd.id)
      case 'plus':case 'minus':case 'front':case 'back':
        setPlaying(false)
        if(['front','back'].includes(cmd.op))visual?.face(cmd.op==='back')
        else $(cmd.op).click()
        return response('镜头已调整。')
      case 'pause':
        setPlaying(false)
        if(!$('vitals').hidden&&$('pulse').getAttribute('aria-pressed')==='true')$('pulse').click()
        return response('已暂停。说“继续演示”可以接着看。')
      case 'next':case 'previous':
        if(card.action!=='route'||route.midline)return response('请先说“演示肺经”选择一条经脉。')
        playThrough((cmd.op==='next'?route.next:route.prev).id,true)
        savedRoute=null
        return response('正在播放'+route.name+'。',route.id)
      case 'fork':
        if((card.action==='route'?route.id:savedRoute?.id)!=='LU')return response('请先选择肺经，再看腕后支脉。')
        go('branch')
        return response(course.cards.branch.text,'LU')
      case 'resume':
        if(savedRoute){
          const saved=savedRoute
          restoreRoute(saved)
          return response('接着看'+route.name+'。',route.id)
        }
        if(!$('motion').hidden){if(!playing)togglePlay();return response('继续演示。')}
        if(!$('vitals').hidden){
          if($('pulse').getAttribute('aria-pressed')!=='true')$('pulse').click()
          return response('继续观察呼吸与心跳。')
        }
        return response('请先选择一段演示。')
      case 'organ':case 'add':{
        if(cmd.op==='add'&&card.action==='route'&&cmd.ids.length===1){
          layers.xray=null;layers.overlay=cmd.ids[0];sync()
          if(savedRoute)savedRoute.layers=snapshotLayers(layers)
          setPlaying(false)
        }else{
          const keep=cmd.op==='add'&&card.action==='anatomy'?layers.selected:[]
          dissect([...new Set([...keep,...cmd.ids])])
          if(cmd.oblique)visual?.oblique()
        }
        return response(cmd.title+'。旋转模型可以换个角度观察。')
      }
    }
  },
  currentTopic(){
    if(card.action==='relations')return ['generate','restrain','pair'][kind]
    if(card.action==='spread'||card.action==='sink')return 'lungQi'
    return lectureFor(({formula:formula.id,pathways:path.id,simulation:layers.caseId,tropism:layers.herb,route:route.id,graph:graph.id})[card.action])
  },
  freeze(){
    const position=$('motion').hidden?null:{time,playing,camera:visual?.view(),layers:snapshotLayers(layers)}
    setPlaying(false)
    return position
  },
  restore(position){
    if(position&&!$('motion').hidden){
      Object.assign(layers,position.layers);sync()
      seek(position.time,false)
      visual?.restoreView(position.camera)
      setPlaying(position.playing)
    }
  },
  onView(id,slide,side){
    if(!slide)return nodes.get(id)?.action?openConcept(id,side):explore(id)
    if(slide.kind!==undefined)return selectRelation(slide.kind,slide.index)
    if(nodes.get(id).action?.[0]==='formula'){
      const group=slide.group??0
      formula={...formulaState(id),group,focus:formulas[id].groups[group].ids[0]}
      go('formula')
    }else if(slide.branch!==undefined){
      path={id,branch:slide.branch,step:slide.step}
      go('pathways')
    }else if(lessons[id]){
      runCase(id,!!slide.normal)
      if(slide.phase!==undefined){
        setPlaying(false)
        seek((slide.phase+.85)/3)
      }
    }else{
      openConcept(id)
      if(card.action==='route'&&point===null&&!matchMedia('(prefers-reduced-motion: reduce)').matches)setPlaying(true)
    }
  },
  onEvidence(ids,slide){
    if(slide){
      if(slide.route)return dialog('循行与编号依据',routeInfo(channels[slide.route])+sourceLinks+graphEvidence(edges.filter(e=>ids.includes(e.id))))
      if(slide.kind!==undefined)return dialog('脏腑关系依据',relationInfo+graphEvidence(edges.filter(e=>ids.includes(e.id))))
      const id=slide.id,kind=nodes.get(id)?.action?.[0]
      if(kind==='formula'||kind==='pathways')return dialog('本节依据',studyEvidence(kind,{id}))
      if(lessons[id])return dialog('本节依据',caseInfo(id)+graphEvidence(edges.filter(e=>ids.includes(e.id))))
    }
    dialog('讲解依据',graphEvidence(edges.filter(e=>ids.includes(e.id))))
  },
  onGraph:explore,
  onExit(){savedRoute=null;showContent();sync()},
  onEnter(){walks.leave();landing.leave();generation++;$('dialog').close();sync()}
})
async function ask(raw,manual=false){
  const q=raw.trim()
  if(!q)return
  tutor.stopMic()
  returnTo=null
  $('query').value=''
  if(manual&&!showcase.active&&!tutor.active&&!cloudOnly()&&timeAtlas.lookup(q,true))return
  if(manual&&!showcase.active&&!tutor.active&&tutor.openBookQuestion(q))return
  if(tutor.active)return tutor.ask(q)
  if(manual&&!showcase.active&&!cloudOnly()&&timeAtlas.lookup(q))return
  if(!showcase.active&&guideMaker.request(q))return
  if(!showcase.active&&fieldRequest(q))return pocket.explain(q)
  if(!showcase.active&&observation.handle(q))return
  if(!showcase.active){
    const lesson=conversation.lesson(q)
    if(lesson.steps.length||lesson.clarification||lesson.reference||lesson.review)return pocket.explain(q,null,lesson)
  }
  const localIntent=sceneIntent(q)
  if(localIntent&&visual&&!showcase.active){
    const reply=conversation.run(localIntent)
    if(document.body.classList.contains('home'))return pocket.explain(q,reply)
    const box=$('sceneAnswer')
    box.replaceChildren()
    box.hidden=false
    drawSceneAnswer(box,reply,ask,()=>{box.hidden=true})
    $('info').scrollTop=0
    sheet.reset()
    return
  }
  // A question typed into the atlas must reach the same conversation as
  // the modal. Keep navigation shortcuts and preset buttons local.
  if(manual&&!showcase.active&&unsupportedCommand(q))return pocket.explain(q)
  const askAtlas=manual&&cloudOnly()&&!showcase.active
  if(!showcase.active&&greeting(q))return pocket.explain(q)
  if(askAtlas&&(chat.active||guard(q)==='private'||guard(q)==='urgent'||atlasFact(q,chat.currentView())))return pocket.explain(q)
  if(/^(?:请|帮我)?(?:播放|演示|看看)?(?:肺经双线|肺经主线和支脉|一条肺经，?为何画到两指)[？?。]?$/.test(q))return preview.open()
  const request=routeIntent(q)
  if(request?.play)return playThrough(request.route.id)
  const result=parseQuery(askAtlas?topicText(q):q)
  const study=studyQuery(normalize(q))
  if(study&&!['safety','distribution'].includes(result.key))return enterStudy(...study)
  const network=graphQuery(q)
  if(network){
    if(network.unmatched&&askAtlas)return pocket.explain(q)
    return network.unmatched?go('unknown',null,'L',q):explore(network.id,network.end,false,network.side)
  }
  const herbId=herbIn(q)
  if(herbId&&!['safety','distribution'].includes(result.key))return showHerb(herbId)
  if(!['safety','herb','formula','distribution'].includes(result.key)){
    const lesson=Object.entries(lessons).find(([,l])=>q.includes(l.title))
    if(lesson)return runCase(lesson[0])
    if(/木火刑金/.test(q))return runCase('fireCase')
    if(/肝郁脾虚|肝郁脾虛|肝脾失调/.test(q))return runCase('liverCase')
    if(/心肾不交|水火不济/.test(q))return runCase('heartCase')
    if(/肺气上逆/.test(q))return runCase('reverse')
    const match=matchRelation(q)
    if(match)return selectRelation(match.kind,match.index)
    const channel=lookup(q)
    if(channel)return go(channel.id,channel.index,channel.side,q)
    const term=q.replace(/^(请)?(查看|显示|看看|展示|单独看)?/,'').replace(/[？?。]/g,'').trim()
    const alias=new Map([['颅骨','skull'],['头骨','skull'],['眼球','eyes'],['手掌骨','hands'],['心','heart'],['肝','liver'],['肺','lungs'],['脾','spleen'],['肾','kidneys'],['肾脏','kidneys'],['胃','digestive'],['胃部','digestive'],['食管','digestive'],['大脑','brain'],['脑神经','nerves'],['胆','gall'],['肺部','lungs'],['气管','airway']])
    if(alias.has(term))return dissect([alias.get(term)])
    const sys=systems.findIndex(([name])=>term===name)
    if(sys>=0)return dissect(selected(sys))
    const part=catalog.find(([id,label])=>label===term)
    if(part)return dissect([part[0]])
  }
  if(askAtlas&&result.key==='unknown')return pocket.explain(q)
  const ticket=++generation
  if(hasModel&&$('ai').checked&&result.key==='unknown'){
    toast('正在匹配本机模型…')
    try{
      const response=await fetch('/intent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q}),signal:AbortSignal.timeout(8000)})
      const reply=await response.json()
      if(ticket!==generation||!$('ai').checked)return
      if(native){
        if(reply.key==='graph'&&Object.hasOwn(graphTopics,reply.node))return explore(reply.node,null,true)
        const group=['anatomy','nerves','muscles','bones','breathing'].indexOf(reply.key)
        const concept=['generation','restraint','partners'].indexOf(reply.key)
        if(group>=0){dissect(selected(group));return toast('本机语义匹配 · '+systems[group][0])}
        if(concept>=0){selectRelation(concept,0);return toast('本机语义匹配 · '+relationModes[concept])}
        if(['CV','GV','all'].includes(reply.key)){go(reply.key);return toast('本机语义匹配 · '+$('headline').textContent)}
      }
      if(Object.hasOwn(course.cards,reply.key))result.key=reply.key
    }catch{/* The local fallback has already been computed. */}
    if(ticket!==generation)return
    $('toast').hidden=true
  }
  if(result.key==='formula')return enterStudy('formula','jgt')
  go(result.key,result.point,result.side,q)
}
$('ask').onsubmit=e=>{e.preventDefault();ask($('query').value,true)}
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.closest('nav'))returnTo=null
  if(b.dataset.backStudy)return studyClick(b)
  if(['formula','pathways'].includes(card.action)&&b.closest('#content,#graphMap')&&!b.dataset.go&&!b.dataset.edge)return studyClick(b)
  if(b.dataset.go==='formula'&&!b.closest('nav'))return enterStudy('formula','jgt')
  if(b.dataset.herb)return showHerb(b.dataset.herb)
  if(b.id==='together'||b.dataset.beat!==undefined){
    layers.unison=b.id==='together'&&!layers.unison
    setPlaying(b.id==='together'&&!layers.unison)
    $('together').textContent=layers.unison?'恢复轮播':'全部点亮'
    $('together').setAttribute('aria-pressed',String(layers.unison))
    return seek(b.id==='together'?0:(Number(b.dataset.beat)+.5)/layers.codes.length)
  }
  if(b.dataset.bodyTopic)return relationsNetwork(b.dataset.bodyTopic)
  if(b.hasAttribute('data-network-return')&&networkReturn){
    const {saved}=networkReturn
    return relationsNetwork(saved.current.root,null,'3d',saved)
  }
  if(b.hasAttribute('data-network-origin')&&networkReturn?.origin){
    const original=networkReturn.origin
    if(original.kind!=='graph')return restoreVisit(original,false,networkReturn.verseBack)
    graph=original.state;history=original.history
    return go('graph')
  }
  if(b.dataset.graph)return explore(b.dataset.graph)
  if(b.dataset.open)return openConcept(b.dataset.open)
  if(b.dataset.edge)return dialog('关系依据',graphEvidence(edges.filter(e=>e.id===b.dataset.edge)))
  if(b.dataset.page){graph.page+=Number(b.dataset.page);paintGraph();return}
  if(b.id==='gBack'){graph=history.pop();paintGraph();return}
  if(b.dataset.case)return runCase(b.dataset.case)
  if(b.dataset.normal!==undefined)return runCase(layers.caseId,b.dataset.normal==='1')
  if(b.dataset.stage!==undefined){setPlaying(false);return seek((Number(b.dataset.stage)+.8)/3)}
  if(b.dataset.kind!==undefined)selectRelation(+b.dataset.kind,element)
  if(b.dataset.node!==undefined)selectRelation(kind,+b.dataset.node)
  if(b.id==='cycle'){
    if(cycleTimer)return stopCycle()
    cycleTimer=setInterval(()=>{
      if(document.hidden)return
      element=(element+(kind===1?2:1))%(kind===2?6:5)
      paintRelation();sync()
    },3000)
    paintRelation()
  }
  if(b.id==='central'){layers.central=!layers.central;go('all')}
  if(b.id==='tour'&&visual){
    playThrough('LU')
    if(matchMedia('(any-pointer: coarse)').matches)focusViewer(true)
  }
  if(b.id==='underlay'){
    linkOrgan(!layers.overlay)
    if(layers.overlay){
      setFollow(false)
      if(!playing&&!reduceCamera.matches)togglePlay()
      toast('同色光带表示传统关联，不代表解剖通道')
    }
  }
  if(b.dataset.channel)go(b.dataset.channel)
  if(b.dataset.structure)dissect([b.dataset.structure])
  if(b.dataset.sys!==undefined)dissect(selected(+b.dataset.sys))
  if(b.dataset.organ){
    const id=b.dataset.organ,keys=layers.selected
    if(!layers.mix)dissect([id])
    else if(!keys.includes(id))dissect([...keys,id])
    else if(keys.length>1)dissect(keys.filter(k=>k!==id))
    else toast('至少保留一个结构')
  }
  if(b.dataset.go==='herb'&&card.key!=='herb')return showHerb('herb')
  if(b.dataset.go)go(b.dataset.go)
  if(b.dataset.q)ask(b.dataset.q)
  if(b.dataset.idx!==undefined)choose(+b.dataset.idx,side)
})
document.addEventListener('keydown',e=>{
  if(preview.active||walks.active)return
  if(!$('proposeBar').hidden){if(e.key==='Escape')$('cancelPick').click();return}
  if($('readingDesk')?.open)return
  if(e.key==='Escape')toggleLayers(false)
  if(e.target.matches('input,button,textarea,a,select')||$('dialog').open||$('learning').open)return
  if(e.code==='Space'&&!$('motion').hidden){e.preventDefault();togglePlay()}
})
const sandbox=lab({
  run:id=>{layers.caseId=id;layers.normal=false;go('simulation')},
  select:(id,redraw=true)=>{layers.caseId=id;paintCase();if(redraw)sync()},
  seek,stop:()=>setPlaying(false),dialog
})
const flight=setupFlight({
  body:()=>visual?.mapData(),pause:()=>{guide.stop();setPlaying(false);tutor.interrupt();stopCycle()},
  save:output=>journal.save(output),share:()=>sharing.open(),voice:tutor.voice
})
const walks=journeys({openTimeAtlas:()=>timeAtlas.open(),creator:context=>context?creator.compose(context):creator.open(),packs:()=>packs(),flight:()=>flight.open(),dialog,go,openAnatomy:ids=>{
  guide.stop();focusViewer(false)
  layers.mix=false;layers.xray=null
  dissect(ids,'','L')
},playTheme:runPlan,showVisits:el=>journal.mount(el),stars:()=>favorites(),explore,openConcept,openLab:sandbox.open,illustrate,scroll:{share:()=>sharing.open(),voice:tutor.voice,save:output=>journal.save(output),capture:()=>{guide.stop();return visual.view()},restore:view=>visual.restoreView(view)},inside:()=>{guide.stop();visual.passage.open()},showPoint:(id,index,where)=>go(id,index,where,'古籍对读'),
  openLinks:(item,hand)=>{
    const path=excerptPath(item)
    if(!path)return
    const where=hand||sideForNetwork(pathAnchor(currentPath()),path.from,path.to)
    relationsNetwork(path.from,path.to,'2d',null,where)
  },
  clip:{
    playing:()=>playing,play:setPlaying,at:n=>visual.progress[n],
    start:t=>{tour=loop=false;$('loop').setAttribute('aria-pressed','false');setFollow(true);seek(t,true);if(following())visual.follow(performance.now(),true)},
    seek:t=>seek(t,true)
  }
})
commandPanel(action=>{
 if(typeof action==='object'){
   if(action.op==='plan')return runPlan(action.steps)
   if(action.op==='fork'){
     if(card.action!=='route'||route.id!=='LU')return toast('你指哪一段？请先选择肺经。')
     rememberRoute();go('branch');return
   }
   if(action.op==='add'&&card.action==='route'&&action.ids.length===1){
     layers.xray=null;layers.overlay=action.ids[0];setPlaying(false);sync();return
   }
   layers.xray=null
   return dissect([...new Set([...(action.op==='add'&&card.action==='anatomy'?layers.selected:[]),...action.ids])])
 }
 if(action.startsWith('play:'))return playThrough(action.slice(5))
 if(action.startsWith('show:'))return go(action.slice(5))
 if(['front','rear','side'].includes(action)){stopTracking();return visual?.portrait(action)}
 if(['plus','minus','reset'].includes(action))return $(action).click()
 if(action==='home'){focusViewer(false);layers.xray=null;return landing.home()}
 if(['hand','foot','face','chest','abdomen'].includes(action)){
   layers.xray=null
   return document.querySelector('#pins [data-region="'+action+'"]').click()
 }
 if(action==='rotate'||action==='still'){
   if(($('spin').getAttribute('aria-pressed')==='true')!==(action==='rotate'))$('spin').click()
   return
 }
 if(action==='pause')return setPlaying(false)
 if(action==='resume'){
   if(savedRoute)return restoreRoute(savedRoute)
   if(!playing&&!$('motion').hidden)togglePlay()
   return
 }
 if(action==='prev'||action==='next')return playThrough(route[action].id)
 if(!['all','route','anatomy'].includes(card.action))landing.home()
 clearSlice()
 if(layers.overlay)linkOrgan(false)
 layers.xray=action==='关闭'?null:levels(action==='透视'?'综合透视':action)
 sync()
},()=>{guide.stop();tutor.interrupt();tutor.stopMic()})
let directing=false
const showcase=projector({
 voice:tutor.voice,
 finishTurn:reason=>turns.finish(reason),
 enter(step){
   // An edition identifier is a text reference, never an anatomical part.
   // Keep the viewport intact while the projector advances the two readings.
   if(step.kind==='reading')return
   directing=true
   try{
     focusViewer(true)
     layers.xray=null
     const {kind,id}=step,pair=relationFor(step)
     const detail=detailFor(step),timePage=timeFor(step)
     const motion=frameShot(step)
     const course=channelFor(step)
     if(course){
       if(course.point)go(course.channel,course.index,step.side||nodes.get(course.point).action[3],'图谱定位')
       else if(course.channel){
         go(course.channel,null,step.side)
         if(route.organ)linkOrgan(true)
       }else selectRelation(2,course.index)
     }else if(motion){
       if(motion.study)openStudy(motion.study,'L',motion.focus,!!motion.solo)
       else{
         go('all')
         layers.xray={...symbolicPreset}
         configureSymbol(layers.xray,'qi',true)
         $('headline').textContent='气机 · 升降出入'
         $('eyebrow').textContent='DIRECTION DIAGRAM'
         $('subline').textContent='传统概念 · 方向示意'
         sync(true)
       }
       applyFrame(motion.frame)
     }else if(timePage||kind==='part'){
       layers.mix=false
       dissect(timePage?[...timePage.ids]:[id])
       if(step.view)visual.portrait(step.view)
     }else if(detail){
       if(card.action!=='anatomy'||layers.plate?.study!==detail.study)dissect([...studies[detail.study].ids])
       openStudy(detail.study,detail.side,detail.focus,detail.solo)
     }else if(pair){
       layers.mix=false
       dissect([...pair.ref.ids])
       layers.networkLabels=referenceMarkers(pair.ref)
       showContent();sync(true)
     }else if(kind==='fork'){
       go('LU',null,step.side)
       layers.fork=true;layers.forkTime=0;layers.forkHands=!!step.hands;sync()
       visual.wrist()
     }else if(kind==='route'){
       go(id,null,step.side)
       if(route.organ)linkOrgan(true)
     }else if(kind==='point'){
       const [,channel,index,side]=nodes.get(id).action
       go(channel,index,step.side||side,'图谱定位')
     }else{
       dissect(id==='chest'?['heart','lungs','diaphragm','airway']:id==='lungs'?selected(4):[id])
       if(kind==='slice'){
         layers.slice={axis:step.axis||'z',depth:25}
         paintAnatomy();sync()
       }
       if(step.view)visual.portrait(step.view)
     }
     const orientation=showcase.tour?.task?.wristView
     if(orientation)visual.portrait(orientation)
     $('toast').hidden=true
   }finally{directing=false}
 },
 draw(step,t){
   if(step.kind==='route'||step.kind==='chain'&&channelFor(step)?.channel)seek(t,true)
   if(step.kind==='fork'){
     layers.forkTime=t
     const start=visual.progress[6]
     seek(start+(1-start)*Math.min(1,t/.46))
   }
   if(step.kind==='slice'){
     const depth=Math.round(25+50*Math.sin(Math.PI*t))
     if(layers.slice.depth!==depth){layers.slice.depth=depth;sync()}
   }
 },
 toggle(paused){$('atlas').setAttribute('aria-busy',String(!paused))},
 leave(){
   intro.close()
   const wrist=layers.forkTime!=null
   layers.extra=null;layers.forkHands=false;layers.fork=false;layers.forkTime=null;sync(wrist)
   $('atlas').removeAttribute('aria-busy')
   focusViewer(false)
   if(layers.slice)paintAnatomy()
 }
})
const turns=setupTurns({
 player:showcase,onTour:(...args)=>guideMaker.interrupt(...args),voice:tutor.voice,prefs:()=>tutor.study.prefs,evidence:graphEvidence,
 scene:{
   capture:()=>({camera:visual.view(),extra:layers.extra,overlay:layers.overlay}),
   restore(saved,keep){
     layers.fork=layers.forkTime!=null
     if(!keep)layers.extra=saved.extra
     layers.overlay=saved.overlay
     sync();visual.restoreView(saved.camera)
   },
   add(ids){layers.extra=[...new Set([...(layers.extra||[]),...ids])];sync()},
   fork(){layers.fork=true;sync();visual.wrist()},
   view(op){if(['plus','minus','reset'].includes(op))$(op).click();else visual.portrait(op)}
 }
})
for(const evt of ['pointerdown','wheel'])$('atlas').addEventListener(evt,()=>{
 if(showcase.active&&!showcase.paused)showcase.pause(true)
},{passive:true})
document.addEventListener('keydown',e=>{
 if($('sceneShare').open||$('dialog').open||!showcase.active||e.target.matches('input,textarea,select'))return
 if(intro.active){
   if(e.key==='Escape')intro.exit()
   if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation();$('walkAdvance').focus()}
   return
 }
 if(e.key==='Escape')showcase.stop()
 if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();e.stopImmediatePropagation();$('projectPause').click()}
},true)
$('projectTitle').onclick=()=>{
  if(!showcase.active||intro.active)return
  showcase.pause(true)
  const {steps,index}=showcase.snapshot()
  const lang=showcase.language
  const phrase=(s,en)=>lang==='en'?en:studyText(s,lang)
  dialog(phrase('逐镜讲稿与出处','Transcript and sources'),'<p>'+phrase('播放已暂停。展开各镜查阅资料或重新播放。语音读完后才会切换镜头。','Paused. Expand a step to compare the translation with the original and follow its sources. Translations are pending review.')+'</p><div id="projectEvidence"></div>')
  const host=$('projectEvidence')
  renderShots(host,steps,index,i=>{$('dialog').close();showcase.replay(i)},lang)
  for(const [i,step] of steps.entries()){
    const topic=timeFor(step)
    if(topic){
      const open=document.createElement('button')
      open.textContent=phrase('查看专题 · '+topic.label,'Open topic · '+displayShot(step).title)
      open.onclick=()=>{$('dialog').close();showcase.stop();walks.almanac.restore(topic)}
      host.children[i].append(open)
    }
    const edge=channelFor(step)||relationFor(step)?.edge
    if(!edge)continue
    const link=document.createElement('button')
    link.textContent=phrase('打开关系网络 · ','Open graph · ')+edge.id
    link.onclick=()=>{$('dialog').close();relationsNetwork(edge.from,edge.to,'3d',null,step.side,lang)}
    host.children[i].append(link)
  }
  addReview($('detail'),{entries:[{id:shotReviewKey(steps[index]),name:'当前镜头 · '+(index+1)}]})
  host.children[index].scrollIntoView({block:'nearest'})
}
function runPlan(steps,sound=false,paused=false,credit=null,language,index=0,t=0){
  if(!visual){toast(word('当前设备不支持三维画面，请继续浏览文字导览或离线读本。','3D view is unavailable on this device. Continue in text tour or offline reader.'));return false}
  conversation.remember()
  guide.stop();tutor.stopMic();tutor.close();setPlaying(false)
  savedRoute=null
  showcase.start(steps,{sound,paused,credit,language,index,t})
}
const sheet=setupSheet()
const landing=exploration({go,dissect,selected,icon,refresh:()=>sync(true)})
const timeAtlas=setupTimeAtlas({
  studySource:tutor.studySource,
  getSource:()=>visual?.mapData(),
  pause(){guide.stop();setPlaying(false);tutor.interrupt();stopCycle()},
  navigate(kind,s,o){
    if(kind==='hour')walks.clock.restore(Math.floor((s.ms/60000+480)%1440))
    if(kind==='term')walks.almanac.term(s.i)
    if(kind==='organ')dissect([['liver','heart','spleen','lungs','kidneys'][o]])
  }
})
refreshVerseHome()
window.addEventListener('storage',e=>{if(!e.key||e.key===verseKey)refreshVerseHome()})
function openVerses(value,received=false){
  window.dispatchEvent(new Event('guanluo:verse_open'))
  verseShelf(dialog,walks.reader,new Date(),value,received,(side,back,step,reverse=false,received=false,companion)=>classroom.start(bridgeLesson(side,undefined,reverse),back,{step,received,companion,look:companion!=null}))
}
$('openVerses').onclick=()=>{openVerses();courseShelf($('verseShelf'),document.documentElement.lang,c=>creator.compose(c),'R')}
const firstCourse=document.createElement('button')
firstCourse.id='firstCourse';firstCourse.setAttribute('aria-haspopup','dialog')
$('handPreview').before(firstCourse)
function labelFirstCourse(){
 firstCourse.textContent=word('第一课','First lesson')
 firstCourse.title=word('读两句，找表里，讲给朋友听','Read, compare and retell')
}
labelFirstCourse()
document.addEventListener('guanluo:language',labelFirstCourse)
firstCourse.onclick=()=>{
 openVerses(0)
 const panel=$('firstWrist')
 if(!panel)return
 panel.open=true
 const question=document.createElement('p')
 question.textContent=word('哪份资料写了表里配对？','Which record gives the traditional pairing?')
 const result=document.createElement('p')
 result.setAttribute('role','status')
 panel.append(question)
 for(const [label,feedback] of [
   [word('指端原句','Passages'),word('原文描述方向和指端。到第四站核对关系资料。','The lines describe fingers and direction. Check the fourth stop.')],
   ['G31',word('G31 记载表里。试着说说两句原文各指哪里。','G31 records the pairing. Where does each line lead?')]]){
   const btn=document.createElement('button')
   btn.textContent=label;btn.onclick=()=>{result.textContent=feedback}
   panel.append(btn)
 }
 panel.append(result,word('可跳过问题。保存本幅后，下次从首页续课回到原镜。','Skip this question or save a stop, then use Resume on Home.'))
 courseShelf(panel,document.documentElement.lang,c=>creator.compose(c),'R')
 timeShelf(panel,document.documentElement.lang,c=>creator.compose(c),id=>{$('dialog').close();walks.mountain.open(null,id,true)})
 panel.querySelector('summary').focus()
}
function resumeCourse(item,fromSaved){
  const {lesson,position,refs,companion,camera,solo,forkTick,trace,layers:settings}=reopenCourse(item)
  const back=fromSaved?()=>$('saved').click():null
  if(!classroom.start(lesson,back,{step:position,refs,companion,camera,solo,forkTick,trace,settings,look:companion!=null}))toast(word('请先回到人体图谱，再打开试读。','Return to the atlas before opening a lesson.'))
}
setupCourseHome(resumeCourse,toast)
const observation=setupObservation({
 getBody:()=>visual?.mapData(),
 display:s=>displayShared(s,true),
 pause(){guide.stop();setPlaying(false);stopCycle();tutor.interrupt();tutor.stopMic();showcase.pause(true)}
})
const guideMaker=setupGuide({
  pause(){guide.stop();setPlaying(false);tutor.interrupt();showcase.pause(true)},
  capture(){
    const scene=capturePublicScene()
    const wrist=scene?.anatomy?.plate?.study==='wrist'
    return {hash:scene?describeShare(scene)?.hash:null,side:wrist?scene.anatomy.closeSide:currentPath()?.id==='LU'?currentPath().side:undefined}
  },
  player:showcase,scene:()=>visual,side:()=>side,ask:()=>turns.begin(),
  play:(steps,lang,index,paused,draft,t=0,sound=false)=>runPlan(steps,sound,paused,{author:draft.script?'观络 · AI 依据式组稿':'观络 · 编者示意',clock:createGuideClock(),complete:guideMaker.complete,notes:draft.rows.map(r=>r.citationData?.quote||''),tour:draft},lang,index,t)
})
const pocket=setupPocket({openBookQuestion:tutor.openBookQuestion,guideMaker,openReading:item=>item.section?walks.almanac.readPlace(item):openVerses(item),openLayers:q=>openField(dialog,undefined,id=>visual.mapData().geometryFor(id),null,q),openStill:s=>displayShared(s,true),currentPath,chat,showChat,observation,conversation,playPlan:runPlan,openConcept,explore,graphEvidence,pause(){guide.stop();setPlaying(false);tutor.interrupt()}})
const easy=setupEasy({
  enter(subject){
    guide.stop();setPlaying(false);focusViewer(false);layers.xray=null;layers.mix=false
    if(Array.isArray(subject))dissect([...subject])
    else {
      go(subject)
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setPlaying(true)
    }
    requestAnimationFrame(()=>{if(easy.active)sync(true)})
  },
  why:()=>$('source').click(),
  reset:()=>visual?.reset(),
  exit:()=>{setPlaying(false);landing.home()},
  speak:(text,callbacks)=>tutor.voice.speak(text,callbacks),quiet:()=>tutor.voice.stop()
})
window.addEventListener('guanluo:dictionary',e=>{
  const {topic,place}=e.detail
  easy.close()
  if(topic)return document.querySelector('#nav [data-go="'+topic+'"]')?.click()
  if(place?.startsWith('addon:'))return runPlan(extensionShot([place.slice(6)],[{index:0,seconds:8}]),false,true)
  if(place?.startsWith('organ:'))return dissect([place.slice(6)])
  if(place)openPlace(place)
})
const preview=handTour(()=>{
  generation++
  tutor.interrupt()
  tutor.stopMic()
  stopCycle()
  setPlaying(false)
  toggleLayers(false)
},output=>journal.save(output),()=>sharing.open(),(index,back)=>walks.reader.select(index,'plain',back))
$('handPreview').onclick=()=>preview.open()
setupFinder({
 pause(){
   generation++
   guide.stop();tutor.interrupt();stopCycle()
   setPlaying(false);toggleLayers(false)
 },
 openEntry({kind,key,end,route:id,index,side,title,sys,lesson,still,reverse,step,look,gloss,openPair,shape,anchor,ordered}){
   tutor.close();savedRoute=null;returnTo=null
   // The selected name, never the free-form search, labels a focused point.
   switch(kind){
     case 'shortDraft':return creator.compose({request:key})
     case 'network':return relationsNetwork(key,end,'2d',null,side)
     case 'symbol':return illustrate(key)
     case 'journey':return walks.show(key)
     case 'term':return walks.almanac.term(key)
     case 'season':{
       if(ordered)return walks.almanac.readPlace(seasonPlace(ordered.season,'opening',ordered.at,0,null,undefined,ordered.peer))
       walks.almanac.tour(key)
       if(shape!=null){
         const panel=$('shapeReading')
         panel.open=true
         panel.querySelectorAll('[data-read-passage]')[shape].click()
       }
       const pair=$('seasonPair')
       if(openPair&&pair){pair.open=true;pair.querySelector('summary').focus();pair.scrollIntoView({block:'nearest'})}
       return
     }
     case 'life':return walks.almanac.life(key)
     case 'field':return openField(dialog,undefined,id=>visual.mapData().geometryFor(id),key)
     case 'verse':return openVerses(gloss==null?key:{index:key,gloss})
     case 'course':{
       const trial=key==='wrist-bridge'?bridgeLesson(side,undefined,reverse):motionLesson(key)
       const ray=anchor?.startsWith('wrist-')
       if(!classroom.start(trial,null,{step,look,refs:!!ray}))toast(word('请先回到人体图谱，再打开试读。','Return to the atlas before opening a lesson.'))
       else if(ray&&$('courseSpace'))$('courseSpace').open=true
       return
     }
     case 'hand':return preview.open()
     case 'land':return walks.mountain.open(null,key)
     case 'frame':return lesson?pocket.explain(lesson):displayShared({kind:'shot',steps:[{kind,id:key,seconds:10}],index:0,t:.5},true)
     case 'fork':{
       const theme=themes.find(t=>t.id===key)
       const steps=side?theme.steps.map(step=>({...step,side})):theme.steps
       return displayShared({kind:'show',steps,index:2,t:.84,extra:['hands']},true)
     }
     case 'theme':return runPlan(themes.find(t=>t.id===key).steps)
   }
   layers.xray=null
   switch(kind){
     case 'tissue':{
       dissect([key])
       layers.plate=makePlate([key],index,0)
       layers.plate.context=true
       return repaintPlate()
     }
     case 'study':return still?displayShared(still,true):openStudy(key,side,index)
     case 'organ':return dissect([key],'',side)
     case 'region':return dissect(selected(sys),key,side)
     case 'system':return dissect(selected(key))
     case 'route':return go(key,null,'L',title)
     case 'point':return go(id,index,side,title)
     case 'story':return landing.story(key)
     case 'hour':return walks.clock.select(key)
     case 'reading':return walks.reader.select(key)
     case 'graph':return explore(key)
     case 'concept':return openConcept(key)
   }
 }
})
modelPanel(dialog,chat)
function showChatMode(on){
  const {mode,label,session}=chat.status()
  for(const id of ['queryMode','pocketMode']){
    const state=$(id)
    state.dataset.mode=mode
    state.textContent=label
    state.title=session
  }
  const say=(cn,en)=>activeLanguage()==='en'?en:activeLanguage()==='zh-Hant'?traditionalText(cn):cn
  $('pocketClear').textContent=on?say('清除上下文 · 保持开启','Clear chat · Keep Flash on'):say('清除上下文','Clear chat')
  if(!cloudOnly())return
  if(!tutor.active)$('query').placeholder=on?say('输入穴名或问 Flash…','Enter a name or ask Flash…'):say('输入穴名或提问…','Enter a name or a scene command…')
  $('models').title=on?say('Flash 对话已开启 · 提问可能计费 · 点击管理','Flash on · Charges may apply · Manage'):say('管理 DeepSeek 设置','DeepSeek settings')
}
document.addEventListener('guanluo:language',()=>showChatMode(chat.active))
chat.subscribe(showChatMode)
showChatMode(chat.active)
let renderingSeries=false
function captureVisit(manual){
  if($('courseRoom')?.open||renderingSeries||!visual||tutor.active||!$('proposeBar').hidden)return null
  const viewer=flight.active?flight:preview.active?preview:walks.active?walks.mountain:visual.passage.active?visual.passage:null
  if(viewer){
    const exhibit=viewer.snapshot()
    const body=captureBody(true)
    return exhibit&&body?{...body,exhibit}:null
  }
  return captureBody(manual)
}
function captureBody(manual){
  const focus=document.body.classList.contains('focusViewer')
  const common={focus,camera:visual.view(),pose:visual.pose(),layers:snapshotLayers(layers)}
  if(showcase.active){
    const {camera,extra,overlay}=turns.bookmark()
    common.layers.overlay=overlay
    return {...common,camera,kind:'projection',plan:{...showcase.snapshot(),extra:extra||[]}}
  }
  const reading=walks.reader.snapshot(),minute=walks.clock.snapshot()
  const path=card.action==='route'?{id:route.id,time,point,side,follow:following(),tour,speed,loop}:null
  if(reading)return {...common,kind:'reading',reading,path}
  if(minute!=null)return {...common,kind:'clock',minute,path}
  if(path)return {...common,kind:'route',path}
  if(sandbox.active)return {...common,kind:'lab',lab:sandbox.snapshot()}
  if(card.action==='anatomy'){
    const {selected,closeup='',closeSide='L',mix,slice,plate}=layers
    const parts=plate?.study?{study:plate.study,focus:plate.focus,solo:plate.solo,spread:0,...(plate.family?{family:true}:{}),...(plate.unframed?{unframed:true}:{})}:plate?{solo:plate.solo,spread:plate.spread,...(plate.context?{context:true}:{})}:null
    return {...common,kind:'anatomy',topic:walks.almanac.snapshot(),anatomy:{selected,closeup,closeSide,mix,slice,plate:parts}}
  }
  if(card.action==='all'){
    const home=document.body.classList.contains('home')
    if(home&&!manual&&!layers.xray)return null
    return {...common,kind:home?'home':'all',central:!!layers.central}
  }
  return null
}
function restoreVisit(s,fromConversation=false,verseBack=null){
  if(!visual)return false
  guide.stop()
  const inClass=fromConversation&&tutor.following
  if(!inClass){tutor.stopMic();tutor.close();savedRoute=null}
  showcase.stop()
  returnTo=null
  $('dialog').close()
  layers.xray=null
  switch(s.kind){
    case 'projection':
      showcase.start(s.plan.steps,{...s.plan,paused:true})
      layers.extra=s.plan.extra.length?s.plan.extra:null
      break
    case 'clock':walks.clock.restore(s.minute);break
    case 'reading':walks.reader.restore(s.reading,verseBack,s.path?.side);break
    case 'route':go(s.path.id,s.path.point,s.path.side);break
    case 'anatomy':{
      const {plate,...settings}=s.anatomy
      if(s.topic)walks.almanac.restore(s.topic)
      else dissect(settings.selected,settings.closeup)
      Object.assign(layers,settings)
      if(plate?.study){
        layers.plate=makeStudy(plate.study,settings.closeSide,plate.focus,plate.solo,plate.family)
        if(plate.unframed)layers.plate.unframed=true
      }
      else if(plate)layers.plate={...makePlate(settings.selected,plate.solo,plate.spread),context:plate.context,animate:false}
      break
    }
    case 'lab':sandbox.restore(s.lab);break
    case 'home':if(inClass)go('all');else landing.home();layers.central=s.central;break
    case 'all':go('all');layers.central=s.central;break
  }
  if(s.focus&&s.kind!=='projection'){focusViewer(true);$('toast').hidden=true}
  Object.assign(layers,s.layers)
  if(fromConversation&&layers.xray)layers.xray.moving=false
  if(s.path){
    ;({point,side,speed,tour,loop}=s.path)
    $('speed').textContent=speed+'×'
    $('loop').setAttribute('aria-pressed',String(loop))
    setFollow(s.path.follow)
  }
  if(s.kind!=='home')showContent()
  sync()
  if(s.path)seek(s.path.time)
  if(s.kind==='lab')seek(s.lab.time)
  setPlaying(false)
  visual.restorePose(s.pose)
  visual.restoreView(s.camera)
  if(s.exhibit?.type==='flight')flight.open(s.exhibit.id,s.exhibit)
  if(s.exhibit?.type==='hand')preview.open(s.exhibit)
  if(s.exhibit?.type==='land')walks.mountain.open(s.exhibit)
  if(s.exhibit?.type==='tube')visual.passage.open(s.exhibit.id,s.exhibit)
  return true
}
function chooseFrame(f){
  if(!f||showcase.active)return
  if(selectedFrame(captureBody(true))?.id!==f.id)conversation.remember()
  applyFrame(f)
}
$('symbolStep').addEventListener('click',()=>{
  if(layers.xray?.symbol==='qi'&&!showcase.active)conversation.remember()
},true)
function applyFrame(f){
  if(!f)return
  if(f.group==='qi'){
    layers.xray.moving=false
    layers.xray.phase=f.phase
    sync()
  }else{
    if(layers.plate?.study)delete layers.plate.unframed
    visual.restorePose(framePose(visual.pose(),f))
  }
}
function displayShared(s,quiet=false){
  easy.close()
  guide.stop();showcase.stop();setPlaying(false);focusViewer(false)
  layers.xray=null
  layers.central=false
  layers.skin=1
  layers.labels=true
  layers.mix=false
  switch(s.kind){
    case 'observe':return observation.inspect(s.id)
    case 'formula':formula=s.lesson;go('formula');break
    case 'pathways':path=s.lesson;go('pathways');break
    case 'case':runCase(s.id,s.normal);seek(s.time);break
    case 'herb':showHerb(s.id);if(s.unison)$('together').click();seek(s.time);break
    case 'image':layers.xray={symbol:s.symbol};illustrate();break
    case 'pair':selectRelation(s.mode,s.index);break
    case 'lesson':go(s.id);break
    case 'term':case 'season':case 'life':walks.almanac.restore(s);break
    case 'hand':preview.open({direct:true,time:s.time});break
    case 'flight':flight.open(s.id,s);break
    case 'tube':visual.passage.open(s.id,{time:s.time,x:0,y:0,outside:s.outside});break
    case 'land':walks.mountain.open(null,s.index,true);break
    case 'study':openStudy(s.id,s.side,s.focus,s.solo,s.family,!s.frame);break
    case 'net':relationsNetwork(s.root,s.end,s.mode,null,s.side);break
    case 'lab':sandbox.restore(s.lab);break
    case 'route':go(s.id,s.point,s.side,s.point==null?'':channels[s.id].points[s.point].name);break
    case 'home':landing.home();break
    case 'all':go(s.central?'central':'all');break
    case 'parts':
      dissect(s.ids,s.closeup,s.side)
      if(s.slice){layers.slice=s.slice;paintAnatomy();sync()}
      break
    case 'reading':walks.reader.restore(s.reading);break
    case 'hour':walks.clock.restore(s.minute);break
    case 'show':case 'shot':
      showcase.start(s.steps,{index:s.index,t:s.t,paused:true,sound:false})
      if(s.extra?.length){layers.extra=s.extra;sync()}
      break
  }
  if(s.xray){layers.xray=s.xray;sync()}
  if(s.frame)applyFrame(frameFor(s,s.frame))
  setPlaying(false)
  if(!quiet)toast('已打开 · '+s.label)
}
function canReadCourse(){
  return visual&&!showcase.active&&!tutor.active&&!walks.active&&!preview.active&&!flight.active&&!visual.passage.active&&
    (card.action==='graph'||!!captureBody(true))
}
function courseFrame(step){
  const s=step.scene
  if(s.kind==='study')return displayShared(s,true)
  if(s.kind==='shot'){
    const fork=s.steps[0]
    displayShared({kind:'route',id:'LU',point:null,side:fork.side},true)
    layers.fork=true;layers.forkTime=s.t;layers.forkHands=true
    sync();visual.wrist();seek(1)
  }else{
    displayShared(s,true)
    if(step.overlay&&route.organ===step.overlay){linkOrgan(true);seek(1,true)}
  }
  setPlaying(false)
  visual.restorePose({...visual.pose(),beating:false,breathing:false,paused:true})
}
const classroom=courseRoom({
  compose:context=>creator.compose(context),
  lens:(width,height)=>visual.lens(width,height),
  layers:wrist=>openField(dialog,undefined,id=>visual.mapData().geometryFor(id),null,null,null,wrist),
  capture(){
    if(!canReadCourse())return
    const snap=card.action==='graph'?{kind:'graph',state:{...graph},history:history.slice(),pose:visual.pose()}:captureBody(true)
    if(!snap)return
    snap.pose.paused=$('pulse').getAttribute('aria-pressed')!=='true'
    return {snap,previous:layers.plate?.previous,back:walks.reader.returnToHour,network:networkReturn,scroll:$('info').scrollTop}
  },
  restore({snap,previous,back,network,scroll}){
    if(snap.kind==='graph'){
      graph=snap.state;history=snap.history
      go('graph');visual.restorePose(snap.pose)
    }else restoreVisit(snap,false,back)
    if(snap.kind==='anatomy'&&layers.plate?.study){
      layers.plate.previous=previous
      if(network){networkReturn=network;paintAnatomy()}
    }
    $('info').scrollTop=scroll
  },
  display:courseFrame,
  trackFork(t){
    if(!layers.fork||!Number.isFinite(visual.progress[6]))return
    layers.forkTime=t
    const start=visual.progress[6]
    seek(start+(1-start)*Math.min(1,t/.46))
  },
  camera:{get:()=>visual.view(),restore:v=>visual.restoreView(v),turn:v=>visual.portrait(v),
    settings:()=>snapshotLayers(layers),apply:settings=>{Object.assign(layers,settings);sync()}},
  pose:state=>visual.restorePose({...visual.pose(),...state}),
  reset:step=>step.scene.kind==='study'?visual.reset():courseFrame(step),
  ready:()=>visual.captureReady()
})
const studyComparison=studyCompare({dialog,display:displayShared,switchPhase:applyFrame,meshes:()=>visual.studyMeshes(),pictures:(views,active)=>visual.deckPictures(views,active)})
function capturePublicScene(){
    if(observation.publicTopic)return observation.publicTopic
    const exhibit=flight.active?flight:preview.active?preview:walks.mountain.active?walks.mountain:visual?.passage.active?visual.passage:null
    if(exhibit)return {exhibit:exhibit.snapshot()}
    if(!visual||tutor.active||!$('proposeBar').hidden)return null
    if(!showcase.active&&!walks.reader.snapshot()&&walks.clock.snapshot()==null){
      if(card.action==='all'&&layers.xray?.symbol&&layers.xray.symbol!=='off')return {kind:'image',symbol:layers.xray.symbol,frame:selectedFrame({kind:'all',layers})?.id}
      if(card.action==='formula'||card.action==='pathways')return {kind:card.action,lesson:card.action==='formula'?formula:path}
      if(card.action==='graph')return {kind:'network',root:graph.id,end:graph.end,mode:'2d',side:graph.side||'L'}
      if(card.action==='tropism')return {kind:'herb',id:layers.herb,time,unison:layers.unison}
      if(card.action==='relations')return {kind:'pair',mode:kind,index:element}
      if(card.action==='simulation'&&!sandbox.active)return {kind:'case',id:layers.caseId,normal:layers.normal,time}
      if(['inner','branch','cough','sink','spread','reverse','asthma','reflux','cold'].includes(card.key))return {kind:'lesson',id:card.key}
    }
    const state=captureVisit(true)
    if(state?.kind==='anatomy'){
      state.topic=walks.almanac.snapshot()
      if($('pulse').getAttribute('aria-pressed')==='false')state.frame=selectedFrame(state)?.id
    }
    return state
  }
const sharing=setupSharing({
  readShort:({sequence})=>creator.compose({sequence}),
  compare:studyComparison.open,groups:studyComparison,
  readPair:index=>openVerses(index,true),
  readSeason:place=>walks.almanac.readPlace(place),
  readStop({id,step,companion}){
    if(!classroom.start(motionLesson(id),null,{step,received:true,look:true,companion}))toast(word('请回到图谱再打开定格。','Return to the atlas to open this stop.'))
  },
  readWrist({side,reverse,step,companion}){
    if(!classroom.start(bridgeLesson(side,undefined,reverse),null,{step,received:true,companion,look:companion!=null})){
      toast(word('请先回首页，再从分享面板粘贴本幅编号。','Return home and paste the step code in Share.'))
    }
  },
  compose:(hash,structureOnly)=>creator.open(null,hash,structureOnly),
  series:{
    steps:()=>showcase.paused&&$('turnPanel').hidden&&$('turnLive').getAttribute('aria-pressed')!=='true'?seriesSteps(showcase.snapshot(),layers.extra):[],
    begin(){
      if(renderingSeries||!showcase.paused||!$('turnPanel').hidden)throw Error('请先结束插问并暂停讲解。')
      renderingSeries=true
      let before
      return {
        ready:()=>visual.captureReady(),
        remember(){before={plan:showcase.snapshot(),view:visual.view(),layers:snapshotLayers(layers),extra:layers.extra,pose:{...visual.pose(),paused:$('pulse').getAttribute('aria-pressed')==='false'}}},
        jump(i){
          showcase.jump(i)
          if(i===before.plan.index&&before.plan.steps[i].kind==='fork'&&before.extra?.includes('hands')){
            layers.forkHands=true;sync()
          }
        },
        position:t=>showcase.preview(t),lens:(w,h)=>visual.lens(w,h),
        restore(){
          try{
            if(!before||!showcase.active)return
            showcase.jump(before.plan.index,before.plan.t)
            Object.assign(layers,before.layers,{extra:before.extra})
            sync();visual.restorePose(before.pose);visual.restoreView(before.view)
          }finally{renderingSeries=false}
        }
      }
    }
  },
  capture:capturePublicScene,apply:displayShared,toast,
  lens:(w,h)=>(flight.active?flight:preview.active?preview:walks.mountain.active?walks.mountain:visual.passage.active?visual.passage:visual).lens(w,h),
  pause(){guide.stop();stopCycle();setPlaying(false);showcase.pause(true);toggleLayers(false)}
})
document.addEventListener('click',e=>{if(e.target.id==='shareLab'||e.target.hasAttribute?.('data-public-study'))sharing.open()})
function openPlace(key){
  if(!destination(key)||!visual)return toast('图谱还没有就绪，请稍后重试。')
  $('dialog').close()
  guide.stop()
  layers.xray=null
  const [kind,id]=key.split(':')
  switch(kind){
    case 'topic':{
      const target=topicBook.get(id)
      return target.kind==='clock'?walks.clock.restore(target.minute):walks.almanac.restore(target)
    }
    case 'area':return dissect(selected(regions.find(r=>r[0]===id)[3]),id)
    case 'route':return go(id)
    case 'point':{
      const item=pointIndex.get(id)
      return go(item.id,item.index,'L',item.name)
    }
    case 'reading':return walks.reader.select(readings.find(r=>r.key===id).index)
    case 'theme':return runPlan(themes.find(t=>t.id===id).steps,false,true)
    case 'hand':return preview.open()
    case 'tube':return visual.passage.open(id,null,true)
    case 'land':return walks.mountain.open(null,0,true)
    case 'graph':return explore(id)
    case 'concept':return openConcept(id)
  }
}
function resumeReading(item){
  if(item.section)walks.almanac.readPlace(item)
  else if(item.pair)openVerses(item,true)
  else resumeCourse(item,false)
}
function manualPlace(){
  try{
    const shelf=localStorage.getItem(resumeShelf)
    const read=new Map([['positions',readPositions],['coursePlaces',readCourses],['verses',readPlaces]]).get(shelf)
    const item=read?.(localStorage)[0]
    if(item)return {key:JSON.stringify(item),label:positionLabel(item),open:()=>resumeReading(item)}
  }catch{/* Damaged positions remain available for inspection in Saved. */}
}
const journal=setupJournal({manualPlace,getBody:()=>visual?.mapData(),capture:captureVisit,restore:restoreVisit,entries,toast,openPlace,
  openDetail(scene){
    if(!visual)return toast('图谱还没有就绪，请稍后重试。')
    $('dialog').close()
    displayShared(scene,true)
  }
})
const intro=firstWalk({dialog,
  player:showcase,scene:()=>visual,start:steps=>runPlan(steps,false,true),
  read:i=>walks.reader.select(i),pair:()=>openVerses(0),save:journal.save,home:landing.home,
  share:()=>sharing.open(),nextStudy:()=>openStudy('wrist','L'),
  stage:ids=>{layers.extra=ids;sync()}
})
$('saveScene').onclick=()=>{showcase.pause(true);journal.save()}
$('saveFocus').onclick=()=>{setPlaying(false);journal.save()}
const favorites=library(landing,tutor,dialog,toast,journal,relationsNetwork,place=>openVerses(place),resumeCourse,{
  openSeason:item=>{$('dialog').close();walks.almanac.readPlace(item)},
  privacy:observation.privacy,
  openView:text=>openField(dialog,undefined,id=>visual.mapData().geometryFor(id),null,null,{text})
})
setupDaily({show:()=>walks.show('trail'),open:openPlace,dayChanged:journal.dayChanged})
const creator=setupCreator({guideMaker,projection:()=>({play:runPlan,player:showcase,visual}),topic:()=>walks.almanac.snapshot(),dialog,play:runPlan,extensions:()=>packs(),openConcept,explore,openViews:studyComparison.edit,
  openStudy:s=>displayShared(s,true),openCourse:(s,resolve)=>relationsNetwork(s.root,s.end,s.mode,null,s.side,undefined,resolve)})
const packs=extensions({dialog,creator:creator.open,play:runPlan,locate:key=>dissect([key])})
setupLanguages(dialog)
landing.home()
function inspectOffline(digest){
  const scene=inspectionFor(location.hash,digest)
  if(!scene)return toast('复核链接无效或版本不同。请从同一文件夹的复核索引重新打开。')
  const {kind,key,index,side,end,t}=scene
  switch(kind){
    case 'clip':return showcase.start([key],{t,paused:true,sound:false})
    case 'observation':return observation.inspect(key)
    case 'field':return openField(dialog,key,id=>visual.mapData().geometryFor(id))
    case 'anatomy':return dissect([key])
    case 'route':return go(key)
    case 'point':return go(key,index,side,channels[key].points[index].name)
    case 'card':go(key);setPlaying(false);return
    case 'graph':return explore(key,end)
    case 'reading':return walks.reader.select(key)
    case 'hour':return walks.clock.select(key)
    case 'land':return walks.mountain.open(null,key,true)
    case 'passage':return visual.passage.open(key,null,true)
    case 'case':return sandbox.open(key)
    case 'parts':
      dissect([key])
      layers.plate={...makePlate([key]),animate:false}
      return repaintPlate()
    case 'symbol':
      layers.xray={...symbolicPreset}
      configureSymbol(layers.xray,key,true)
      return sync(true)
    case 'story':landing.story(key);setPlaying(false);return
    case 'guide':return $('beginWalk').click()
    case 'theme':return showcase.start(themes.find(item=>item.id===key).steps,{index,t,paused:true,sound:false})
    case 'home':return
  }
}
const readingMode=setupReadingMode(()=>{
  classroom.pause()
  setPlaying(false);guide.stop();stopCycle()
  tutor.interrupt();tutor.stopMic()
  if(showcase.active)showcase.pause(true)
},()=>{
  const current=classroom.reading()
  return current?textPosition(current.item):null
},item=>{
  if(classroom.active)classroom.stop()
  if($('dialog').open)$('dialog').close()
  if(item.kind==='life')return walks.almanac.life(item.key)
  if(item.kind==='network')return relationsNetwork(item.key,item.end,'2d',null,item.side)
  resumeReading(item)
})
let agentBooted=false
function bootAgent(){
  if(agentBooted)return
  agentBooted=true
  const adapters=createAgentAdapters({
    getVisual:()=>visual,
    showcase,
    getState:()=>({action:card.action,cardKey:card.key,routeId:route?.id,pointIndex:point,pointId:point!=null?points[point]?.id:null,side}),
    layers,
    sync,
    go,
    dissect,
    setInk:enabled=>{const b=$('inkToggle');if(appearance.enabled!==enabled&&b)b.click();else visual?.setInk(enabled)},
    getInk:()=>appearance.enabled,
    runPlan,
    guideMaker,
    capturePublicScene,
    local,
    getDictation:()=>document.body.dataset.dictation||'off'
  })
  const agentBus=createAgentBus(adapters)
  const agentRouter=createAgentRouter({
    bus:agentBus,
    planner:createLivePlanner(),
    onLanguageChange:lang=>{
      try{localStorage.setItem('guanluo.language.v1',lang)}catch{}
      refreshExtensions()
      agentBus.markExternalChange('language')
    }
  })
  mountApprovalHost(agentBus)
  mountAgentModeUI({bus:agentBus,router:agentRouter,local,getDictation:()=>document.body.dataset.dictation||'off'})
  if(local()){
    window.__guanluoAgent=agentBus
    window.__guanluoRouter=agentRouter
    if(typeof __ALLOW_AGENT_BRIDGE__!=='undefined'&&__ALLOW_AGENT_BRIDGE__&&document.body.dataset.agentBridge)connectAgentBridge(agentBus)
  }
}
createScene(choose,(id,faceIndex)=>{
  if(showcase.active||easy.active)return
  const topic=!layers.xray&&!layers.plate&&!layers.slice&&linkedTopicAt(layers.networkLabels,id,faceIndex,layers.closeSide)
  if(topic)return relationsNetwork(topic)
  dissect([id])
},id=>{if(!easy.active)go(id)},pickPart).then(v=>{
  visual=v
  v.setInk(appearance.enabled)
  intro.enable()
  visual.passage.onSave(output=>journal.save(output),()=>sharing.open())
  v.activate(route.id)
  $('loading').hidden=true;sync(true);seek(point===null?0:v.progress[point])
  requestAnimationFrame(tick)
  bootAgent()
  // The normal atlas and the service never react to review fragments.
  if(document.body.dataset.reviewKit&&location.protocol==='file:'&&location.hash){
    inspectOffline(document.body.dataset.reviewKit)
  }else sharing.listen()
  tutor.openLocalReader()
}).catch(e=>{
  console.error(e)
  $('loading').hidden=true
  readingMode.fail()
  tutor.openLocalReader()
  $('motion').hidden=true
  bootAgent()
})
