import {components} from '../src/detailProgress.js'
import {studies} from '../src/detailAtlas.js'
import {frameGroup,frameGroups} from '../src/teachingFrames.js'
import {creatorChoice} from '../src/creatorClip.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {parseScene} from '../src/shareLink.js'

// Generated from the same catalogue as the shipped atlas. The worksheet
// receives a static list of public entries, never the graph or model files.
export const candidates={motion:[],model:[]}
for(const {scene,label} of components.values()){
 const {id,side,focus}=scene
 const name=studies[id].title+' · '+label
 const hash='#scene/1/study/'+[id,side,focus,0].join('/')
 const evidence=shotEvidence({kind:'detail',id:id+'.'+focus,side})
 const sources=evidence.filter(r=>r.url?.startsWith('https://')).map(r=>({label:r.label,url:r.url}))
 if(!parseScene(hash))throw Error('无法重开部件 '+hash)
 candidates.model.push({name,hash,sources})
 for(const solo of [false,true])for(const f of frameGroups[frameGroup({...scene,solo})]||[]){
   const held=hash.slice(0,-1)+Number(solo)+'~hold.'+f.id
   if(!creatorChoice(held)?.structureOnly)continue
   const refs=sources.some(r=>r.url===f.source.url)?sources:[...sources,{label:f.source.label,url:f.source.url}]
   candidates.motion.push({name:name+' · '+f.label+(solo?' · 单看':''),hash:held,sources:refs})
 }
}
