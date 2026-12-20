import {library} from './reference-library.js'
import {openDetail} from '../src/local-detail.js'
document.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{
 const raw=new T.BufferGeometry(),decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
 raw.setAttribute('position',new T.BufferAttribute(new Float32Array(decode(geometry.positions)),3))
 raw.setIndex(new T.BufferAttribute(new Uint16Array(decode(geometry.indices)),1))
 raw.computeVertexNormals()
 openDetail(b.dataset.detail,raw)
})
import {landmarks} from './landmarks.js'
import {versionPanel} from './model-view.js'
import {quality,scorecard} from './precision-score.js'
import {proposals} from './precision-proposals.js'
import {paintHeat,rankFindings} from './precision-heat.js'
import {mountLayers} from './layer-view.js'
import {inspect,surfaceIndex,smoothLocal} from './precision.js'
import {revisedLine,samplePosition,wristOrigins} from './center-line.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {flow,spriteTexture} from '../src/materials.js'

const $=id=>document.getElementById(id)
let proposed
const {files,versions,comparison,legacyBaseline,scores,plan,layers,precision,samples=[],base,scope,geometry,tracks:paths,anchors,tasks,modelId,relations,sources,cards}=JSON.parse($('payload').textContent)
const locked=tasks.some(t=>t.category==='修改复审')
if(locked){
 $('draft').hidden=true
 $('count').before('当前为锁定复审版，筛选「修改复审」逐项记录。')
}
const events=tasks.flatMap(t=>t.history||[])
const notes={}
for(const a of anchors){
 const n=tasks.find(t=>t.key===a.key).note
 if(n)notes[a.key]={text:n.text,updated:n.updated,anchor:a,proposed:n.surface?{surfaceNode:'Body',triangle:n.triangle,weights:n.weights,position:n.surface}:null}
}
const edits=new Map(samples.map(s=>[s.track+'/'+s.at,s]))
let current,anchor,view,sample
$('draft').hidden=scope!=='center'
$('draft').onclick=()=>save({modelId,version:1,base,notes,samples:[...edits.values()]},'draft')
const dialog=$('editor'),form=$('form')
function save(value,name){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))
 a.download=(scope==='center'?'center-':'lung-')+name+'.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('records').onclick=()=>save({version:1,modelId,events},'records')
$('notes').onclick=()=>save({modelId,notes},'notes')
function dirty(){
 if(precision){$('regions').hidden=true;$('autoPanel').hidden=true;proposed=null}
 if(precision){
   $('scan').textContent='有未检查的修改 · 重新检查'
   $('grade').textContent='草案已改变，以下为上次检查结果。'
 }
}
function count(){
 $('count').textContent='共 '+events.length+' 条意见 · '+Object.keys(notes).length+' 条位置笔记 · '+edits.size+' 个采样点'
}
count()
form.onsubmit=e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(form))
 if(!data.reviewer.trim()||!data.opinion.trim()||data.status==='通过'&&(!data.basis.trim()||current.blocked)){
   $('result').textContent='请填代号和意见，通过须填写依据，占位不能通过'
   return
 }
 events.push({...data,key:current.key,digest:current.digest})
 $('result').textContent='已暂存，请导出意见'
 count()
}
$('close').onclick=()=>dialog.close()
dialog.onclose=()=>view?.stop()
document.querySelectorAll('main details').forEach((row,i)=>{
 const button=document.createElement('button')
 button.textContent='进入复核'
 row.querySelector('summary').after(button)
 button.onclick=()=>{
   current=tasks[i];sample=null
   anchor=anchors.find(a=>a.key===(current.point||current.key))
   $('heading').textContent=current.key+' · '+current.title
   $('criteria').textContent=current.check||'逐侧核对名称、位置、解剖标志及相邻连线。'
   $('result').textContent=''
   const id=current.key.split('/')[1]
   const card=cards[current.expected]||(['课程卡片','动态演示'].includes(current.category)?cards[id]:null)
   const ids=anchor?[current.edge||tasks.find(t=>t.key===anchor.key).edge]:current.category==='知识关系'?[id]:card?.edges||[]
   $('refs').replaceChildren()
   for(const edge of ids){
     const r=relations.find(x=>x.id===edge),source=r?.source||'STD'
     if(r){
       const relation=document.createElement('p')
       relation.textContent=r.from+' → '+r.relation+' → '+r.to+' · '+r.context
       $('refs').append(relation)
     }
     const link=document.createElement('a')
     link.href=sources[source].url
     link.textContent=edge+' · '+sources[source].locator
     link.target='_blank';link.rel='noopener noreferrer'
     $('refs').append(link,document.createElement('br'))
   }
   const fields=form.elements
   fields.basis.value=fields.opinion.value=''
   fields.status.value='复核中'
   const date=new Date()
   fields.date.value=new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,10)
   dialog.showModal()
   try{
     view??=viewer()
     view.show(card?.action||current.action||id||'route')
   }catch(error){
     $('stage').textContent='三维预览不可用，请检查 WebGL。仍可记录意见。'
     console.error(error)
   }
 }
})
const rows=[...document.querySelectorAll('main details')]
let ranked=[],filtered=[],heatOpen=false
function heatList(report){
 ranked=rankFindings(report,anchors,notes)
 const filter=$('heatKind')
 filter.onchange=()=>{
   filtered=ranked.filter(f=>!filter.value||f.kind===filter.value)
   $('heatRank').replaceChildren(...filtered.map((f,i)=>new Option((i+1)+' · '+f.kind+' · '+(f.key||f.track+' #'+f.at)+' · '+f.score.toFixed(2)+' 分',i)))
   $('heatOpen').disabled=$('heatBody').disabled=!filtered.length
 }
 filter.onchange()
 function locate(whole){
   heatOpen=true
   $('heatToggle').checked=true
   const f=filtered[$('heatRank').value]
   if(f.kind==='镜像')$('mirror').checked=true
   openFinding(f)
   if(whole)$('reset').click()
   heatOpen=false
 }
 $('heatBody').onclick=()=>locate(true)
 $('heatOpen').onclick=()=>locate(false)
}
function openFinding(f){
 const row=rows[tasks.findIndex(t=>t.key===(f.key||'route-'+f.route))]
 row.querySelector('button').click()
 if(!f.key){
   $('track').value=f.track
   $('track').onchange()
   $('sample').value=String(f.at)
   $('sample').onchange()
 }
 if(f.kind!=='候选修正')$('criteria').prepend(f.kind+' · '+(f.track?f.track+' #'+f.at:f.key)+' · '+Number(f.value.toFixed(3))+(f.kind==='急弯'?'°':' 模型毫米')+'。')
}
function fillFindings(report){
 heatList(report)
 const {limits,issues,probes}=report
 $('scan').textContent='重新检查'
 $('scanStats').textContent=probes+' 个检测位置 · '+['悬空','穿模','急弯'].map(k=>k+' '+issues.filter(f=>f.kind===k).length).join(' · ')
 $('scanHelp').textContent='按原网格最近面的法线估计，中心线向外超过 '+limits.outside+' 或向内超过 '+limits.inside+' 模型毫米，折角大于 '+limits.turn+'° 时预警。按最近采样点和类型保留最大值，凹面和邻近结构处需目视确认。修改后请重新检查。'
 const pairs=report.mirror
 $('mirrorStats').textContent=pairs.length+' 对 · 以 X=0 为镜面，超过 '+limits.mirror+' 模型毫米 '+pairs.filter(p=>p.flag).length+' 对。差异只用于筛查，不能据此判定标注错误。'
 $('pairs').replaceChildren(...pairs.map((p,i)=>new Option(p.id+' '+p.name+' · '+p.mm.toFixed(3)+' mm',i)))
 $('pairs').onchange=()=>{
   const pair=pairs[$('pairs').value]
   $('components').textContent='左侧减右侧镜像 ΔXYZ（模型毫米） '+pair.delta.map(n=>n.toFixed(3)).join(' / ')+' · 原始距离 '+pair.before.toFixed(3)
   for(const side of ['left','right'])$(side+'Point').onclick=()=>{
     $('mirror').checked=true
     rows[tasks.findIndex(t=>t.key===pair[side])].querySelector('button').click()
   }
 }
 $('pairs').onchange()
 const list=$('findings')
 list.replaceChildren(...issues.map((f,i)=>new Option(f.kind+' · '+f.track+' #'+f.at+' '+(f.key||'')+' · '+f.value+(f.kind==='急弯'?'°':' mm'),i)))
 $('locate').disabled=!issues.length
 $('locate').onclick=()=>openFinding(issues[list.value])
}
let nearest
function getIndex(){
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
 return nearest??=surfaceIndex(new Float32Array(decode(geometry.positions)),new Uint16Array(decode(geometry.indices)))
}
function renderScore({original,current,candidate,actual,projected}){
 const describe=c=>'消除 '+c.cleared.length+'、新增 '+c.added.length+'、减轻 '+c.better.length+'、加重 '+c.worse.length
 $('grade').textContent='原始 '+original.overall.score+' → 当前 '+current.overall.score+' → 候选 '+candidate.overall.score
 $('changes').textContent='当前较原始 '+describe(actual)+'。候选较当前 '+describe(projected)+'。'
 const warnings=[...actual.added,...actual.worse,...projected.added,...projected.worse]
 $('regressions').textContent=warnings.length?'需关注 '+warnings.join('、'):'未发现新增或加重预警'
 $('routeScores').replaceChildren(...[original.overall,...original.routes].map((a,i)=>{
   const b=i?current.routes[i-1]:current.overall,c=i?candidate.routes[i-1]:candidate.overall
   const row=document.createElement('tr')
   for(const value of [a.route||'全身',a.score,b.score,c.score,[a.flags,b.flags,c.flags].join(' → ')])row.insertCell().textContent=value
   return row
 }))
}
function listPlan(next){
 proposed=next
 $('regions').replaceChildren(...next.regions.map(r=>{
   const row=document.createElement('div'),button=document.createElement('button')
   const range=m=>m.min.toFixed(2)+' 至 '+m.max.toFixed(2)
   button.textContent=r.name+' · '+r.track+' · '+r.first+'–'+r.last
   button.onclick=()=>{
     const path=paths.find(p=>p.id===r.track)
     const at=r.adjusted??r.before.at
     const key=path.marks.find(m=>m.at===at)?.key
     openFinding({track:r.track,route:r.route,kind:'候选修正',at,key,value:0})
     const g=next.groups.find(g=>g.track===r.track)
     if(!locked&&!key&&g&&!r.blocked)view?.previewAuto(g)
     $('criteria').prepend(r.status+'。')
   }
   row.append(button,document.createTextNode('当前 '+range(r.before)+' → 候选 '+range(r.after)+' · '+r.status))
   return row
 }))
 $('regions').hidden=false
 $('autoPanel').hidden=locked
 const {groups,after,manual}=next
 $('autoSummary').textContent=groups.length+' 条轨迹 · 固定穴位调整 '+next.bends.length+' 个相邻点 · '+groups.flatMap(g=>g.samples).length+' 个候选点 · 预计剩余 '+after.issues.length+' 处预警。导出包含当前草案，未经复审不会更新模型。'
 $('autoList').replaceChildren(...groups.map((g,i)=>new Option(g.track+' · 减少 '+g.fixed+' 处',i)))
 $('skipped').replaceChildren(...manual.map(f=>{
   const li=document.createElement('li')
   li.textContent=[f.kind,f.key||f.track+' #'+f.at,f.reason].join(' · ')
   return li
 }))
 $('seeAuto').disabled=$('saveAuto').disabled=!groups.length
 $('seeAuto').onclick=()=>{
   const g=groups[$('autoList').value]
   openFinding({route:g.route,track:g.track,kind:'候选修正',at:g.samples[0].at,value:0})
   view?.previewAuto(g)
 }
 $('saveAuto').onclick=()=>save({version:1,base,modelId,notes,samples:[...edits.values(),...groups.flatMap(g=>g.samples)]},'suggested')
}
if(precision){
 versionPanel(versions,comparison,legacyBaseline)
 renderScore(scores)
 listPlan(plan)
 fillFindings(precision)
 $('scan').onclick=()=>{
   const report=inspect(paths,anchors,notes,edits,getIndex())
   listPlan(proposals(paths,anchors,notes,edits,getIndex(),report))
   renderScore(scorecard(paths,scores.original,quality(paths,report),proposed))
   fillFindings(report)
 }
}
function viewer(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.001,12)
 const renderer=new T.WebGLRenderer({antialias:true})
 renderer.setClearColor(0x123436)
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
 const canvas=renderer.domElement
 $('stage').append(canvas)
 const controls=new OrbitControls(camera,canvas)
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(decode(geometry.positions)),3))
 geo.setIndex(new T.BufferAttribute(new Uint16Array(decode(geometry.indices)),1))
 geo.computeVertexNormals()
 const body=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xd6c7ad,roughness:.88}))
 const sun=new T.DirectionalLight(0xfff4da,2)
 sun.position.set(2,3,4)
 let setLandmark,resetLibrary
 if(layers){
   const load=mountLayers(layers,scene,body,render)
   setLandmark=landmarks(scene,load,render)
   const stamp=[base,files['atlas.bin'],files['anatomy.bin'],files['atlas.json'],files['anatomy.json']].join('/')
   resetLibrary=library({stamp,anchors,scene,body,load,canvas,camera,pose,render,save,cancelPick:()=>pick(false)})
   $('heatToggle').onchange=()=>{
     paintHeat(body,$('heatToggle').checked?filtered:null)
     render()
   }
 }
 scene.add(body,sun,new T.HemisphereLight(0xfaffff,0x91a4b9,1.7))
 function dot(color,r){
   const m=new T.Mesh(new T.SphereGeometry(r,18,12),new T.MeshBasicMaterial({color,depthTest:false,transparent:true}))
   m.renderOrder=12
   scene.add(m)
   return m
 }
 const old=dot(0xff873d,.004),next=dot(0x00ffd2,.003)
 const reflected=dot(0xce85ff,.0024)
 reflected.renderOrder=14
 $('mirror').onchange=update
 function showMirror(){
   const enabled=precision&&anchor&&anchor.side!=='M'
   $('mirrorControls').hidden=!enabled
   reflected.visible=!!enabled&&$('mirror').checked
   if(!enabled)return
   const opposite=anchors.find(a=>a.id===anchor.id&&a.key!==anchor.key)
   const pos=a=>($('compare').value!=='old'&&notes[a.key]?.proposed?.position)||a.surface
   reflected.position.fromArray(pos(opposite))
   reflected.position.x*=-1
   const mm=reflected.position.distanceTo(new T.Vector3(...pos(anchor)))*1000
   $('mirrorValue').textContent=' · '+opposite.key+' 镜像差 '+mm.toFixed(3)+' 模型毫米'
 }
 const tracks=[]
 function display(route){
   for(const t of tracks){
     scene.remove(t.line,t.original,t.cursor)
     for(const m of [t.line,t.original,t.cursor]){m.geometry.dispose();m.material.dispose()}
   }
   tracks.length=0
   for(const path of paths.filter(t=>t.route===route)){
     const curve=new T.CatmullRomCurve3(path.line.map(p=>new T.Vector3(...p)))
     const line=new T.Mesh(new T.TubeGeometry(curve,Math.max(100,path.line.length*2),.0016,6,false),new T.MeshBasicMaterial({color:0xf6df7f}))
     const original=line.clone()
     original.geometry=line.geometry.clone()
     line.material=new T.MeshBasicMaterial({color:0x00ffd2})
     scene.add(line,original)
     tracks.push({path,curve,line,original,cursor:dot(0xfff9ce,.005)})
   }
 }
 const tex=spriteTexture(),flows={}
 for(const key of ['spread','sink','reverse']){
   flows[key]=flow(key,tex,body)
   scene.add(flows[key])
 }
 let mode,playing=false,picking=false,drag=null,frame,time=0
 function render(){renderer.render(scene,camera)}
 function pose(center,d,dir=new T.Vector3(0,0,1)){
   controls.target.copy(center)
   camera.position.copy(center).addScaledVector(dir,d)
   controls.update()
   render()
 }
 controls.addEventListener('change',render)
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   renderer.setSize(w,h,false)
   camera.aspect=w/h
   camera.updateProjectionMatrix()
   render()
 }
 new ResizeObserver(resize).observe(canvas)
 $('reset').onclick=()=>pose(new T.Vector3(0,.25,0),Math.max(2.7,2.1/camera.aspect))
 let preview=null,lastBatch=[]
 $('smoothPanel').hidden=locked
 function clearPreview(){
   preview=null
   $('applySmooth').disabled=$('cancelSmooth').disabled=true
   $('smoothSummary').textContent=''
 }
 $('previewSmooth').onclick=()=>{
   if(locked||!sample)return
   stop();pick(false);clearPreview()
   const path=paths.find(p=>p.id===sample.track)
   const line=revisedLine(path,anchors,notes,edits)
   const {candidates,before,after}=smoothLocal(path,line,sample.at,+$('radius').value,+$('strength').value,edits,getIndex())
   if(!candidates.length){
     $('smoothSummary').textContent='未找到满足约束的修正，保留原样。'
   }else{
     preview=new Map(edits)
     for(const c of candidates)preview.set(c.track+'/'+c.at,c)
     $('compare').value='both'
     $('applySmooth').disabled=$('cancelSmooth').disabled=false
     $('smoothSummary').textContent='仅预览 '+candidates.length+' 点 · 局部最大折角 '+before.toFixed(1)+'° → '+after.toFixed(1)+'°'
   }
   update()
 }
 $('applySmooth').onclick=()=>{
   if(!preview||locked)return
   dirty()
   lastBatch=[...preview].filter(([key])=>!edits.has(key))
   for(const [key,item] of lastBatch)edits.set(key,item)
   $('revertSmooth').disabled=false
   clearPreview();update()
   $('smoothSummary').textContent='已加入草案，导出前请重新检查。'
 }
 $('revertSmooth').onclick=()=>{
   dirty()
   for(const [key,item] of lastBatch)if(edits.get(key)===item)edits.delete(key)
   lastBatch=[];$('revertSmooth').disabled=true
   clearPreview();update()
 }
 $('cancelSmooth').onclick=$('radius').onchange=$('strength').onchange=()=>{clearPreview();update()}
 let wristStamp
 function showWrist(){
   const status=$('branchStatus')
   status.hidden=mode!=='branch'
   if(status.hidden)return
   const original=$('compare').value==='old'
   try{
     const pos=wristOrigins(paths,anchors,notes,preview||edits,original)
     const stamp=JSON.stringify(pos)
     if(stamp!==wristStamp){
       const origins={L:new T.Vector3(...pos.L),R:new T.Vector3(...pos.R)}
       const branch=flow('branch',tex,body,origins)
       if(flows.branch){
         scene.remove(flows.branch)
         flows.branch.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()})
       }
       flows.branch=branch
       scene.add(branch)
       wristStamp=stamp
     }
     flows.branch.visible=true
     flows.branch.userData.tick(time)
     $('play').disabled=false
     status.textContent='腕后支线沿用'+(original?'原始':'当前')+'左右列缺锚点。末端为示意方向。'
   }catch{
     stop()
     if(flows.branch)flows.branch.visible=false
     $('play').disabled=true
     status.textContent='无法从当前列缺位置生成腕后支线，请检查两侧锚点或切换到原始轨迹。'
   }
 }
 function redraw(){
   showWrist()
   for(const t of tracks){
     const revised=revisedLine(t.path,anchors,notes,preview||edits)
     const changed=revised.some((p,i)=>p!==t.path.line[i])
     const version=$('compare').value
     const visible=['route','branch','tropism'].includes(mode)
     t.original.visible=visible&&version!=='new'
     t.line.visible=visible&&(version==='new'||version==='both'&&changed)
     const points=(version==='old'?t.path.line:revised).map(p=>new T.Vector3(...p))
     t.curve=new T.CatmullRomCurve3(points)
     t.line.geometry.dispose()
     t.line.geometry=new T.TubeGeometry(t.curve,Math.max(100,points.length*2),.0016,6,false)
   }
 }
 $('track').onchange=()=>{
   const path=tracks.find(t=>t.path.id===$('track').value).path
   $('sample').replaceChildren(...path.line.flatMap((p,i)=>path.marks.some(m=>m.at===i)?[]:[new Option('采样点 '+i,i)]))
   $('sample').onchange()
 }
 $('sample').onchange=()=>{
   clearPreview();stop();pick(false)
   const path=tracks.find(t=>t.path.id===$('track').value).path
   const at=Number($('sample').value)
   sample={track:path.id,at,key:path.id+'/'+at,side:['CV','GV'].includes(path.route)?'M':null}
   old.visible=true
   old.position.fromArray(path.line[at])
   $('pick').disabled=locked
   focusSample()
   update()
 }
 function focusSample(){
   const v=new T.Vector3(),pos=geo.attributes.position
   let min=Infinity,closest=0
   for(let i=0;i<pos.count;i++){
     const d=v.fromBufferAttribute(pos,i).distanceToSquared(old.position)
     if(d<min){min=d;closest=i}
   }
   pose(old.position,.24,v.fromBufferAttribute(geo.attributes.normal,closest).normalize())
 }
 $('compare').onchange=update
 function update(){
   showMirror()
   redraw()
   const p=sample?(preview||edits).get(sample.key):anchor&&notes[anchor.key]?.proposed
   next.visible=!!p&&$('compare').value!=='old'
   old.visible=!!(sample||anchor)&&$('compare').value!=='new'
   if(p)next.position.fromArray(samplePosition(p))
   resetLibrary?.current(anchor?{...anchor,surface:p&&$('compare').value!=='old'?p.position:anchor.surface}:null)
   setLandmark?.(anchor,anchor?new T.Vector3(...(p&&$('compare').value!=='old'?p.position:anchor.surface)):null)
   $('undo').disabled=!p||locked
   $('delta').textContent=p?'面 '+p.triangle+' · 偏差 '+(old.position.distanceTo(next.position)*1000).toFixed(3)+' 模型毫米':sample?'路径采样点 '+sample.at:anchor?'原面 '+anchor.triangle+' · '+anchor.surface.map(v=>v.toFixed(5)).join(', '):'审阅用示意，课程实际表现须在应用中复测。'
   count()
   render()
 }
 function pick(on){
   if(on){resetLibrary?.reset();clearPreview();$('compare').value='both';update()}
   picking=on
   controls.enabled=!on
   $('pick').textContent=on?'退出标记':'标记候选'
 }
 $('pick').onclick=()=>pick(!picking)
 $('undo').onclick=()=>{
   dirty()
   clearPreview()
   if(sample){edits.delete(sample.key)}
   else if(notes[anchor.key].text)notes[anchor.key].proposed=null
   else delete notes[anchor.key]
   update()
 }
 const ray=new T.Raycaster()
 function move(e){
   if(!picking||drag!==e.pointerId)return
   const b=canvas.getBoundingClientRect()
   ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
   const hit=ray.intersectObject(body,false)[0]
   const side=sample?sample.side:anchor.side
   if(!hit||(side==='M'?Math.abs(hit.point.x)>.012:side&&hit.point.x*(side==='L'?1:-1)<=0)){
     $('delta').textContent='请在所选标记同侧的体表上选点。原候选保持不变。'
     return
   }
   const {a,b:j,c}=hit.face
   const tri=new T.Triangle(...[a,j,c].map(i=>new T.Vector3().fromBufferAttribute(geo.attributes.position,i)))
   if(side==='M'){
     const verts=[tri.a,tri.b,tri.c].filter(v=>Math.abs(v.x)<.000004)
     if(!verts.length){$('delta').textContent='请靠近中线网格边。';return}
     new T.Line3(verts[0],verts.at(-1)).closestPointToPoint(hit.point,true,hit.point)
     if(verts.length===1)hit.point.copy(verts[0])
   }
   dirty()
   const weights=tri.getBarycoord(hit.point,new T.Vector3()).toArray()
   if(sample){
     edits.set(sample.key,{track:sample.track,at:sample.at,triangle:hit.faceIndex,weights,position:hit.point.toArray()})
   }else notes[anchor.key]={anchor,text:notes[anchor.key]?.text||'',updated:new Date().toISOString(),proposed:{
     triangle:hit.faceIndex,weights,surfaceNode:'Body',position:hit.point.toArray(),review:'proposed'}}
   update()
 }
 canvas.addEventListener('pointerdown',e=>{
   if(picking){drag=e.pointerId;canvas.setPointerCapture(drag);move(e)}
 })
 canvas.addEventListener('pointermove',move)
 canvas.addEventListener('lostpointercapture',()=>{drag=null})
 function tick(){
   if(!playing)return
   time=(time+.003)%1
   if(flows[mode])flows[mode].userData.tick(time)
   else for(const t of tracks)t.curve.getPointAt(time,t.cursor.position)
   render()
   frame=requestAnimationFrame(tick)
 }
 function stop(){
   playing=false
   cancelAnimationFrame(frame)
   $('play').textContent='播放示意'
 }
 $('play').onclick=()=>{
   if(playing)return stop()
   playing=true
   $('play').textContent='暂停'
   tick()
 }
 return {stop,previewAuto(group){
   if(locked||!proposed)return
   preview=new Map(edits)
   for(const s of group.samples)preview.set(s.track+'/'+s.at,s)
   $('applySmooth').disabled=$('cancelSmooth').disabled=false
   $('smoothSummary').textContent='自动候选预览 · '+group.samples.length+' 点，预计减少 '+group.fixed+' 处预警。'
   update()
 },show(key){
   resetLibrary?.reset();clearPreview();stop();pick(false);resize();$('compare').value='both'
   if(layers){
     $('heatToggle').checked=heatOpen
     if(heatOpen)$('skinOnly').click()
     $('heatToggle').onchange()
   }
   const route=anchor?.route||paths.find(t=>t.id===current.track)?.route||current.key.match(/^route-(.+)$/)?.[1]
   $('pathTools').hidden=!current.key.startsWith('route-')
   display(route||'LU')
   mode=route?'route':key.startsWith('branch')?'branch':key.startsWith('main')||anchor?'route':key
   $('play').disabled=!flows[mode]&&mode!=='route'
   $('pick').disabled=locked||!anchor||current.blocked
   old.visible=!!anchor
   time=0
   for(const [k,v] of Object.entries(flows)){
     v.visible=k===mode
     if(v.visible)v.userData.tick(0)
   }
   for(const t of tracks){
     t.line.visible=['route','tropism','branch'].includes(mode)
     t.cursor.visible=mode==='route'
     t.curve.getPointAt(0,t.cursor.position)
   }
   if(!$('pathTools').hidden){
     $('track').replaceChildren(...tracks.map(t=>new Option(t.path.id,t.path.id)))
     $('track').onchange()
   }
   if(current.track){
     const path=paths.find(t=>t.id===current.track)
     sample={track:path.id,at:current.at,key:path.id+'/'+current.at}
     old.position.fromArray(path.line[current.at])
     focusSample()
   }else if(anchor){old.position.fromArray(anchor.surface);const i=anchor.triangle*3
     const vs=[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(geo.attributes.position,geo.index.getX(i+j)))
     pose(old.position,.19,new T.Triangle(...vs).getNormal(new T.Vector3()))}
   else if(!sample)$('reset').click()
   update()
 }}
}
