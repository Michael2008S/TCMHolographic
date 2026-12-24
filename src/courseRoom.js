import {wristPartners} from './coursePrompts.js'
import {pinPosition} from './libraryPositions.js'
import {compareFrames} from './courseFrames.js'
import {courseSpace,showObservationRows} from './courseSpace.js'
import {bridgeLesson} from './bridgeLesson.js'
import {mountCourseLook} from './courseLook.js'
import {mountWristCard} from './wristCard.js'
import {mountWristQuestion} from './wristQuestion.js'
import {withLayers,withFork,withCourseView,coursePlace,keepCourse,refreshCourseHome} from './coursePlaces.js'
import {word} from './timeWords.js'
import {lessonPose,phaseStudy} from './motionLesson.js'

// Keep the traditional pairing as a discrete stop. Never interpolate a physical link.
export function courseAdvance(motion,position,elapsed,delta,speed=1){
 const ms=Math.min(120,Math.max(0,delta))*speed
 if(motion)return {position:position+ms/3200,elapsed:0}
 const next=elapsed+ms
 return next>=5000?{position:position+1,elapsed:0}:{position,elapsed:next}
}

export function advanceStation(motion,position,elapsed,dt,speed,last,traceFork){
 const next=courseAdvance(motion,position,elapsed,dt,speed)
 if(traceFork&&position===last&&next.position>last)return {position,elapsed:5000}
 return next
}
export const isFork=step=>step?.scene.kind==='shot'&&step.scene.steps[0]?.kind==='fork'
// Only camera/side changes inherit the pair. Back restores the exact
// historical state, including an intentionally absent companion.
export function wristTransition(current,to,reverse,back=false){
 const at=to.at??current.step
 const inherit=!back&&at===current.step&&to.at==null
 const peer=to.peer??(inherit?current.peer:undefined)
 return {at,peer:wristPartners(reverse,at,peer)?peer:undefined,refs:to.refs??(inherit&&current.refs)}
}

// Use the live atlas canvas and its existing controls. Restore both DOM
// slots before restoring the previous camera, including on Escape.
export function courseRoom({trackFork,compose,capture,restore,display,pose,reset,ready,layers,camera,lens}){
 let session
 function start(lesson,returnTo,{step:initial=0,refs=false,received=false,look:showLook=false,companion,camera:savedCamera,solo:savedSolo,forkTick,trace,settings}={}){
   if(session||!lesson?.steps?.length||!Number.isFinite(initial)||initial<0||initial>lesson.steps.length-1||
      lesson.kind!=='motion'&&!Number.isInteger(initial)||typeof refs!=='boolean')return
   const saved=capture()
   if(!saved)return
   let {steps}=lesson
   const history=[]
   const {lang}=lesson,last=steps.length-1,motion=lesson.kind==='motion'
   const t=(cn,en)=>word(cn,en,lang),$=id=>document.getElementById(id)
   const trigger=document.activeElement
   const room=document.createElement('dialog')
   room.id='courseRoom'
   room.setAttribute('aria-labelledby','courseTitle')
   const slots=[]
   function bring(id){
     const node=$(id),slot=document.createComment(id)
     node.before(slot);slots.push([node,slot])
     $('courseModel').append(node)
   }
   let peer=motion?undefined:companion,step=-1,position=0,request=0,stamp=null,elapsed=0,speed=1
   const pinned=new Map(),observations=new Map()
   let tracing=!!trace,adjusted=false
   const atEnd=()=>position>=last&&!(tracing&&isFork(steps[step])&&elapsed<5000)
   function drawFork(phase){
     if(!isFork(steps[step])||!trackFork)return
     trackFork(phase)
     $('forkPosition').value=String(Math.round(phase*1000))
   }
   const control=(id,text)=>'<button id="'+id+'">'+text+'</button>'
   function pause(){
     cancelAnimationFrame(request)
     request=0;stamp=null
     if($('coursePlay'))$('coursePlay').textContent=t(atEnd()?'重播':'连看',atEnd()?'Replay':'Play')
   }
   const navigate=()=>finish(true)
   function finish(navigating=false){
     if(!session)return
     pause()
     document.removeEventListener('visibilitychange',pause)
     window.removeEventListener('hashchange',navigate,true)
     session=null
     for(const [node,slot] of slots)slot.replaceWith(node)
     room.close();room.remove()
     restore(saved)
     if(navigating)return
     if(returnTo)returnTo(lesson.side)
     else (trigger?.isConnected?trigger:$(trigger?.id))?.focus({preventScroll:true})
   }
   function details(s){
     const refs=$('courseRefs')
     refs.replaceChildren()
     function add(tag,text){
       const el=document.createElement(tag)
       el.textContent=text;refs.append(el)
       return el
     }
     add('summary',t('为什么这样看 · 依据与编号','Why this view · Sources and IDs'))
     if(s.arrows)for(const row of s.arrows)add('strong',row)
     add('p',s.cue)
     for(const {label,url} of s.sources){
       const link=add('a',label+' ↗')
       link.target='_blank';link.rel='noreferrer';link.href=url
     }
     for(const model of s.models)add('small',model)
     add('small',s.reviews.map(([,key])=>key).join(' · '))
     const space=courseSpace(lesson,s)
     if(space){
       const panel=add('details','')
       panel.id='courseSpace'
       if(layers&&s.quote&&lesson.side){
         const b=add('button',t('体表之后 · 同侧分层','From surface to layers'))
         b.id='courseLayers'
         b.onclick=()=>{pause();layers({side:lesson.side,quote:s.quote,warning:space.groups.map(([why])=>why).join(' ')})}
       }
       for(const [tag,text] of [['summary',space.title],['p',space.intro],...space.groups.map(([why,ids])=>['small',why+' · '+ids.join(' / ')])]){
         const row=document.createElement(tag)
         row.textContent=text
         panel.append(row)
       }
       showObservationRows(panel,lesson,s,null,observations,()=>{
         pause()
         if(ready())return {view:camera.get(),position,phase:s.phase?.id,solo,models:s.models,time:new Date().toISOString()}
       })
     }
     compareFrames(refs,lesson,steps.indexOf(s),{pause,ready,lens,pose,current:()=>position,view:()=>camera?.get()})
   }
   function locate(value){
     if(position!==value){$('courseSaved').textContent='';elapsed=0}
     position=Math.max(0,Math.min(last,value))
     const clock=motion?lessonPose(lesson,position):null
     const i=clock?clock.index:position
     const s=steps[i]
     look(i,position!==i)
     study?.(position)
     if(step!==i){
       if(!motion||step<0)display(s)
       step=i
       if(!motion&&trackFork){
         $('forkControls').hidden=!isFork(s)
         adjusted=false
         if(isFork(s)){
           $('forkPosition').value=String(Math.round(s.scene.t*1000))
           if(tracing)drawFork(0)
         }
       }
       $('courseSelect').value=String(i)
       $('courseText').textContent=s.text
       $('coursePart').textContent=s.part
       $('courseQuote').hidden=!s.quote
       $('courseQuote').textContent=s.quote||''
       $('courseRefs').open=false
       details(s)
       mountWristQuestion($('askWrist'),lesson,i,follow,history.length>0,peer,history.at(-1))
       mountWristCard($('shareWrist'),lesson,i,peer,lens)
       $('coursePage').scrollTop=0
     }
     if(clock){
       pose(clock)
       $('courseSlider').value=String(Math.round(position*1000))
       const moving=position!==i
       $('courseSlider').setAttribute('aria-valuetext',clock.label)
       for(const [id,text] of [['courseTime',clock.label],['courseTransition',moving?s.label+' → '+steps[i+1].label:''],['courseText',moving?s.transition:s.text]]){
         if($(id).textContent!==text)$(id).textContent=text
       }
     }else $('courseTime').textContent=s.label
     if(!motion&&$('composeWrist'))$('composeWrist').textContent=position===last?
       t('复述两句与表里的区别 · 写进作品','Retell the difference · Compose'):t('按本侧和读序编排','Compose with this side and order')
     $('coursePrev').disabled=position===0
     $('courseNext').disabled=position===last
     if(!request)$('coursePlay').textContent=atEnd()?t('重播','Replay'):t('连看','Play')
   }
   function jump(i){pause();locate(i)}
   function follow(action){
     if(!session||motion)return
     const to=action.back?history.pop():action
     if(!to)return
     const {at,peer:nextPeer,refs:nextRefs}=wristTransition({step,peer,refs:$('courseRefs').open},to,lesson.reverse,action.back)
     const side=to.side??lesson.side
     if(!steps[at]||!['L','R'].includes(side))return
     if(!action.back&&(at!==step||side!==lesson.side||to.view)){
       history.push({turn:to.view,side:lesson.side,at:step,peer,refs:$('courseRefs').open,camera:camera?.get()})
       if(history.length>12)history.shift()
     }
     if(side!==lesson.side){
       lesson=bridgeLesson(side,lang,lesson.reverse)
       steps=lesson.steps
       updateHeader()
       confirmed=null
       $('courseSaved').textContent=''
     }
     peer=nextPeer
     look=mountCourseLook($('courseLook'),lesson,{pause,jump,refs:$('courseRefs'),companion:peer,compareWrist:follow})
     step=-1
     jump(at)
     if(action.back&&to.camera)camera.restore(to.camera)
     else if(to.view)camera.turn(to.view)
     $('courseRefs').open=!!nextRefs
     if(to.panel==='manual')return
     const ask=$(to.panel==='look'?'courseLook':'askWrist')
     ask.open=true
     ask.querySelector('summary').focus({preventScroll:true})
     $('coursePage').scrollTop=0
   }
   function tick(now){
     if(!session||!request)return
     try{
       if(ready()){
         const dt=stamp==null?0:Math.min(120,Math.max(0,now-stamp))
         const next=advanceStation(motion,position,elapsed,dt,speed,last,tracing&&isFork(steps[step]))
         elapsed=next.elapsed
         if(tracing&&isFork(steps[step]))drawFork(next.position===position?elapsed/5000:1)
         if(next.position!==position){
           if(!motion){
             peer=undefined
             look=mountCourseLook($('courseLook'),lesson,{pause,jump,refs:$('courseRefs'),compareWrist:follow})
           }
           locate(next.position)
           if(!motion&&pinned.has(viewKey()))camera.restore(pinned.get(viewKey()))
         }
       }
     }catch{
       pause()
       $('courseTime').textContent=t('模型未就绪，请重试','Model unavailable. Retry.')
       return
     }
     stamp=now
     if(atEnd())pause()
     else request=requestAnimationFrame(tick)
   }
   session={finish,pause,reading:()=>({kind:'course',lesson,step:Math.floor(position),item:coursePlace(lesson,position,$('courseRefs').open,look.companion),title:t('当前试读','Current lesson')+' · '+steps[Math.max(step,0)].label})}
   room.innerHTML=`<div id="courseModel"></div><article id="coursePanel">
   <div class="lessonTop"><small>${t('观络 · 课程试读','Guanluo · Trial lesson')}</small>${control('courseExit',t('回到原图','Return'))}</div>
   <section id="coursePage">${received&&motion?'<small id="stopReceived">'+(companion==null?t('旧编号 · 按本幅默认问题对照','Legacy code · Default comparison'):t('收到的定格与对照 · 不自动保存','Shared comparison · Not saved'))+'</small>':received?'<small id="wristReceived">'+t('收到的腕后文化卡 · 不自动保存','Shared wrist card · No automatic save')+'</small>':''}<h2 id="courseTitle"></h2><h3 id="coursePart"></h3>
   <blockquote id="courseQuote" lang="zh-Hant" hidden></blockquote>
   <p id="courseText"></p><details id="courseLook"></details>${motion?'<details id="phaseStudy"></details>':''}<details id="askWrist" hidden></details><p id="courseLimit"></p><div id="courseActions">${control('courseKeep',t('保存本幅','Save place'))}${control('coursePin',t('另存到多处收藏','Pin separately'))}</div>
   <small id="courseSaved" role="status"></small><details id="shareWrist" hidden></details><details id="courseRefs"></details></section>
   <div class="courseControls"><div class="courseLine"><b id="courseTime"></b><span id="courseTransition"></span>${motion?'':control('coursePlay',t('连看','Play'))}${control('courseFit',t('重新定位','Refocus'))}</div>
   ${motion?'<div class="courseLine">'+control('coursePlay',t('连看','Play'))+'<input type="range" id="courseSlider" aria-label="'+t('阶段进度','Lesson progress')+'" min="0" max="'+last*1000+'" value="0" step="1"></div>':''}
   <div class="courseLine">${control('coursePrev',t('上一步','Prev'))}
   <select id="courseSelect" aria-label="${t('直接定位','Jump to a step')}"></select>${control('courseNext',t('下一步','Next'))}</div>
   </div></article>`
   document.body.append(room)
   const study=motion?phaseStudy($('phaseStudy'),lesson,jump):null
   if(study)$('phaseStudy').ontoggle=()=>{if($('phaseStudy').open){pause();study(position)}}
   let look=mountCourseLook($('courseLook'),lesson,{pause,jump,companion,refs:$('courseRefs'),compareWrist:motion?null:follow})
   $('courseTitle').textContent=lesson.title
   function updateHeader(){
     if(!motion)room.querySelector('.lessonTop small').textContent=(lesson.side==='R'?t('右腕','Right wrist'):t('左腕','Left wrist'))+' · '+
     (lesson.reverse?t('反读','Reverse'):t('正读','Forward'))
   }
   updateHeader()
   $('courseLimit').textContent=lesson.limit
   steps.forEach((s,i)=>$('courseSelect').add(new Option((i+1)+' / '+steps.length+' · '+s.label,String(i))))
   const direct=at=>motion?jump(at):follow({at,panel:'manual'})
   $('courseSelect').onchange=e=>direct(Number(e.target.value))
   $('coursePrev').onclick=()=>direct(Math.ceil(position)-1)
   $('courseNext').onclick=()=>direct(Math.floor(position)+1)
   $('courseFit').onclick=()=>{pause();reset(steps[step]);if(isFork(steps[step])&&trackFork){elapsed=0;adjusted=false;drawFork(tracing?0:steps[step].scene.t);pause()}}
   $('courseExit').onclick=()=>finish()
   let solo=motion?!!steps[0].scene.solo:null
   if(motion){
     const tools=document.createElement('div')
     $('phaseStudy').after(tools)
     const toggle=document.createElement('button')
     toggle.id='courseIsolate'
     const label=()=>{
       toggle.textContent=t('单看当前结构','Isolate structure')
       toggle.setAttribute('aria-pressed',String(solo))
     }
     label();tools.append(toggle)
     toggle.onclick=()=>{
       pause()
       solo=!solo
       const fixed=camera?.get()
       display({...steps[step],scene:{...steps[step].scene,solo}})
       if(fixed)camera.restore(fixed)
       pose(lessonPose(lesson,position));label()
     }
     if(compose){
       const make=document.createElement('button')
       tools.append(make)
       make.id='composePhase'
       make.textContent=t('从最近定格编排 30 秒','Compose 30 s from nearest stop')
       make.onclick=()=>{
         pause()
         const phase={id:lesson.id,index:Math.round(position),solo}
         finish(true)
         compose({phase})
       }
     }
   }
   if(!motion&&trackFork){
     const controls=document.createElement('div')
     controls.id='forkControls'
     controls.innerHTML='<label><input type="checkbox">'+t('连看时跟随腕后两支 · 编者示意','Trace both branches during playback · Editorial')+'</label><input id="forkPosition" type="range" min="0" max="1000">'
     $('courseQuote').after(controls)
     $('forkPosition').setAttribute('aria-label',t('腕后路线进度','Branch progress'))
     controls.querySelector('input').checked=tracing
     controls.querySelector('input').onchange=e=>{tracing=e.target.checked;pause()}
     $('forkPosition').oninput=e=>{adjusted=true;elapsed=+e.target.value*5;pause();drawFork(elapsed/5000)}
   }
   if(!motion&&compose){
     const make=document.createElement('button')
     make.id='composeWrist'
     make.textContent=t('按本侧和读序编排','Compose with this side and order')
     $('shareWrist').after(make)
     make.onclick=()=>{
       const item=coursePlace(lesson,step,$('courseRefs').open,peer)
       finish(true)
       compose({wrist:item,retell:step===last})
     }
   }
   const keep=$('courseKeep'),status=$('courseSaved'),references=$('courseRefs')
   const opt=document.createElement('label'),remember=document.createElement('input')
   remember.id='courseRememberView';remember.type='checkbox';remember.checked=!!savedCamera
   opt.append(remember,t('书签附机位、图层与单看状态 · 私人备份需 4.36+','Include angle, layers and isolation · Requires 4.36+'))
   $('courseActions').after(opt)
   function placeAt(at,open){
     const base=coursePlace(lesson,at,open,look.companion)
     if(remember.checked&&!ready())throw Error('Model pending')
     const view=remember.checked?withCourseView(base,camera.get(),solo):base
     const full=isFork(steps[step])&&(adjusted||tracing)?withFork(view,+$('forkPosition').value,tracing):view
     return remember.checked&&camera.settings?withLayers(full,camera.settings()):full
   }
   let confirmed=null
   function showSaveState(){
     if(confirmed?.at!==position)return
     status.textContent=references.open===confirmed.open?
       t('已保存本幅和依据的展开状态。首页续课，收藏中管理。','Saved with source visibility. Resume on Home or manage in Saved.'):
       t('本幅已保存。依据的展开状态已改变，想保留请再保存一次。','Step saved. Source visibility changed. Save again to keep this change.')
   }
   references.ontoggle=showSaveState
   $('coursePin').onclick=async()=>{
     pause();confirmed=null
     try{
       await pinPosition(localStorage,placeAt(position,references.open))
       status.textContent=t('已加入多处收藏，首页优先续读此处。','Pinned. Resume here from Home.')
     }catch{status.textContent=t('无法收藏，请检查空间或 100 处上限。','Check storage or the 100-position limit.')}
   }
   keep.onclick=async()=>{
     pause()
     if(motion)locate(Math.round(position*1000)/1000)
     const at=position,open=references.open
     confirmed=null
     keep.disabled=true
     status.textContent=t('正在保存…','Saving…')
     try{
       await keepCourse(localStorage,placeAt(at,open))
       refreshCourseHome()
       if(at===position){confirmed={at,open};showSaveState()}
     }catch{status.textContent=t('保存失败。请检查书签版本与本机空间。','Save failed. Check bookmark compatibility and storage.')}
     finally{keep.disabled=false}
   }
   function viewKey(){return motion?lesson.id:lesson.side+'-'+step}
   {
     const tools=$('courseActions')
     const action=(label,fn)=>{
       const b=document.createElement('button')
       b.textContent=label;b.onclick=()=>{pause();fn(b)};tools.append(b)
     }
     action(t('慢看 × 0.5','Slow × 0.5'),b=>{
       speed=speed===1?.5:1
       b.textContent=speed===1?t('慢看 × 0.5','Slow × 0.5'):t('恢复原速','Normal speed')
     })
     let priorAngle
     for(const [key,label] of [['front',t('正面','Front')],['side',t('侧面','Side')],['rear',t('背面','Back')]]){
       action(label,()=>{
         if(!ready())return
         if(priorAngle?.at!==viewKey())priorAngle={at:viewKey(),view:camera.get()}
         camera.turn(key)
         $('courseSaved').textContent=steps[step].cue
       })
     }
     action(t('返回原观察角','Return to original angle'),()=>{
       if(priorAngle?.at===viewKey())camera.restore(priorAngle.view)
       priorAngle=null
     })
     action(t('记住机位','Keep angle'),()=>{
       if(!ready()){$('courseSaved').textContent=t('请等待画面就绪','Wait for the model');return}
       pinned.set(viewKey(),camera.get())
       $('courseSaved').textContent=t('机位仅在本次课堂保留','Angle kept for this session')
     })
     action(t('回到机位','Restore angle'),()=>{
       const v=pinned.get(viewKey())
       if(v)camera.restore(v)
       else $('courseSaved').textContent=t('请先在此处记住机位','Keep a view here first')
     })
     room.addEventListener('pointerdown',event=>{if(request&&!event.target.closest('#coursePlay'))pause()})
     if(motion)$('courseSlider').oninput=e=>jump(+e.target.value/1000)
     $('coursePlay').onclick=()=>{
       if(request)return pause()
       if(atEnd())locate(0)
       $('coursePlay').textContent=t('暂停','Pause')
       request=requestAnimationFrame(tick)
     }
   }
   room.oncancel=e=>{e.preventDefault();finish()}
   room.onkeydown=e=>e.stopPropagation()
   room.onclose=()=>{if(session?.finish===finish)finish()}
   document.addEventListener('visibilitychange',pause)
   window.addEventListener('hashchange',navigate,true)
   try{
     $('dialog').close()
     bring('surface');bring('meshStatus')
     room.showModal()
     locate(initial)
     if(forkTick!=null&&isFork(steps[step])){
       adjusted=true;elapsed=forkTick*5;drawFork(forkTick/1000);pause()
     }
     if(savedCamera){
       if(motion&&savedSolo!==solo)$('courseIsolate').click()
       if(settings)camera.apply?.(settings)
       if(!camera.restore(savedCamera))$('courseSaved').textContent=t('机位未恢复，请重新取景。','Angle unavailable. Reframe the view.')
     }
     if(showLook){
       $('courseLook').open=true
       $('courseLook').querySelector('summary').focus()
     }
     $('courseRefs').open=refs
   }catch(error){finish();throw error}
   return true
 }
 return {start,pause:()=>session?.pause(),reading:()=>session?.reading(),get active(){return !!session},stop(){session?.finish()}}
}
