import {courseTitle} from './courseSearch.js'
import {word,timeLang} from './timeWords.js'
import {studyView,sceneHash} from './studyViews.js'
import {studyText} from './studyLanguages.js'
import {rhythm} from './rhythm.js'
import {valvePhase} from './valveCycle.js'

// Trial narration reuses the existing hold IDs. Times are animation clock
// positions only. Keep each comparison on the same structure and camera.
const scripts={
 cage:[31,[
   ['exhale','在胸廓下缘找到金色的膈肌。记住弧顶相对肋骨的位置。','Find the gold diaphragm at the lower ribs. Notice the height of the dome.'],
   ['inhale','沿同一侧肋骨向下看，弧顶比刚才低。肋骨也在动，试着把目光放回中间。','Follow the ribs down the same side. The dome sits lower. The ribs also move, so check the centre again.'],
   ['exhale','回看开始的弧线。拖动进度条，分辨穹顶回升和镜头移动的区别。','Compare with the opening curve. Scrub back to see the dome rise without moving the camera.']
 ]],
 pulmonary:[25,[
   ['exhale','先找金色的左肺上叶，沿外缘看一遍。记住它与胸廓的相对位置。','Trace the edge of the gold upper left lobe. Note its position in the chest.'],
   ['inhale','外缘向外展开。试着沿同一条边来回拖看，其他肺叶也随演示变化。','The outer edge expands. Scrub back and forth along that edge. Other lobes also move in the demonstration.'],
   ['exhale','再看一次起点。五个肺叶共用一组变换，不能用这幅图比较各叶的通气量。','Look back at the start. The five lobes share one transform. This view cannot compare ventilation among lobes.']
 ]],
 cardiac:[4,[
   ['eject','先看二尖瓣的两片瓣叶。射血定格里，模型把房室瓣画成关闭。','Find the two mitral leaflets. In the ejection view the model shows the atrioventricular valves closed.'],
   ['closed','继续看射血后的这一刻。房室瓣和动脉瓣在示意中都关闭。单看时这里只显示二尖瓣。','Just after ejection both sets of valves are shown closed. The isolated view shows only the mitral valve.'],
   ['fill','两片瓣叶分开。比较前后两个定格，留意开合方向。','The two leaflets separate. Compare with the previous stop and watch the direction of opening.'],
   ['eject','再回到射血。过渡中还有短暂的关闭，三个定格只用来提示观察顺序。','Return to ejection. There is a brief closure in the transition. The three reference views are selected cues.']
 ]]
}
export const motionKeys=Object.keys(scripts)
export function motionLesson(id,lang=timeLang()){
 if(!Object.hasOwn(scripts,id))return
 const [focus,rows]=scripts[id],heart=id==='cardiac'
 const w=(s,t)=>word(s,t,lang)
 const title=courseTitle(id,lang)
 const limit=heart?w('转轴与时长为教学设定，未模拟密闭、压力或血流。讲稿与位置待复核。','Illustrative timing and hinge axes. No simulation of sealing, pressure or flow. Narration and alignment await review.'):
   w('幅度、颜色与时长为教学设定，不能读出实测通气量。讲稿与位置待复核。','Illustrative motion, colour and timing. No measured ventilation. Narration and alignment await review.')
 const steps=rows.map(([frame,text,translation],i)=>{
   const view=studyView(sceneHash({id,side:'L',focus,solo:heart,frame}))
   const {phase,hash,scene,part,sources,reviews}=view
   const label=studyText(phase.label,lang)
   const cue=heart?w('依据说明心动阶段。瓣叶沿演示轴转动，三个定格取自同一模型。','The reference explains the heart cycle. Leaflets rotate about illustrative axes. All stops use the same model.'):
     w('依据说明呼吸时的变化方向。定格取自同一个演示周期，颜色用来辨认选中结构。','The source describes the direction of breathing movement. These stops share one animation cycle. Colour marks the selected part.')
   const transition=heart?w('看两片瓣叶怎样开合。下方阶段随动画更新，拖到定格再读这一步。','Watch the leaflets move. Follow the live phase below and stop at a marker to read the step.'):
     id==='cage'?w('用同一根肋骨作参照，跟着弧顶走一遍。','Use the same rib for reference and follow the dome.'):
     w('沿金色肺叶的同一条边，来回拖看轮廓。','Scrub along the same edge of the gold lobe to compare its outline.')
   return {label,phase,hash,scene,sources,reviews,cue,transition,text:w(text,translation),part:studyText(part.label,lang),
     models:part.items.map(item=>[item.source,item.fma,item.name].filter(Boolean).join(' · ')),returning:i===rows.length-1}
 })
 return {id,kind:'motion',title,limit,steps,lang}
}

// The simulator couples cardiac and breathing phases. Locate the next
// occurrence of the starting phase on that clock, rather than interpolating
// backwards from a late hold to an earlier one.
function nextEjection(time){
 const target=rhythm(time).cardiac
 let lo=.8,hi=1.4
 for(let i=0;i<40;i++){
   const mid=(lo+hi)/2
   if(rhythm(mid).cardiac<target)lo=mid
   else hi=mid
 }
 return (lo+hi)/2
}
export function lessonPose(lesson,position){
 const {steps,id,lang}=lesson
 if(lesson.kind!=='motion'||!Number.isFinite(position)||position<0||position>steps.length-1)throw Error('Invalid phase position')
 const index=Math.floor(position),t=position-index
 const {phase}=steps[index],heart=id==='cardiac'
 const next=steps[index+1]
 const last=index+2===steps.length
 const end=last?(heart?nextEjection(next.phase.time):4.8):next?.phase.time
 const time=t?phase.time+(end-phase.time)*t:phase.time
 const label=t&&!heart?(index===0?word('吸气','Inhale',lang):word('呼气','Exhale',lang)):
   studyText(t?valvePhase(rhythm(time).cardiac).label:phase.label,lang)
 return {time,index,label,beating:heart,breathing:!heart,paused:true}
}

export function phaseExplanation(lesson,start,at){
 if(!Number.isInteger(start)||!lesson.steps[start+1]||at<start||at>start+1)throw Error('无效演示区间')
 const w=(a,b)=>word(a,b,lesson.lang)
 const label=lessonPose(lesson,at).label
 const subject=lesson.id==='cage'?w('穹顶中部与两侧肋缘','Dome centre and rib margins'):
   lesson.id==='pulmonary'?w('左上叶同一条外缘','The same upper left lobe edge'):w('两片瓣叶的间隙','The gap between the two leaflets')
 const cues=[
   w('先记住这一幅的位置。','Remember the starting position.'),
   w('与起点比较，哪一处开始变？','What starts changing from the first view?'),
   w('保持机位，比较两端。进度一半不代表形变一半。','Keep the view fixed. Halfway in time need not mean halfway in shape.'),
   w('对照下一幅，观察还在变化的部分。','Compare with the next stop. What still changes?'),
   w('回看起点。仅比较示意，不能测量个体功能。','Return to the start. Illustrative only. No individual measurements.')
 ]
 return [label,subject,cues[at===start+1?4:Math.floor((at-start)*4)]].join(' · ')
}
export function motionWindow(lesson,position){
 const {index}=lessonPose(lesson,position)
 const start=Math.min(index,lesson.steps.length-2)
 const a=lesson.steps[start],b=lesson.steps[start+1]
 return {start,a,b,frames:Array.from({length:5},(_,i)=>{
   const at=start+i/4
   return {at,label:lessonPose(lesson,at).label,selected:position===at}
 })}
}

// Each control samples the existing clock. No auto-play, measured time or
// inferred coordinates. The two ends remain readable without moving the model.
export function phaseStudy(host,lesson,jump){
 const w=(a,b)=>word(a,b,lesson.lang)
 const add=(tag,text)=>{
   const el=document.createElement(tag)
   el.textContent=text;host.append(el);return el
 }
 add('summary',w('分步看变化 · 两端与中间三帧','Five stills · Compare a transition'))
 const title=add('strong',''),first=add('p','')
 const controls=Array.from({length:5},()=>add('button',''))
 const explanation=add('p','')
 explanation.id='phaseExplanation'
 const last=add('p','')
 add('small',w('百分比是本段演示进度。逐次点选，保持相同机位。无需播放也可对读两端。','Percentages mark progress within this illustration. Compare the endpoints without playback.'))
 const source=add('a','')
 source.rel='noreferrer';source.target='_blank'
 let fixed,previous
 function update(at){
   if(!host.open)return
   const start=at===fixed+1?fixed:Math.min(Math.floor(at),lesson.steps.length-2)
   const hint=phaseExplanation(lesson,start,at)
   if(explanation.textContent!==hint)explanation.textContent=hint
   if(previous===start){
     controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(at===start+i/4)))
     return
   }
   previous=start
   const {a,b,frames}=motionWindow(lesson,start)
   title.textContent=a.part+' · '+a.label+' → '+b.label
   first.textContent=a.text;last.textContent=b.text
   source.href=a.sources[0].url;source.textContent=a.sources[0].label+' ↗'
   controls.forEach((btn,i)=>{
     const frame=frames[i]
     btn.textContent=i*25+'% · '+frame.label
     btn.setAttribute('aria-pressed',String(at===frame.at))
     btn.onclick=()=>{
       fixed=start
       try{jump(frame.at)}finally{fixed=undefined}
     }
   })
 }
 return update
}
