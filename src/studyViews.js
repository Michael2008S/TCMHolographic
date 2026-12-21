import {components} from './detailProgress.js'
import {studies,studyPieces,studySide} from './detailAtlas.js'
import {frameGroup,frameGroups} from './teachingFrames.js'
import {shotEvidence} from './shotEvidence.js'
import {parseScene} from './shareLink.js'

// The offline worksheet only receives static public links. A comparison
// changes exactly one of phase, solo display or anatomical side.
export function sceneHash({id,side,focus,solo,frame}){
 const hash='#scene/1/study/'+[id,side,focus,Number(solo)].join('/')+(frame?'~hold.'+frame:'')
 const view=parseScene(hash)
 if(!view||view.id!==id||view.side!==side||view.focus!==focus||view.solo!==solo||view.frame!==frame)throw Error('无法重开部件 '+hash)
 return hash
}
export const phases=scene=>frameGroups[frameGroup(scene)]||[]
function comparisons(scene){
 const {id,side,focus,solo,frame}=scene
 const links=[]
 const add=(label,s)=>links.push({label,hash:sceneHash(s)})
 if(frame){
   for(const f of phases(scene))if(f.id!==frame)add('同一部件 · '+f.label,{...scene,frame:f.id})
 }else if(studies[id].bilateral){
   const other=components.get([id,side==='L'?'R':'L',focus].join('.'))
   if(other&&other.part.label===studyPieces(id,side)[focus].label)add('对侧 · '+other.label,{...other.scene,solo})
 }
 const alternate={...scene,solo:!solo}
 if(!frame||phases(alternate).some(f=>f.id===frame))add((solo?'恢复背景':'单看部件')+(frame?' · 同一阶段':''),alternate)
 return links
}
function references({id,side,focus,solo},part,f){
 const shot=solo?'solo':'detail'
 const entry=id+'.'+focus
 const refs=shotEvidence({kind:shot,id:entry,side}).filter(r=>r.url?.startsWith('https://'))
 if(f&&!refs.some(r=>r.url===f.source.url))refs.push(f.source)
 const sources=refs.map(({label,url})=>({label,url}))
 const reviews=[
   ['部件来源与配准','parts/study-'+id+(studies[id].bilateral?'-'+side:'')],
   ['现有结构讲稿','shot/'+shot+'/'+entry]
 ]
 if(f)reviews.push(f.group==='heart'?['心动阶段示意','motion/valves']:['呼吸联动范围','motion/study-breath'])
 if(['wrist','pulmonary'].includes(id))reviews.push(['配准例外','parts/registration'])
 if(id==='pulmonary'&&(part.lobe||part.parent))reviews.push(['肺叶与分支','parts/lobe-fit'])
 return {sources,reviews}
}

// Keep a captured view independent of a narrated frame. Reconstruct all
// labels and evidence from the catalogue, never from a saved title.
export function studyChoices(hash){
 const scene=parseScene(hash)
 if(scene?.kind!=='study'||scene.family||sceneHash(scene)!==hash)return
 return {scene,comparisons:comparisons(scene)}
}
export function studyView(hash){
 const options=studyChoices(hash)
 if(!options)return
 const {scene}=options
 const {id,side,focus,solo,frame}=scene
 const part=studyPieces(id,side)[focus]
 const phase=phases(scene).find(f=>f.id===frame)
 const label=studySide(id,side)+part.label+(phase?' · '+phase.label:'')+(solo?' · 单看':'')
 return {...options,hash,label,part,phase,...references(scene,part,phase)}
}
