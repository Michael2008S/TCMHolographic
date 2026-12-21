import {courseCandidates} from './course-candidates.mjs'
import {components} from '../src/detailProgress.js'
import {studies} from '../src/detailAtlas.js'
import {creatorChoice} from '../src/creatorClip.js'
import {sceneHash,phases,studyView} from '../src/studyViews.js'

// Keep the order used by guanluo-study/2. No new motion script is inferred
// from a still, an opposite view or a structural shot.
export const candidates={motion:[],model:[]}
export const selections={...candidates,course:courseCandidates}
for(const {scene,label} of components.values()){
 const title=studies[scene.id].title+' · '+label
 const add=(kind,s,name,f)=>{
   const hash=sceneHash(s)
   if(f&&!creatorChoice(hash)?.structureOnly)return
   const {comparisons,sources,reviews}=studyView(hash)
   candidates[kind].push({name,hash,comparisons,sources,reviews})
 }
 add('model',scene,title)
 for(const solo of [false,true])for(const f of phases({...scene,solo})){
   add('motion',{...scene,solo,frame:f.id},title+' · '+f.label+(solo?' · 单看':''),f)
 }
}
