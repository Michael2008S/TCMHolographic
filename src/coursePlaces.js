import {layersOf} from './visits.js'
import {rememberShelf} from './libraryResume.js'
import {courseLook} from './coursePrompts.js'
import {word,timeLang} from './timeWords.js'
import {motionKeys,motionLesson} from './motionLesson.js'
import {bridgeLesson} from './bridgeLesson.js'
import {withLibraryLock} from './learning.js'

export const courseKey='guanluo.library.v1.coursePlaces'
import {validView} from './viewState.js'
import {studyZoom} from './detailAtlas.js'
const fields=['v','id','side','reverse','step','tick','refs','anchor']
const invalid=()=>{throw Error('试读书签格式或课程版本不兼容')}
const slot=p=>[p.id,p.side,p.reverse].join('/')
const wrist='wrist-bridge'
const anchor=s=>s.phase?s.scene.id+'.'+s.scene.focus+'.'+s.phase.id:s.reviews[0][1]

// Only v3 opts in to bounded local camera and layer data. Never store questions.
export function withCourseView(place,camera,solo){
 const v={...place,v:3,camera,solo}
 reopenCourse(v)
 return structuredClone(v)
}
export function coursePlace(lesson,position,refs,companion){
 const ticks=Math.round(position*1000),step=Math.floor(ticks/1000)
 if(!Number.isFinite(position)||position<0||position>lesson.steps.length-1||
    lesson.kind!=='motion'&&!Number.isInteger(position)||typeof refs!=='boolean')invalid()
 const base={v:1,id:lesson.id,side:lesson.side||null,reverse:!!lesson.reverse,step,tick:ticks%1000,refs,anchor:anchor(lesson.steps[step])}
 if(companion===undefined)return base
 if((lesson.kind!=='motion'&&lesson.id!==wrist)||!Number.isInteger(position)||!Number.isSafeInteger(companion)||
    !lesson.steps[companion]||step===companion||
    (courseLook(lesson,step).to!==companion&&courseLook(lesson,companion).to!==step))invalid()
 return {...base,v:2,companion,peer:anchor(lesson.steps[companion])}
}
export function withFork(place,forkTick,trace){
 const next={...place,v:4,baseV:place.v,forkTick,trace}
 reopenCourse(next)
 return next
}
export function withLayers(place,layers){
 const result={...place,v:5,prior:place.v,layers:layersOf(layers)}
 reopenCourse(result)
 return result
}
export function reopenCourse(p,lang=timeLang()){
 if(p?.v===5){
   const {layers,prior,...rest}=p
   if(![3,4].includes(prior)||!layers||!rest.camera)invalid()
   const clean=layersOf(layers)
   if(Object.keys(layers).some(k=>!Object.hasOwn(clean,k))||layers.xray&&Object.keys(layers.xray).some(k=>!Object.hasOwn(clean.xray,k)))invalid()
   return {...reopenCourse({...rest,v:prior},lang),layers:clean}
 }
 if(p?.v===4){
   const {baseV,forkTick,trace,...rest}=p
   if(![1,2,3].includes(baseV)||!Number.isInteger(forkTick)||forkTick<0||forkTick>1000||typeof trace!=='boolean')invalid()
   const base=reopenCourse({...rest,v:baseV},lang)
   if(p.id!==wrist||base.lesson.steps[p.step]?.scene.steps?.[0]?.kind!=='fork')invalid()
   return {...base,forkTick,trace}
 }
 const custom=p?.v===3
 const pair=p?.v===2||custom&&Object.hasOwn(p,'companion')
 const keys=pair?[...fields,'companion','peer']:fields
 if(custom){
   const {camera,solo,...base}=p
   if(!validView(camera,p.id===wrist?13:studyZoom)||Object.keys(camera).length!==3||
      !['eye','target'].every(k=>Array.from(camera[k]).every(Number.isFinite))||
      (p.id===wrist?solo!==null:typeof solo!=='boolean'))invalid()
   return {...reopenCourse({...base,v:pair?2:1},lang),camera:structuredClone(camera),solo}
 }
 if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).length!==keys.length||!keys.every(k=>Object.hasOwn(p,k))||
    ![1,2].includes(p.v)||typeof p.refs!=='boolean'||typeof p.reverse!=='boolean'||!Number.isSafeInteger(p.step)||p.step<0||
    !Number.isInteger(p.tick)||p.tick<0||p.tick>999)invalid()
 let lesson
 if(p.id===wrist){
   if(!['L','R'].includes(p.side)||p.tick!==0)invalid()
   lesson=bridgeLesson(p.side,lang,p.reverse)
 }else{
   if(!motionKeys.includes(p.id)||p.reverse||p.side!==null)invalid()
   lesson=motionLesson(p.id,lang)
 }
 const at=p.step+p.tick/1000
 if(!lesson||at>lesson.steps.length-1||anchor(lesson.steps[p.step])!==p.anchor)invalid()
 const restored={lesson,position:at,refs:p.refs}
 if(p.v===2){
   if(!Number.isInteger(p.companion)||coursePlace(lesson,at,p.refs,p.companion).peer!==p.peer)invalid()
   restored.companion=p.companion
 }
 return restored
}
export function checkedCourses(value){
 if(!Array.isArray(value)||value.length>motionKeys.length+4)invalid()
 const used=new Set()
 return Array.from(value,p=>{
   const {lesson,position,refs,companion,camera,solo}=reopenCourse(p)
   const key=slot(p)
   if(used.has(key))invalid()
   used.add(key)
   const place=coursePlace(lesson,position,refs,companion)
   const view=camera?withCourseView(place,camera,solo):place
   const full=p.forkTick!=null?withFork(view,p.forkTick,p.trace):view
   return p.v===5?withLayers(full,p.layers):full
 })
}
export function readCourses(store){
 const raw=store.getItem(courseKey)
 return raw===null?[]:checkedCourses(JSON.parse(raw))
}
export function keepCourse(store,value,locks){
 const [item]=checkedCourses([value])
 return withLibraryLock(()=>{
   const next=[item,...readCourses(store).filter(p=>slot(item)!==slot(p))]
   store.setItem(courseKey,JSON.stringify(next))
   rememberShelf(store,'coursePlaces')
   return next
 },locks)
}
export function courseLabel(p,lang=timeLang()){
 const {lesson}=reopenCourse(p,lang)
 const w=(cn,en)=>word(cn,en,lang)
 const label=p.side?(p.side==='R'?w('右侧','Right'):w('左侧','Left'))+' · '+
   (p.reverse?w('反读','Reverse'):w('正读','Forward')):lesson.steps[p.step].part
 const parts=[label,(p.step+1)+' / '+lesson.steps.length,lesson.steps[p.step].label]
 if(p.layers)parts.push(w('含图层','Layers'))
 if(p.forkTick!=null)parts.push(w('腕后分支','Branches')+' '+p.forkTick/10+'%')
 if(p.camera)parts.push(w('含私人机位','Private camera'))
 if(p.tick)parts.push('→ '+lesson.steps[p.step+1].label+' '+(p.tick/10)+'%')
 else if(p.companion!=null)parts.push(w('对照第 '+(p.companion+1)+' 幅','Compare step '+(p.companion+1)))
 else if(lesson.kind==='motion')parts.push(w('默认对照','Default comparison'))
 return parts.join(' · ')
}
export function refreshCourseHome(){
 const entry=document.getElementById('resumeCourse')
 if(!entry)return
 let p
 try{p=readCourses(localStorage)[0]}catch{/* The shelf reports incompatibility. */}
 entry.hidden=!p
 if(!p)return
 entry.textContent=word('续课','Resume')
 entry.title=word('接着试读 · ','Resume lesson · ')+courseLabel(p)
 entry.setAttribute('aria-label',entry.title)
}
export function setupCourseHome(open,toast){
 const entry=document.createElement('button')
 entry.id='resumeCourse';entry.hidden=true;entry.setAttribute('aria-haspopup','dialog')
 document.getElementById('openVerses').after(entry)
 entry.onclick=()=>{
   try{
     const item=readCourses(localStorage)[0]
     if(item)return open(item,false)
     refreshCourseHome()
   }catch{toast(word('试读书签无法读取，请在收藏中核对。','Check this bookmark in Saved.'))}
 }
 refreshCourseHome()
 window.addEventListener('storage',e=>{if(!e.key||e.key===courseKey)refreshCourseHome()})
 document.addEventListener('guanluo:language',refreshCourseHome)
}
