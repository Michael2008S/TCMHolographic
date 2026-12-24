import {cameraPhrase} from './lessonPhrases.js'
import {cultureIntent,cultureReply} from './cultureQuestions.js'
import {frameShot} from './frameShots.js'
import {lessonContext,localLesson,continueReading} from './localLesson.js'
import {followupEdit} from './lessonEdits.js'
import {membershipSubjects,focusQuestion,namedSubjects} from './relationFocus.js'
import {sceneWords,localReply} from './sceneLanguages.js'
import {activeLanguage} from './studyLanguages.js'
import {frameQuestion,frameReading,frameReply,frameControl,frameComparison} from './frameDialogue.js'
import {timeTarget,topicInfo} from './topicShots.js'
import {detailTarget,detailScript,detailFor} from './detailShots.js'
import {heldChoices} from './heldLesson.js'
import {resolveLesson} from './lecture.js'
import {clueIntent,clueReply} from './visibleClues.js'
import {topicAt} from './publicScene.js'
import {studyPieces,studySide} from './detailAtlas.js'
import {segments,oppositePiece} from './segments.js'
import {spatialAnswer,spatialIntent} from './spatialWords.js'
import {blockedDemo,spoken,sidedTarget} from './navigation.js'
import {catalog} from './structures.js'
import {channels,routeSide} from './routes.js'
import {groups} from './transparency.js'
import {limbFor} from './limbs.js'

const entries=new Map(catalog.map(([id,label,,channel])=>[id,{id,label,channel}]))
const labels=new Map(catalog.map(([id,label])=>[label,id]))
for(const [name,id] of Object.entries({心:'heart',肺部:'lungs',肺:'lungs',肝:'liver',脾:'spleen',脑部:'brain',胃:'digestive',肾:'kidneys',手部肌肉:'palm',足部肌肉:'sole'}))labels.set(name,id)
const sideName=s=>s==='M'?'正中':s==='R'?'右侧':'左侧'
const pointName=(r,i)=>r.points[i].name+' '+r.points[i].id
const names=list=>list.map(id=>entries.get(id).label).join('、')
const findRoute=(id,point,side)=>({type:'route',id,point,side})
const select=(ids,side)=>({type:'parts',ids,side})
const clarify='请先点选一个器官、穴位或一条经脉，也可以直接说「看看心脏」。'
const routeSource='依据图谱经脉目录与 GB/T 12346—2021 编号顺序。模型位置待复核。'
const anatomySource='解剖图层采用 BodyParts3D，腕部和肺叶另有 Z-Anatomy 局部网格。跨模型配准待复核，整肺轮廓为估算外形。'
const classSource='按图谱目录中的课程关联跳转。传统脏腑概念和现代解剖结构需分开理解。'

// Match only complete local requests. Personal, clinical and multi-action
// prompts stay in their existing safety and lesson flows.
export function sceneIntent(raw,allowSelect=true){
 if(typeof raw==='string'&&raw.length<60&&!blockedDemo(raw)){
   const phrase=raw.trim().replace(/[？?。]$/,'')
   if(/^(刚才为什么变了|剛才為什麼變了|why did it change)$/i.test(phrase))return {op:'change',language:/why/i.test(phrase)?'en':phrase.includes('剛')?'zh-Hant':'zh-CN'}
   const move=allowSelect&&cameraPhrase(raw)
   if(move)return move
 }
 const culture=cultureIntent(raw)
 if(culture)return culture
 const request=sceneWords(raw)
 if(request){
   if(blockedDemo(raw))return null
   const parsed=originalIntent(request.cn,allowSelect)
   return parsed?{...parsed,language:request.language}:null
 }
 return originalIntent(raw,allowSelect)
}
function originalIntent(raw,allowSelect){
 if(typeof raw!=='string'||!raw.trim()||raw.length>60||blockedDemo(raw))return null
 const q=spoken(raw).replace(/^那(?!个|条|块)/,'')
 if(/^(?:刚才|上一个|之前)(?:的)?(?:那个|那一幕|画面|场景|那个结构)(?:是哪里|是什么|有什么|看了什么)$/.test(q))return {op:'previous'}
 if(/^(?:去|看|看看|切到)?[上下]一(?:个节气|站|个阶段|个对照)$/.test(q))return {op:'topicStep',delta:q.includes('下')?1:-1}
 if(/^刚才/.test(q)){
   const clue=clueIntent(q.slice(2),labels)
   if(clue?.op==='clue')return {op:'pastClue',clue}
 }
 const motion=frameQuestion(q)
 if(motion)return motion
 const spatial=clueIntent(q,labels)||spatialIntent(q,labels)
 if(spatial)return spatial
 if(/^(?:回到刚才|回到上一个|返回刚才|回到之前|回到上一)(?:的)?(?:画面|场景|视角|位置)?$/.test(q))return {op:'back'}
 if(/^(?:现在|当前|这里|镜头|当前镜头|当前画面)?(?:的)?(?:是)?(?:什么角度|哪个方向|放大了多少|放大多少|正在播放什么|在动什么|在播放什么|为什么在动|还在动|有动画)$|^镜头状态$/.test(q))return {op:'view'}
 if(/^(?:当前画面|眼前|当前|现在|这里|这个|我看到的|这|它)(?:显示的|看到的|选中的)?(?:是哪里|是什么|是哪儿|有什么|有哪些结构|是什么部位|怎么理解|是什么穴位|是什么器官)$|^(?:讲讲|介绍一下|解释一下|说说)(?:这里|它|当前画面|眼前的画面)$/.test(q))return {op:'describe'}
 if(/^(?:当前|现在|这里|画面上)?(?:显示了|打开了|显示的|有|能看到|开了)(?:哪些|什么)?图层$|^当前图层$/.test(q))return {op:'layers'}
 if(/^(?:它|这里|这个|这个器官|这个穴位|这个部位)?(?:的)?(?:旁边|附近|周围|边上)(?:又)?(?:还有什么|还有哪些|有什么|是什么|有哪些|是哪里|有谁)(?:结构|器官|穴位)?$/.test(q))return {op:'near'}
 if(/^(?:它|这里|这个穴位|这个器官|这|这个|它的)?(?:对应|属于|关联|归属|归|连着)(?:的)?(?:是)?哪(?:一)?条经(?:脉|络)?$|^(?:看看|看一下|显示|打开)(?:它的|与它相关的)?相关经(?:脉|络)$/.test(q))return {op:'related'}
 if(/^(?:看看|显示|打开|只看)(?:它|它的|这个器官的|这里的)?(?:剖面|切面)$/.test(q))return {op:'cut'}
 if(/^(?:看看|换到|切换到|转到|看一下)?(?:另一侧|对侧|另一边)$|^换一侧$/.test(q))return {op:'swap'}
 const step=q.match(/^(?:再看|跳到|看看|看一下|去)?(上|下)一(?:个|处)?(?:穴位|穴|标注)$/)
 if(step)return {op:'step',delta:step[1]==='上'?-1:1}
 if(allowSelect){
   const target=q.match(/^(?:看看|看一下|只看|显示|查看|聚焦|单独看|带我看|我想看)(.+?)(?:在哪里)?$/)?.[1]
   const location=sidedTarget(target)
   if(location)return {op:'locate',...location}
   if(labels.has(target))return {op:'select',id:labels.get(target)}
   const local=target||q.match(/^(.+?)(?:在哪里|在哪儿)$/)?.[1]
   if(local&&timeTarget(local))return {op:'timePage',target:timeTarget(local)}
   if(local&&detailTarget(local))return {op:'local',name:local}
 }
 return null
}

function layerText(s){
 const x=s.layers?.xray
 if(x){
   const list=groups.filter(([key])=>x[key]>0).map(([key,name])=>name+' '+Math.round(100*x[key])+'%')
   const ch=channels[x.meridian]?.name||({none:'隐藏',all:'十四经脉',twelve:'十二经脉'})[x.meridian]||'跟随当前页面'
   return '当前透视图层为'+(list.join('、')||'全部透明')+'。经络显示为'+ch+'。'
 }
 if(s.anatomy){
   const a=s.anatomy
   if(a.plate?.study){
     const {study,focus,solo}=a.plate
     const p=studyPieces(study,a.closeSide)[focus]
     return '当前'+(solo>=0?'单独显示':'金色标出')+studySide(study,a.closeSide)+p.label+'。'+(a.plate.family?'正在对照'+p.family+'。':solo<0?'参照图层有'+names(a.selected)+'。':'')
   }
   return '已选结构有'+names(a.selected)+'。'+(a.slice?'当前切入 '+a.slice.depth+'%。':'')
 }
 if(s.path)return channels[s.path.id].name+'，'+(s.layers?.labels?'显示':'隐藏')+'穴名。'+(s.layers?.overlay?'已叠加'+names([s.layers.overlay])+'。':'')
 return '请在「图层」里使用多层透视，或先选择一个身体部位。'
}

// Every outcome has a fixed action kind and comes from the current catalog.
// The referent survives an assistant-created comparison until the user changes it.
export function sceneReply(intent,s,spatial,anchor,previous){
 if(intent.op==='frameCompare')return frameComparison(intent,s,previous)
 const say=(text,source='',prompts=[],action=null,topic=null)=>({text,source,prompts,action,topic})
 const unclear=()=>say(clarify,'',['看看心脏','当前有哪些图层'])
 if(intent.op==='hold'||intent.op==='motionPlay')return frameControl(intent,s)
 if(intent.op==='motion'||intent.op==='motionDirection'){
   const answer=frameReply(intent,s)
   if(answer)return answer
   intent={op:'view'}
 }
 if(intent.op==='describe'&&s?.layers?.xray?.symbol==='qi')return frameReply({group:'qi'},s)
 if(intent.op==='together'){
   if(!intent.ids.every(id=>entries.has(id)))return unclear()
   const [a,b]=intent.ids.map(id=>entries.get(id).label)
   return say('已叠加'+a+'和'+b+'。'+a+'是接下来的参照结构。',anatomySource,[a+'和'+b+'哪个更靠前','它旁边是什么','回到刚才'],{...select(intent.ids),anchor:intent.ids[0]})
 }
 if(intent.op==='timePage'){
   const target=intent.target,info=topicInfo(target)
   return say(info.intro+info.limit,info.source[0],['用一分钟讲解当前画面','回到刚才'],{type:'topic',target})
 }
 if(intent.op==='local'){
   const target=detailTarget(intent.name,s)
   const {label,part}=detailFor(detailScript(target)[0])
   return say('已定位到'+label+'，'+(target.family?'正在对照'+part.family:'属于'+part.group)+'。',anatomySource,['用一分钟讲解当前画面','它旁边是什么','回到刚才'],{type:'detail',...target})
 }
 if(intent.op==='locate'){
   const {route,point,side,name,id}=intent
   return say('已定位到人体'+sideName(side)+name+'。',routeSource,['用一分钟讲解当前画面','看看另一侧','回到刚才'],findRoute(route,point,side),id)
 }
 if(intent.op==='select'){
   const entry=entries.get(intent.id)
   if(intent.portrait&&['heart','lungs','liver','leftUpperLobe'].includes(intent.id)){
     const label={front:'正面',rear:'背面',side:'侧面'}[intent.portrait]
     if(!label)return unclear()
     const lobe=intent.id==='leftUpperLobe'
     const action=lobe?{type:'detail',study:'pulmonary',focus:25,side:'L'}:select([entry.id])
     return say('已聚焦'+(lobe?'左肺上叶':entry.label)+'，从'+label+'观察。',anatomySource,['刚才为什么变了','它旁边是什么','回到刚才'],{...action,portrait:intent.portrait},entry?.channel)
   }
   if(!entry)return unclear()
   return say('已聚焦'+entry.label+'。可以转动人体，也可以继续问它旁边有什么。',anatomySource,['它旁边是什么','看看它的剖面'],select([entry.id]),entry.channel)
 }
 if(!s)return unclear()
 if(intent.ankle&&s.anatomy?.plate?.study!=='ankle'&&limbFor(s.anatomy?.selected||[])!=='foot')return say('请先在人体解剖里打开足踝或足部。')
 if(intent.wrist&&s.anatomy?.plate?.study!=='wrist'&&limbFor(s.anatomy?.selected||[])!=='hand')return say('请先在人体解剖里打开手腕或手部。')
 if(intent.op==='orientation'){
   const {eye,target}=s.camera
   const sign=intent.side==='左'?-1:1
   const dx=(eye[2]-target[2])*sign,dz=-(eye[0]-target[0])*sign
   const angle=Math.atan2(dx,dz)
   const toward=['前方','左前方','左侧','左后方','后方','右后方','右侧','右前方'][Math.round(angle*4/Math.PI+8)%8]
   return say('在当前视角，屏幕'+intent.side+'边大致对应人体'+toward+'。旋转后，屏幕方向会随镜头改变。','根据当前镜头朝向换算。',['镜头状态','当前画面是什么'])
 }
 if(intent.op==='view'){
   const {eye,target,zoom}=s.camera
   const angle=Math.atan2(eye[0]-target[0],eye[2]-target[2])
   const face=['正面','左前','左侧','左后','背面','右后','右侧','右前'][Math.round(angle*4/Math.PI+8)%8]
   const pitch=Math.asin(Math.max(-1,Math.min(1,(eye[1]-target[1])/3)))
   const vertical=pitch>.26?'，从上向下看':pitch<-.26?'，从下向上看':''
   const active=[]
   if(s.running)active.push('循行演示')
   const r=frameReading(s)
   if(!r&&s.vitals&&s.pose.breathing)active.push('呼吸起伏')
   if(!r&&s.vitals&&s.pose.beating)active.push('心跳示意')
   const status=say('镜头朝向'+face+vertical+'，缩放 '+Math.round(zoom*100)+'%。'+ (r?r.text:active.length?'正在演示'+active.join('、')+'。':'循行与心肺节律未播放。'),'按当前镜头和播放开关读取。')
   status.camera={face,pitch,zoom}
   if(r?.ref)status.reference=r.ref
   return status
 }
 if(intent.op==='layers')return say(layerText(s),'按当前本机显示设置读取。')
 if(s.layers?.xray&&s.layers.xray.symbol&&s.layers.xray.symbol!=='off')return say('当前显示传统意象。请收起意象后点选要了解的结构。')
 if(s.layers?.xray&&intent.op==='describe')return say(layerText(s),'按当前本机显示设置读取。')
 const transparent=s.layers?.xray
 const visible=transparent?groups.filter(([id])=>transparent[id]>0).flatMap(([, ,ids])=>ids):s.anatomy?.selected||[]
 if(intent.op==='clue'||intent.op==='between')return clueReply(intent,s,visible,spatial,entries)
 if(intent.op==='topicStep'||(s.topic&&intent.op==='describe')){
   const item=s.topic&&topicAt(s.topic)
   if(!item)return say('请先打开一个节气、四季或人生阶段专题。')
   const {kind,index,step}=item
   const next=kind==='season'?'站':kind==='term'?'个节气':'个阶段'
   const source='按当前专题目录读取。时令与人体的搭配是创作编排，人生阶段使用通用模型示意。'
   if(intent.op==='describe')return say('正在看「'+item.label+'」，画面包含'+names(item.ids)+'。',source,['下一'+next,'当前有哪些图层'])
   const target=topicAt(kind==='season'?{kind,index,step:step+intent.delta}:{kind,index:index+intent.delta})
   if(!target)return say('已到本组的'+(intent.delta>0?'末尾':'开头')+'。',source)
   return say('来到「'+target.label+'」。',source,['下一'+next,'回到刚才'],{type:'topic',target})
 }
 if(intent.op==='compare'){
   const pair=intent.ids.map(id=>entries.get(id)?.label)
   if(!pair.every(Boolean))return unclear()
   const names=pair.join('和')
   if(s.anatomy?.plate||!intent.ids.every(id=>visible.includes(id)))return say('请先同时显示'+names+'，再比较方向。',anatomySource,[names+'一起看'])
   const result=spatial?.({state:s,intent})
   if(!result||result.reason)return say('当前画面没有足够的两组网格数据。请确认已加载，且两者都在画面中。')
   const source='根据当前图层可用的表面采样中心估算，不能代表整个结构的边界。'
   const which=intent.frame==='screen'?'屏幕':'人体'
   const text=result.winner?entries.get(result.winner).label+'的采样中心更靠'+intent.direction:'两个采样中心在这个方向上接近，无法稳定区分'
   return say('按'+which+'方向比较'+names+'，'+text+'。',source,['镜头状态','回到刚才'])
 }
 if(transparent&&['near','direction'].includes(intent.op)&&(intent.id||anchor||!s.path)){
   const id=intent.id||anchor
   if(!id||!visible.includes(id))return say(id?'当前透视没有显示'+names([id])+'。请先打开对应图层。':'透视中有多组结构。请说出参照名称，例如「心脏左边是什么」。','',visible.slice(0,2).map(id=>names([id])+'左边是什么'))
   const state={...s,path:null,anatomy:{selected:visible,closeSide:'L'}}
   return spatialAnswer({intent,state,name:names([id]),subject:id,query:spatial,topic:entries.get(id).channel})
 }
 if(s.layers?.xray&&!s.path&&intent.op!=='swap')return say('透视中有多组结构。请先关闭多层透视，或直接说出一个结构名称。','',['看看心脏','看看肝脏'])
 if(s.layers?.xray&&s.layers.xray.meridian&&s.path&&![s.path.id,'auto'].includes(s.layers.xray.meridian))return say('当前透视的经络图层与所选经脉不同。请在「图层」中选择跟随当前页面，再选定穴位。')
 const path=s.path
 if(path){
   const {id,point,side}=path,r=channels[id]
   const start=point!=null?sideName(side)+pointName(r,point):r.name
   if(intent.op==='direction'||intent.op==='near'&&intent.frame==='screen'){
     if(intent.id)return say('当前是经脉标注。请先点选解剖结构再比较。')
     if(point==null)return say('请先点选一个穴位，再比较这条路线上的标注。',routeSource)
     return spatialAnswer({intent,state:s,name:start,query:spatial,topic:r.points[point].id})
   }
   if(intent.op==='related')return point==null?say('当前显示'+r.name+'。'+r.summary,routeSource,[],null,id):say(start+'属于'+r.name+'。可沿编号顺序对照整条路线。',routeSource,['回到刚才'],findRoute(id,null,routeSide(r,side,point)),id)
   if(intent.op==='swap'){
     if(r.midline)return say(r.name+'沿正中线标注，没有另一侧。',routeSource)
     const next=side==='L'?'R':'L'
     return say('已切换到'+sideName(next)+(point!=null?pointName(r,point):r.name)+'。',routeSource,['回到刚才'],findRoute(r.id,point,next),id)
   }
   if(intent.op==='cut')return say('当前是传统经脉的体表路线。请先点选解剖结构再看剖面。',routeSource)
   if(intent.op==='step'||intent.op==='near'){
     if(point==null)return say('请先在'+r.name+'上点选一个穴名，再查看相邻标注。',routeSource)
     if(intent.op==='near'){
       const prev=point>0?'上一穴是'+pointName(r,point-1):''
       const next=point+1<r.points.length?'下一穴是'+pointName(r,point+1):''
       return say('按'+r.name+'的标注顺序，'+[prev,next].filter(Boolean).join('，')+'。这表示编号相邻。',routeSource,[prev?'上一穴':'',next?'下一穴':''].filter(Boolean),null,id)
     }
     const i=point+intent.delta
     if(!r.points[i])return say(start+'已是这条路线的'+(i<0?'首':'末')+'个标注。',routeSource)
     const next=routeSide(r,side,point,i)
     return say('沿'+r.name+'来到'+sideName(next)+pointName(r,i)+'。',routeSource,['上一穴','下一穴','回到刚才'],findRoute(r.id,i,next),id)
   }
   return say(point==null?'正在看'+r.name+'。'+r.summary:start+'位于'+r.name+'的第 '+(point+1)+' 个标注。',routeSource,point==null?['当前有哪些图层']:['它旁边是什么','看看另一侧'],null,point==null?id:r.points[point].id)
 }
 const a=s.anatomy
 if(!a)return unclear()
 const ids=a.selected
 const plate=a.plate
 if(plate?.study){
   const {study,focus,solo}=plate
   const item=studyPieces(study,a.closeSide)[focus]
   const name=studySide(study,a.closeSide)+item.label
   const source='本机精细观察 · '+(item.parent||item.items[0].fma)+'。来源位置待复核。'
   if(intent.id&&intent.id!==item.id)return say('当前选中'+name+'。请点选要比较的部件后再问。',source)
   if(['direction','near'].includes(intent.op))return spatialAnswer({intent,state:s,name,query:spatial})
   if(intent.op==='swap'&&studySide(study,a.closeSide)){
     const side=a.closeSide==='R'?'L':'R'
     return say('已切换到'+studySide(study,side)+item.label+'。',anatomySource,['回到刚才'],{type:'detail',study,focus,side})
   }
   if(intent.op==='swap')return say('这组部件请在目录中按名称切换。',source)
   if(intent.op==='cut')return say('请先退出精细观察，再选择需要剖切的解剖图层。',source)
   if(intent.op==='related')return say('尚无针对'+name+'这一部件的独立经脉关系。',classSource)
   if(intent.op==='step')return say('请先在经脉上选择穴名。')
   const reading=frameReading(s,true)
   return say('当前'+(solo>=0?'单独显示':'金色标出')+name+'，属于'+(plate.family?item.family:item.group)+'。'+(item.id==='lungs'?'肺轮廓为估算外形。':item.lobe||item.group==='瓣膜'?item.hint:'')+(solo<0?'周围半透明结构用于原位对照。':'')+(reading?' '+reading.text:''),source,['它旁边有什么','屏幕左边是什么',studySide(study,a.closeSide)?'看看另一侧':'镜头状态'])
 }
 if(plate){
   const part=plate.solo>=0?(ids.length===1?segments(ids[0])[plate.solo]:entries.get(ids[plate.solo])):null
   if(intent.op==='describe')return say(part?(plate.context?'金色为选中部件，半透明为原位参照。正在观察':'正在单独观察')+part.label+'。':'当前是结构拆解，展开 '+plate.spread+'%。',anatomySource)
   if(part?.base&&intent.op==='swap'){
     const other=oppositePiece(segments(part.id),plate.solo)
     if(other<0)return say('这项结构没有单列对侧。',anatomySource)
     return say('已切换到'+segments(part.id)[other].label+'。',anatomySource,['回到刚才'],{type:'component',id:part.id,solo:other,context:!!plate.context})
   }
   if(part&&['direction','near'].includes(intent.op)){
     return spatialAnswer({intent,state:s,name:part.label,subject:part.id,query:spatial})
   }
   if(['direction','near'].includes(intent.op))return say('当前是结构拆解。请返回原位或打开精细观察，再比较方向和远近。',anatomySource)
 }
 if(intent.id&&!ids.includes(intent.id))return say('当前未选中'+names([intent.id])+'。请先切换参照结构。',anatomySource,['看看'+names([intent.id])])
 if(intent.op==='swap'&&limbFor(ids)){
   const side=a.closeSide==='R'?'L':'R'
   return say('已切到'+sideName(side)+names(ids)+'。',anatomySource,['回到刚才'],{type:'swap',side})
 }
 const single=intent.id|| (ids.length===1?ids[0]:ids.includes(anchor)?anchor:a.plate?.solo>=0?ids[a.plate.solo]:null)
 if(!single)return say('当前有'+ids.length+'个结构。请点选其中一个，或告诉我具体名称。',anatomySource,ids.slice(0,3).map(id=>'只看'+names([id])))
 const {label,channel}=entries.get(single)
 const limb=limbFor([single])
 const name=(limb?sideName(a.closeSide):'')+label
 if(intent.op==='related'){
   if(!channel)return say('图谱没有为'+name+'登记相关经脉，不做推断。',classSource)
   return say('图谱把'+name+'关联到'+channels[channel].name+'的课程。',classSource,['回到刚才'],findRoute(channel,null,'L'),channel)
 }
 if(intent.op==='step')return say('请先点选经脉上的一个穴名。')
 if(intent.op==='swap')return say('这组结构没有可切换的左右侧特写。',anatomySource)
 if(intent.op==='cut')return say('已打开'+name+'的冠状剖面，可拖动「切入」改变深度。',anatomySource,['回到刚才'],{...select([single],a.closeSide),cut:true},channel)
 if(intent.op==='direction'||intent.op==='near'){
   return spatialAnswer({intent,state:s,name,subject:single,topic:channel,query:spatial})
 }
 return say('当前聚焦'+name+'。'+(a.slice?'剖面切入 '+a.slice.depth+'%。':'')+(ids.length>1?'一起显示了'+names(ids.filter(id=>id!==single))+'。':''),anatomySource,['它旁边是什么','它对应哪条经脉'],null,channel)
}

// Keep at most six reversible moves in this tab, separate from opt-in visits.
// The revision and selected keys both have to match before a comparison can
// retain its subject. A manual selection always takes precedence.
export function sceneConversation({capture,restore,act,revision=()=>0,spatial}){
 const stack=[]
 let comparison,options,focus
 function signature(s){
   const a=s?.anatomy,p=s?.path
   if(s?.layers?.xray)return JSON.stringify([s.kind,s.layers.xray,p?.id,p?.point,p?.side])
   if(a)return JSON.stringify([s.kind,a.selected,a.closeSide,a.slice,a.plate,s.layers?.xray])
   if(p)return JSON.stringify([s.kind,p.id,p.point,p.side,s.layers?.xray])
   return ''
 }
 const valid=(record,s)=>record&&record.rev===revision()&&record.keys===signature(s)
 function subject(s){
   return valid(comparison,s)?comparison.id:null
 }
 function mark(id,choices){
   const keys=signature(capture()),rev=revision()
   comparison=id&&keys?{id,keys,rev}:null
   options=choices?.length&&keys?{choices,keys,rev}:null
 }
 function remember(){
   const s=capture()
   if(!s||!['home','all','route','anatomy','reading','clock'].includes(s.kind))return
   const snap={scene:JSON.parse(JSON.stringify(s)),anchor:subject(s),choices:valid(options,s)?options.choices:null}
   stack.push(snap)
   if(stack.length>6)stack.shift()
   return snap
 }
 function run(intent){
   const lang=intent.language||activeLanguage()
   if(intent.op==='change'){
     const last=stack.at(-1),now=capture()
     const t=(zh,tw,en)=>lang==='en'?en:lang==='zh-Hant'?tw:zh
     if(!last||!now)return {text:t('没有可比较的画面。','沒有可比較的畫面。','No earlier view available.')}
     const label=s=>{
       if(s.topic)return topicAt(s.topic)?.label
       if(s.path)return sideName(s.path.side)+channels[s.path.id].name
       const a=s.anatomy
       if(!a)return t('人体总览','人體總覽','Overview')
       const p=a.plate,part=p?.study&&studyPieces(p.study,a.closeSide)[p.focus]
       return [names(a.selected),part&&studySide(p.study,a.closeSide)+part.label,
         p?.solo>=0&&t('单看','單看','Isolated'),a.mix&&t('混合图层','混合圖層','Mixed layers'),
         a.slice&&t('剖面','剖面','Cut')+' '+a.slice.axis+' '+a.slice.depth+'%',
         s.layers?.xray&&t('透视','透視','X-ray')].filter(Boolean).join(' · ')
     }
     const view=last.portrait&&valid(last.after,now)?{front:t('正面','正面','front'),side:t('侧面','側面','side'),rear:t('背面','背面','back')}[last.portrait]:''
     return {text:t('上次操作前','上次操作前','Before')+' · '+label(last.scene)+' → '+t('目前','目前','Now')+' · '+label(now)+(view?' · '+t('切换视角','切換視角','Requested view')+' · '+view:'')+'。'+t('按观察指令比较画面，模型本身没有改变。','按觀察指令比較畫面，模型本身沒有改變。','Only the display changes.'),prompts:[t('回到刚才','回到剛才','Go back')]}
   }
   if(intent.op==='culture')return cultureReply(capture(),intent.key,lang)
   if(!['zh-Hant','en'].includes(lang))return respond(intent)
   const previous=stack.at(-1)?.scene
   const before=capture()
   const reply=respond(intent,before)
   return localReply(reply,intent,reply.action||reply.restored?capture():before,previous)
 }
 function respond(intent,state){
   if(intent.op==='pastClue'){
     const last=stack.at(-1)
     if(!last)return {text:'还没有之前的对话画面。',prompts:['当前画面是什么']}
     const key=intent.clue.key+(intent.clue.color?'色':'')
     return {text:'刚才的视角没有保留像素。请回到刚才的画面，再按'+key+'查找模型候选。',prompts:['回到刚才',key+'的是什么']}
   }
   if(intent.op==='previous'){
     const last=stack.at(-1)
     if(!last)return {text:'还没有之前的对话画面。',prompts:['当前画面是什么']}
     const s=last.scene
     const reading=frameReading(s),plate=s.anatomy?.plate
     const label=reading?[reading.name,reading.label].filter(Boolean).join(' · '):plate?.study?studySide(plate.study,s.anatomy.closeSide)+studyPieces(plate.study,s.anatomy.closeSide)[plate.focus].label:s.topic?topicAt(s.topic)?.label:s.anatomy?names(s.anatomy.selected):s.path?sideName(s.path.side)+channels[s.path.id].name+(s.path.point==null?'':' · '+pointName(channels[s.path.id],s.path.point)):'人体总览'
     return {text:'上一次对话切换前看的是「'+label+'」。',source:'只读取本页暂存的画面记录。',prompts:['回到刚才','当前画面是什么']}
   }
   if(intent.op==='back'){
     const last=stack.pop()
     if(!last)return {text:'还没有可返回的对话画面。请先让图谱切换一个部位。',prompts:['看看心脏']}
     if(!restore(last.scene)){stack.push(last);return {retry:true,text:'画面暂未就绪，请稍后重试。'}}
     focus=null
     mark(last.anchor,last.choices)
     return {restored:true,text:'已回到刚才的画面，恢复视角、图层与进度。演示保持暂停。',prompts:['当前画面是什么','镜头状态']}
   }
   const s=state===undefined?capture():state
   let reply
   if(intent.op==='choice'){
     const choice=valid(options,s)&&options.choices[intent.index]
     if(!choice)return {text:'当前没有对应的候选项。请先问「它旁边有什么」，再按顺序选择。',prompts:['它旁边是什么']}
     reply={text:'已选中'+choice.label+'。',source:'依据上一条本机空间比较。',action:choice.action,topic:choice.topic,prompts:['它是什么','它前面是什么','回到刚才']}
   }else reply=sceneReply(intent,s,spatial,subject(s),stack.at(-1)?.scene)
   if(reply.action){
     const prior=remember()
     act(reply.action)
     if(prior&&reply.action.portrait){
       prior.portrait=reply.action.portrait
       prior.after={keys:signature(capture()),rev:revision()}
     }
     mark(reply.action.anchor,reply.choices)
     const subjects=intent.op==='related'&&membershipSubjects(s?.path)
     focus=subjects?{subjects,keys:signature(capture()),rev:revision()}:null
   }else if(reply.choices)mark(reply.anchor,reply.choices)
   else if(!['view','describe','layers'].includes(intent.op))options=null
   if(reply.source){
     const current=capture(),p=current?.path,plate=current?.anatomy?.plate
     if(current?.topic){
       const {kind,index,step=0}=current.topic
       reply.shot={kind:'topic',id:[kind,index,step].join('.')}
     }else if(plate?.study)reply.shot={kind:plate.solo>=0?'solo':'detail',id:plate.study+'.'+plate.focus,side:current.anatomy.closeSide}
     else if(p)reply.shot=p.point==null?{kind:'route',id:p.id}:{kind:'point',id:channels[p.id].points[p.point].id}
     else if(current?.anatomy?.selected.length===1)reply.shot={kind:'part',id:current.anatomy.selected[0]}
   }
   return reply
 }
 function mention(reply,preserve=false){
   if(!reply){
     if(!preserve)focus=null
     return
   }
   const record={keys:signature(capture()),rev:revision()}
   const subjects=namedSubjects(reply)
   if(!preserve)focus=subjects?{subjects,...record}:null
   else if(subjects?.length===2){
     const selected=focus?.subjects.length===1?focus.subjects[0].id:focus?.selected
     focus={subjects,selected:subjects.some(s=>s.id===selected)?selected:null,...record}
   }
   return ()=>valid(record,capture())
 }
 let recent
 function lesson(raw){
   const s=capture()
   const continuation=valid(recent,s)&&continueReading(raw,recent)
   if(continuation){
     recent={keys:signature(s),rev:revision(),...lessonContext(continuation,recent.query)}
     return continuation
   }
   const edit=valid(recent,s)&&!recent.reading&&followupEdit(raw,recent.query,recent.choices)
   if(edit?.issue)return {steps:[],clarification:{text:edit.issue,choices:[]}}
   if(edit?.choose&&!edit.choose())recent=null
   const phase=/^只看第([一二])个阶段$/.exec(raw)
   const frame=phase&&valid(recent,s)&&recent.frames?.[phase[1]==='一'?0:1]
   const wrist=s?.anatomy?.plate?.study==='wrist'&&/^看看这两条线$/.test(raw)
   const query=frame?'只看'+frame.label:wrist?(s.anatomy.closeSide==='R'?'右':'左')+'手腕的两根线':recent&&edit?.query||raw
   const result=buildLesson(query)
   const next=lessonContext(result,query)
   recent=next?{keys:signature(s),rev:revision(),...next,frames:result.comparison?result.steps.map(frameShot):null}:null
   return query===raw?result:{...result,reference:result.reference||query}
 }
 function buildLesson(raw){
   const input=sceneWords(raw),text=input?.cn||raw,lang=input?.language||activeLanguage()
   const s=capture()
   if(focus&&!valid(focus,s))focus=null
   const result=focusQuestion(text,focus,lang,s?.path)
   if(result?.clarification){
     const bound=focus
     for(const choice of result.clarification.choices)choice.choose=()=>{
       if(bound!==focus||!valid(bound,capture()))return false
       bound.selected=choice.id
       return true
     }
     return {steps:[],...result}
   }
   if(result?.reference){
     if(result.selected)focus.selected=result.selected
     return {...resolveLesson(result.reference,s,lang),reference:result.reference}
   }
   return localLesson(text,s,lang)
 }
 return {run,remember,lesson,mention,heldChoices:()=>heldChoices(capture(),activeLanguage()),clear(){stack.length=0;recent=comparison=options=focus=null}}
}
