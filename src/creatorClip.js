import {parseScene} from './shareLink.js'
import {studies} from './detailAtlas.js'
import {channels} from './routes.js'
import {limbFor} from './limbs.js'
import {checkedPlan,shotKey} from './shotOptions.js'

// Rebuild a single editing step from the same public token a recipient can
// inspect. Never pass a saved visit, conversation or current draft to the
// parser. Only the discrete catalogue controls have a storyboard equivalent.
function target(s){
 if(!s||s.xray||s.family||s.linkOnly)return
 if(s.kind==='show'||s.kind==='shot')return s.steps[s.index]
 if(s.kind==='image'&&s.symbol==='qi'&&s.frame)return {kind:'frame',id:'qi.'+s.frame}
 if(s.kind==='study'){
   const id=s.id+'.'+s.focus
   if(s.frame)return {kind:'frame',id:id+'.'+s.frame}
   return {kind:s.solo?'solo':'detail',id,...(studies[s.id].bilateral?{side:s.side}:{})}
 }
 if(s.kind==='route')return s.point==null?{kind:'route',id:s.id,side:s.side}:{kind:'point',id:channels[s.id].points[s.point].id,side:s.side}
 if(s.kind==='parts'&&s.ids.length===1&&!s.closeup&&!limbFor(s.ids))return s.slice?{kind:'slice',id:s.ids[0],axis:s.slice.axis}:{kind:'part',id:s.ids[0]}
 if(['season','term','life'].includes(s.kind))return {kind:'topic',id:[s.kind,s.index,s.step].join('.')}
}
export function creatorClip(hash){
 const step=target(parseScene(hash))
 if(!step)return null
 try{
   const {view,axis}=step
   return checkedPlan([shotKey(step)],[{index:0,seconds:8,view,axis}])[0]
 }catch{return null}
}
