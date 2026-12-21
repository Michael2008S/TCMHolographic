import {revisit} from '../src/revisit.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {cleanVisit,cleanVisits,addVisit,emptyVisits} from '../src/visits.js'
import {components,frameBook,detailMark} from '../src/detailProgress.js'
import {frameShots,frameShot} from '../src/frameShots.js'
import {framePose} from '../src/teachingFrames.js'
import {progressOf} from '../src/atlasProgress.js'
import {studies} from '../src/detailAtlas.js'
import {levels} from '../src/transparency.js'
const common={
 pose:{time:8,rate:1,breathing:true,beating:true},camera:{eye:[0,0,3],target:[0,0,0],zoom:2.5},
 layers:{labels:true,bones:true,stomach:false,particles:false,organs:true,skin:1,opacity:.24,xray:null,overlay:null}
}
function page(key,frame){
 const {id:study,side:closeSide,focus}=components.get(key).scene
 const pose=frame?framePose(common.pose,frameBook.get(frame).frame):common.pose
 return {...common,pose,kind:'anatomy',anatomy:{selected:studies[study].ids,closeSide,closeup:'',slice:null,mix:false,plate:{study,focus,solo:-1}}}
}
test('普通模型的足迹不会因继承呼吸端点而计为已选定格，旧记录不变',()=>{
 for(const phase of ['inhale','exhale']){
   const s=page('pulmonary.L.25',phase)
   assert.equal(detailMark(cleanVisit(s)).frame.id,phase)
   s.anatomy.plate.unframed=true
   const restored=cleanVisit(s)
   assert.equal(restored.anatomy.plate.unframed,true)
   assert(!detailMark(restored).frame)
   assert.equal(detailMark(restored).component.key,'pulmonary.L.25')
   s.anatomy.plate.unframed='private'
   assert.throws(()=>cleanVisit(s))
 }
})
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

test('昨日对照按设备本地日历选择，保留侧别与原动作，过期、未来、归档和停记时不使用自动足迹',()=>{
 const now=new Date(2027,0,1,0,1),at=+new Date(2026,11,31,23,59)
 const lung=page('pulmonary.L.25','inhale')
 const state=addVisit(emptyVisits(),lung,true,at)
 const pick=revisit(state,now,false)
 assert.match(pick.name,/左肺上叶 · 吸气末/)
 assert.equal(pick.scene.anatomy.plate.focus,25)
 assert.deepEqual(pick.alternatives.map(v=>[v.scene.focus,v.scene.frame]),[[26,'inhale'],[25,'exhale']])
 for(const other of [new Date(2027,0,2),new Date(at),new Date(2025,11,31)])assert.equal(revisit(state,other,true),undefined)
 assert.equal(revisit({...emptyVisits(),archive:{components:['wrist.R.54']}},now,true),undefined)
 const auto=addVisit(state,page('wrist.R.54'),false,at+1)
 assert.equal(revisit(auto,now,false).name,pick.name)
 assert.equal(revisit(auto,now,true).alternatives[0].scene.side,'L')
 assert.equal(revisit({...auto,saved:[]},now,false),undefined)
 const valve=addVisit(emptyVisits(),clip({kind:'frame',id:'cardiac.6.eject'}),true,at)
 assert.match(revisit(valve,now,false).alternatives.at(-1).text,/等容/)
 const diagram=addVisit(emptyVisits(),clip({kind:'frame',id:'qi.in'}),true,at)
 assert.deepEqual(revisit(diagram,now,false).alternatives[0].scene,{kind:'image',symbol:'qi',frame:'rise'})
})
test('每条目录建议均为合法画面，不拼接备份内容',()=>{
 const now=new Date(2028,2,1,9),at=+new Date(2028,1,29,21)
 for(const key of components.keys()){
   const s=page(key);s.private='不要显示'
   const item=revisit(addVisit(emptyVisits(),s,true,at),now,false)
   assert(item.alternatives.length,key)
   for(const {scene} of item.alternatives){
     assert(components.has([scene.id,scene.side,scene.focus].join('.')))
     assert(!JSON.stringify(scene).includes('不要显示'))
   }
 }
})
