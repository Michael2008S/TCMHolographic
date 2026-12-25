import {channelFor} from './channelLessons.js'
import {appendShotProof,proofForEdges} from './shotEvidence.js'
import {relationFor} from './relationShots.js'
import {liveSession} from './realtime.js'
import {local} from './models.js'
import {command} from './commands.js'
import {parseQuery,normalize,course} from './knowledge.js'
import {nodes,edges} from './graph.js'
import {channels} from './routes.js'
import {respond,summary} from './pocket.js'
import {conceptId,title} from './storyboard.js'
import {routeIntent} from './navigation.js'

export function turnAnswer(text,step,selected,t,selectedSide){
 const q=normalize(text)
 const op=command(q)
 if(op==='resume'||/^(继续|接着讲|继续讲|继续讲解|接着看|回到刚才的演示)$/.test(q))return {action:'resume'}
 if(op==='pause')return {text:'已停在当前镜头。可以追问、调整视角，或继续。'}
 if(['plus','minus','front','rear','side','reset'].includes(op))return {action:'view',op,text:'已调整视角，继续时回到插问前的镜头。'}
 if(op?.op==='add'||op?.op==='organ')return {action:'add',ids:op.ids,text:'已叠加'+op.title.replace(/^(单独查看|叠加)/,'')+'。可拖动模型对照观察。'}
 const pair=relationFor(step),courseShot=channelFor(step)
 if(!selected&&(pair||courseShot)&&/^(?:这是哪里|这是什么|是什么关系|为什么|它们有什么关系|这条线是什么意思|有什么依据|出处呢|这里是什么)$/.test(q))
   return courseShot?{text:courseShot.context+courseShot.limit,list:courseShot.edges}:{text:pair.context+pair.limit,list:[pair.edge]}
 const id=selected||conceptId(step)
 const route=nodes.get(id)?.action
 const code=route?.[0]==='point'?route[1]:route?.[0]==='channel'?route[1]:null
 if(op?.op==='fork'||/^(这里|为什么|这段|这条经)?(为什么)?(分开|分叉|有两条|分成两条线|要分开)$/.test(q)){
   if(code!=='LU'||!['route','point','fork'].includes(step.kind))return {text:'请先选择肺经的腕后段。其他位置没有对应的分支讲解，不能直接套用。'}
   if(route?.[0]==='point'&&![6,7,8].includes(route[2])){
     return {text:'这个标记不能说明分支起点。请看肺经腕后段，图中位置仅为示意。'}
   }
   const tip=step.kind==='route'&&t!=null?(t<.65?'当前播放位置不一定在腕后。现在移到腕部对照。':'现在对照腕后与两指。'):''
   return {action:'fork',text:tip+course.cards.branch.text,list:edges.filter(e=>course.cards.branch.edges.includes(e.id))}
 }
 if(/^(这是哪里|这是哪儿|这里是哪里|这是哪一段|这里|这是什么|这里是什么|这是什么穴位)$/.test(q)){
   if(selected||step.kind==='point'){
     const [,c,i]=nodes.get(id).action
     const place=({L:'左侧',R:'右侧',M:'正中'})[selected?selectedSide:step.side]||''
     return {text:place+nodes.get(id).name+'，'+channels[c].name+'的第'+(i+1)+'个体表标记。位置仅供图解。',list:edges.filter(e=>e.from===id&&e.relation==='归属')}
   }
   if(step.kind==='route')return {text:'当前是'+channels[step.id].name+'。请点一个亮起的穴位或标签，确认你指的位置。'}
   return {text:'当前镜头为'+title(step)+'。可输入想对照的结构名称，例如“叠加胸廓”。'}
 }
 if(['safety','distribution'].includes(parseQuery(text).key)&&!routeIntent(text))return {text:respond(text).notice}
 const node=nodes.get(id)
 const prior=node?respond(node.name):null
 const answer=respond(text,prior)
 return {text:summary(answer),list:answer.list}
}

export function setupTurns({player,voice,scene,evidence,prefs,onTour}){
 const $=id=>document.getElementById(id)
 const box=$('turnPanel'),ask=$('turnAsk'),field=$('turnText'),mic=$('talk'),liveBtn=$('turnLive')
 const available=!!(local()&&document.body.dataset.dictation==='mac'&&navigator.mediaDevices?.getUserMedia)
 liveBtn.hidden=!available
 let live=null,before=null,selected=null,selectedSide=null
 function status(text=''){
   $('turnLiveRow').hidden=!available&&!text
   $('turnStatus').textContent=text
 }
 status()
 function begin(){
   if(!player.active)return
   if(!before){
     before=scene.capture()
     $('turnKeep').hidden=true
     $('turnKeep').querySelector('input').checked=false
     $('turnReply').textContent='演示已暂停。可点选图中标记，或直接提问。'
     $('turnEvidence').hidden=true
     $('turnExamples').replaceChildren()
     const options=player.current.id==='LU'?['这里为什么分开','叠加手骨']:['这是哪里','放大','叠加胸廓']
     if(player.tour){
       const {topic,lang,seconds,side}=player.tour.task
       const flip=side==='R'?'换到左手，从背面看':'换到右手，从背面看'
       const edit=lang==='en'?'改成中文':seconds>30?'改成英文，压缩到30秒':'改成英文'
       const canEdit=!(topic==='frame'&&!player.tour.task.hash)
       options.splice(0,options.length,
         ...(topic==='wrist'?['放大手腕',flip]:[]),
         '这段话出自哪里？',
         ...(canEdit?[edit]:[]),
         '分享','撤销')
     }
     for(const prompt of options){
       const btn=document.createElement('button')
       btn.textContent=prompt;btn.onclick=()=>submit(prompt)
       $('turnExamples').append(btn)
     }
   }
   player.pause(true)
   ask.setAttribute('aria-expanded','true')
   ask.textContent='收起'
   box.hidden=false
   $('projection').classList.add('questioning')
   const token=turnId
   return ()=>token===turnId&&!!before
 }
 function stopMic(){
   if(mic.dataset.command!=='turn')return
   voice.stopMic();delete mic.dataset.command
   $('turnMic').textContent='听写'
 }
 let turnId=0,turnJob
 function finish(reason){
   turnJob?.abort()
   turnId++
   stopMic()
   if(reason==='end')live?.stop()
   if(!before)return
   voice.stop()
   scene.restore(before,reason==='resume'&&$('turnKeep').querySelector('input').checked)
   before=null;selected=null;selectedSide=null
   ask.textContent='插问';ask.setAttribute('aria-expanded','false')
   box.hidden=true;field.value='';field.blur()
   $('projection').classList.remove('questioning')
   status(live?'正在本机聆听':'')
 }
 function submit(raw){
   if(!player.active||!raw.trim())return
   begin();stopMic()
   field.value='';field.blur()
   turnJob?.abort()
   const id=++turnId
   if(player.tour){
     turnJob=new AbortController()
     if(onTour?.(raw,()=>id===turnId&&!!before,turnJob.signal,submit))return
   }
   const a=turnAnswer(raw,player.current,selected,player.snapshot().t,selectedSide)
   if(a.action==='resume'){player.pause(false);return}
   if(a.action==='view')scene.view(a.op)
   if(a.action==='add'){scene.add(a.ids);$('turnKeep').hidden=false}
   $('turnReply').textContent=a.text
   $('turnEvidence').hidden=!a.list?.length
   $('turnEvidence').open=false
   $('turnEvidence').querySelector('article').innerHTML=a.list?.length?evidence(a.list):''
   for(const step of proofForEdges((a.list||[]).map(e=>e.id)))appendShotProof($('turnEvidence').querySelector('article'),step)
   if(a.action==='fork')scene.fork()
   status(live?'本机聆听中 · 说“继续”返回':'')
   if(player.sound)voice.speak(a.text)
 }
 ask.onclick=()=>before?finish('cancel'):begin()
 $('turnForm').onsubmit=e=>{e.preventDefault();submit(field.value)}
 field.oninput=()=>{voice.stop();stopMic();live?.discard()}
 $('turnMic').onclick=()=>{
   if(live)return
   if(mic.dataset.command==='turn'&&mic.getAttribute('aria-pressed')==='true'){mic.click();return}
   begin()
   mic.dataset.command='turn'
   mic.click()
 }
 mic.addEventListener('commandText',e=>{
   if(!before||mic.dataset.command!=='turn')return
   stopMic();submit(e.detail.slice(0,120))
 })
 mic.addEventListener('commandStatus',e=>{
   if(mic.dataset.command==='turn')status(e.detail)
 })
 new MutationObserver(()=>{
   $('turnMic').textContent=mic.dataset.command==='turn'&&mic.getAttribute('aria-pressed')==='true'?'停止':'听写'
 }).observe(mic,{attributeFilter:['aria-pressed']})
 liveBtn.onclick=()=>{
   if(live){live.stop();return}
   if(!available||!player.active)return
   stopMic()
   liveBtn.setAttribute('aria-pressed','true')
   liveBtn.textContent='关闭实时对话';$('turnMic').hidden=true
   live=liveSession({
     status:text=>status(text.replace('继续讲课','继续')),interrupt:begin,submit,
     speaking:()=>voice.speaking,spoken:()=>voice.spoken,
     sensitivity:prefs().sensitivity,silence:Number(prefs().silence),
     missed:()=>status('没有听清。已暂停，请再试一次。'),
     closed:reason=>{
       live=null;liveBtn.textContent='开启实时对话';liveBtn.setAttribute('aria-pressed','false')
       $('turnMic').hidden=false;status(reason)
     }
   })
   live.open()
 }
 const disconnect=()=>{stopMic();live?.stop();if(player.active)voice.stop()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)disconnect()})
 window.addEventListener('pagehide',disconnect)
 return {finish,begin,
   bookmark(){
     if(!before)return scene.capture()
     const keep=$('turnKeep').querySelector('input').checked
     return {...before,extra:keep?scene.capture().extra:before.extra}
   },
   pick(id,side){begin();selected=id;selectedSide=side;submit('这是哪里')}}
}
