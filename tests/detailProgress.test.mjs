import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanVisits,addVisit,emptyVisits} from '../src/visits.js'
import {components,frameBook,detailMark} from '../src/detailProgress.js'
import {frameShots,frameShot} from '../src/frameShots.js'
import {framePose} from '../src/teachingFrames.js'
import {progressOf} from '../src/atlasProgress.js'
import {studies} from '../src/detailAtlas.js'
import {levels} from '../src/transparency.js'
export const common={
 pose:{time:8,rate:1,breathing:true,beating:true},camera:{eye:[0,0,3],target:[0,0,0],zoom:2.5},
 layers:{labels:true,bones:true,stomach:false,particles:false,organs:true,skin:1,opacity:.24,xray:null,overlay:null}
}
export function page(key,frame){
 const {id:study,side:closeSide,focus}=components.get(key).scene
 const pose=frame?framePose(common.pose,frameBook.get(frame).frame):common.pose
 return {...common,pose,kind:'anatomy',anatomy:{selected:studies[study].ids,closeSide,closeup:'',slice:null,mix:false,plate:{study,focus,solo:-1}}}
}
const clip=(step,index=0)=>({...common,kind:'projection',plan:{steps:[step,{kind:'route',id:'LU'}],index,t:.34,sound:false,extra:[]}})
test('精细进度单看、原位、分镜去重，所有侧别和旧脚本均可恢复',()=>{
 let state=emptyVisits()
 for(const {key,scene} of components.values()){
   const s=page(key)
   const grouped=addVisit(emptyVisits(),s,true,1)
   const step={kind:'solo',id:scene.id+'.'+scene.focus,...(key.includes('.R.')?{side:'R'}:{})}
   const double=addVisit(grouped,clip(step),false,2)
   assert.deepEqual([...progressOf(double).components],[key])
   state=addVisit(state,s)
 }
 assert.equal(progressOf(cleanVisits(state)).components.size,components.size)
 assert.equal(state.archive.components.length,components.size-24)
 assert(!JSON.stringify(state.archive).includes('camera'))
 for(const raw of [{components:['wrist.X.2']},{components:['wrist.L.10000']},{frames:['fill','test']},{frames:['constructor']},{components:['<script>']}]){
   assert.throws(()=>cleanVisits({...emptyVisits(),archive:raw}))
 }
})
test('定格进度只计已显示的一镜，自动合并保留动作，旧备份按实际状态补算',()=>{
 for(const step of frameShots){
   const {frame,study,focus}=frameShot(step)
   const s=addVisit(emptyVisits(),clip(step))
   assert.deepEqual([...progressOf(s).frames],[frame.id])
   assert.deepEqual([...progressOf(s).components],study?[[study,'L',focus].join('.')]:[])
   assert.equal(progressOf(addVisit(emptyVisits(),clip(step,1))).frames.size,0)
 }
 const a=page('pulmonary.L.25','inhale'),b=page('pulmonary.L.25','exhale')
 let state=addVisit(addVisit(emptyVisits(),a),b)
 assert.equal(state.recent.length,1)
 assert.deepEqual([...progressOf(cleanVisits(state)).frames],['inhale','exhale'])
 assert(!detailMark({...a,exhibit:{type:'hand'}}).frame)
 assert(!detailMark(page('wrist.R.54','inhale')).frame)
 for(const {frame} of frameBook.values()){
   if(frame.group!=='qi')continue
   const xray={...levels('综合透视'),symbol:'qi',phase:frame.phase}
   state=addVisit(state,{...common,kind:'home',central:false,layers:{...common.layers,xray}})
 }
 assert.equal(progressOf(cleanVisits(state)).frames.size,6)
})
