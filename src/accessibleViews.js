import {components} from './detailProgress.js'
import {frameGroups,frameGroup} from './teachingFrames.js'
import {studies} from './detailAtlas.js'
import {studyText} from './studyLanguages.js'
import {simplifiedCommand,traditionalText} from './chineseScript.js'
import {lessonRequest} from './lessonLanguage.js'
import {blockedDemo} from './navigation.js'
import {normalize} from './knowledge.js'
import {phaseStep,frameShot} from './frameShots.js'

// Only complete catalogue expressions become holds. A pulmonary reference
// and a thoracic reference may have the same part but different surroundings.
let index
const clean=s=>simplifiedCommand(normalize(s))
function build(){
 const map=new Map()
 for(const {scene,label} of components.values())for(const solo of [false,true]){
   const base={...scene,solo},group=studies[scene.id].title
   for(const f of frameGroups[frameGroup(base)]||[]){
     const still={...base,frame:f.id}
     const step=phaseStep(scene.id+'.'+scene.focus,f.id,solo)
     const title=label+' · '+f.label+(solo?' · 单看':'')
     const english=studyText(label,'en')+' · '+studyText(f.label,'en')+(solo?' · Isolate':'')
     const row={still,step:frameShot(step)?step:null,group,title,english}
     const part=(solo?'单看':'')+label
     const names=[title,part+f.label,part+'的'+f.label,f.label+'的'+part]
     if(solo)names.push('单看'+f.label+'的'+label,label+'的'+f.label+'单看')
     const forms=new Set([clean(english),clean(studyText(group,'en')+english)])
     for(const name of names){
       forms.add(clean(name))
       forms.add(clean(group+name))
     }
     for(const key of forms){
       if(!map.has(key))map.set(key,[])
       map.get(key).push(row)
     }
   }
 }
 return map
}
export function stillMatches(raw){
 if(typeof raw!=='string'||raw.length>120||/[<>\x00-\x1f]/.test(raw)||blockedDemo(raw))return []
 const request=lessonRequest(raw)
 if(request?.linked)return []
 let key=clean(request?.text||raw)
 if(!/(?:[呼吸]气末|射血|充盈|等容|inhale|exhale|ejection|filling|isovolumic)/.test(key))return []
 key=key.replace(/^(?:我想看|看看|查看|显示|搜索|看一下)/,'')
   .replace(/只看|仅看|只显示|单独看/g,'单看').replace(/([呼吸]气末|射血|充盈|等容)期/,'$1')
 return (index??=build()).get(key)||[]
}
export function stillFor(raw){
 const rows=stillMatches(raw)
 if(rows.length===1)return rows[0].still
}
export function viewRequest(raw,lang='zh-CN'){
 const matches=stillMatches(raw)
 if(!matches.length)return
 const total=lessonRequest(raw)?.total
 const choices=matches.map(({group,title,english,still,step})=>{
   const name=group+' · '+title
   const label=lang==='en'?studyText(group,'en')+' · '+english:lang==='zh-Hant'?traditionalText(name):name
   const query=(total?'用'+total+'秒讲解':'')+name
   return {label,query,step,still,title}
 })
 if(choices.length>1){
   const message='同名部件来自不同的观察场景，请选择要保留的背景。'
   return {steps:[],clarification:{choices,text:lang==='en'?'Choose the surrounding structures for this view.':lang==='zh-Hant'?traditionalText(message):message}}
 }
 const [choice]=choices
 if(choice.step)return {narrated:(total?'用'+total+'秒讲解':'')+frameShot(choice.step).label,query:choice.query,still:choice.still}
 return {steps:[],still:choice.still,label:choice.label,query:choice.query}
}
