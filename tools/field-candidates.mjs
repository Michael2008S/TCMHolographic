import {components} from '../src/detailProgress.js'
import {studies} from '../src/detailAtlas.js'
import {frameGroup,frameGroups} from '../src/teachingFrames.js'
import {creatorChoice} from '../src/creatorClip.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {parseScene} from '../src/shareLink.js'

// The offline worksheet only receives static public links. A comparison
// changes exactly one of phase, solo display or anatomical side.
function sceneHash({id,side,focus,solo,frame}){
 const hash='#scene/1/study/'+[id,side,focus,Number(solo)].join('/')+(frame?'~hold.'+frame:'')
 const view=parseScene(hash)
 if(!view||view.id!==id||view.side!==side||view.focus!==focus||view.solo!==solo||view.frame!==frame)throw Error('无法重开部件 '+hash)
 return hash
}
const phases=scene=>frameGroups[frameGroup(scene)]||[]
function comparisons(scene){
 const {id,side,focus,solo,frame}=scene
 const links=[]
 const add=(label,s)=>links.push({label,hash:sceneHash(s)})
 if(frame){
   for(const f of phases(scene))if(f.id!==frame)add('同一部件 · '+f.label,{...scene,frame:f.id})
 }else if(studies[id].bilateral){
   const other=components.get([id,side==='L'?'R':'L',focus].join('.'))
   if(other)add('对侧 · '+other.label,other.scene)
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

// Keep the order used by guanluo-study/2. No new motion script is inferred
// from a still, an opposite view or a structural shot.
export const candidates={motion:[],model:[]}
for(const {scene,label,part} of components.values()){
 const title=studies[scene.id].title+' · '+label
 const add=(kind,s,name,f)=>{
   const hash=sceneHash(s)
   if(f&&!creatorChoice(hash)?.structureOnly)return
   candidates[kind].push({name,hash,comparisons:comparisons(s),...references(s,part,f)})
 }
 add('model',scene,title)
 for(const solo of [false,true])for(const f of phases({...scene,solo})){
   add('motion',{...scene,solo,frame:f.id},title+' · '+f.label+(solo?' · 单看':''),f)
 }
}
