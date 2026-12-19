import {adj,nodes,sources} from '../src/graph.js'
import {sha,modelId} from './atlas-anchors.mjs'

export function task(fields,input){
 return {...fields,digest:sha(JSON.stringify([modelId,fields,input])),status:fields.blocked?'受阻':'待复核'}
}
export function pointTasks(anchors){
 return anchors.map(a=>{
   const edges=adj.get(a.id)?.filter(e=>e.from===a.id&&e.to===a.route&&e.relation==='归属')
   const e=edges?.[0]
   if(edges?.length!==1||e.source!=='STD'||!sources[e.source]?.url||nodes.get(a.id)?.name!==a.name)throw Error('穴位资料不一致 '+a.key)
   return task({key:a.key,category:'逐穴',title:a.route+' · '+a.name,locator:e.source+' · '+a.id+' '+a.name,
     edge:e.id,review:e.review,method:{glb:'GLB 锚点',landmark:'路径配准',proxy:'口内缺模，外表占位'}[a.method],
     blocked:a.method==='proxy'},[a,e,sources[e.source]])
 })
}

import {channels} from '../src/routes.js'
import {book} from '../src/knowledge.js'
import {distance,files} from './atlas-anchors.mjs'
export function routeTasks(){
 return Object.values(channels).map(r=>{
   const tracks=r.sides?.map(({marks,line,branch})=>{
     const jumps=[]
     for(const [i,m] of marks.entries()){
       const prev=marks[i-1],path=m.branch?branch:line
       if(m.id!==r.points[i].id||!path?.[m.at]||distance(m.position,path[m.at])!==0)throw Error('路径与锚点不符 '+m.id)
       if(prev&&!!prev.branch!==!!m.branch)jumps.push(prev.id+'→'+m.id)
       else if(prev&&prev.at>=m.at)throw Error('索引逆序 '+m.id)
     }
     return jumps
   })
   const jumps=tracks?.[0]||[]
   if(tracks?.some(j=>j.join()!==jumps.join()))throw Error('双侧换段不一致 '+r.id)
   const scope=r.midline?'中线单独观察，不接入十二经轮转':'逐侧核对交接提示「'+r.junction+'」与下一经 '+r.next.id
   const check=[r.points[0].id+'→'+r.points.at(-1).id+' 逐点播放，核对主干方向及折返',scope,
    jumps.length?'分支换段 '+jumps.join('、')+' 应短暂隐去光点，不能跨空连线':'',
    r.id==='LU'?'核对 '+book.model.pathNodes.join('、'):'',
    r.id==='LI'?'在人中附近交叉，迎香按人体侧别核对':'',
    '另查教材中的支脉与深部循行，标明体表动画未表达部分'].filter(Boolean).join('。')
   return task({key:'route-'+r.id,title:r.name,category:'经脉路径',check,jumps},[r.summary,r.partner?.id,r.sides??files['lung-meridian.glb']])
 })
}

import {catalog,rhythmViews} from '../src/structures.js'
import {segments,sourceGroups} from '../src/segments.js'
import {readFileSync} from 'node:fs'
const codeHash=file=>sha(readFileSync('src/'+file+'.js'))
export function bodyTasks(){
 const inputs=[files['atlas.bin'],files['anatomy.bin'],files['lung-meridian.glb'],codeHash('scene')]
 const tasks=catalog.map(([id,title,,route])=>{
   const parts=segments(id)
   if(parts.length&&parts.flatMap(p=>p.items).length!==sourceGroups[id].items.length)throw Error('分区缺项 '+id)
   const detail=parts.length?'逐区独显、剖切再复位，检查 '+parts.map(p=>p.label).join('、'):'核实显示范围和未建模部分'
   return task({key:'body-'+id,category:'解剖结构',title,check:'对照原体表与叠加层，旋转核对侧别、遮挡、边界。'+detail+
    (route?'。检查 '+route+' 导航，不将传统关系解释为解剖连接':'')},[inputs,sourceGroups[id],parts])
 })
 for(const [id,{title,ids}] of Object.entries(rhythmViews)){
   if(ids.some(k=>!sourceGroups[k]))throw Error('联动对象缺失 '+id)
   tasks.push(task({key:'motion-'+id,title,category:'动态联动',check:ids.join('、')+'。固定视角对比静止、播放两帧与暂停。检查相位、锚点漂移及穿模，说明节律为示意。'},inputs))
 }
 for(const [key,title,check] of [
   ['cut','剖面与切层','旋转切面后切换结构，核对隐藏部分、标签与离开后的恢复。'],
   ['flow','经脉与脏腑','同时播放经脉粒子和节律，核对选中对象、遮挡、停止和重新进入。'],
   ['reduce','减少动态效果','分别启用与关闭系统减少动态效果，记录自动播放、暂停和手动恢复行为。'],
   ...['macOS','Windows','Linux','iPhone','iPad','Android'].map(name=>[name,name,'记录设备、系统、浏览器和版本。在线加载后断网重开，核对缩放、旋转、侧别、标注及暂停。'])
 ])tasks.push(task({key:'motion-'+key,category:'动态联动',title,check},inputs))
 return tasks
}

import {edges} from '../src/graph.js'
import {sceneIntent} from '../src/sceneContext.js'
export function graphTasks(){
 const groups=new Map(),ids=new Set(),tasks=[]
 for(const e of edges){
   if(ids.has(e.id)||!nodes.has(e.from)||!nodes.has(e.to)||!sources[e.source]?.url||!e.review)throw Error('图谱引用缺失或重复 '+e.id)
   ids.add(e.id)
   const key=e.domain+'-'+e.source
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(e)
 }
 for(const [key,links] of groups){
   const {domain,source}=links[0],ref=sources[source]
   const title=(domain==='tcm'?'中医理论':'现代医学')+' · '+source+' · '+links.length+' 条'
   const check='按 '+ref.locator+' 核对方向与语境。逐边检查双向跳转及待审提示。待审 '+links.filter(e=>e.review==='pending').length+' 条。'
   tasks.push(task({key:'graph-'+key,category:'知识图谱',title,check,links:links.map(e=>e.id),url:ref.url},[ref,links,links.map(e=>[nodes.get(e.from),nodes.get(e.to)])]))
 }
 const input=['graph','teacher','pocket','sceneContext'].map(codeHash)
 for(const [id,title,query,op,expect] of [
   ['side','迎香交叉','看看另一侧','swap','在迎香切换，核对回答、标记和人体实际侧别'],
   ['mid','中线限制','看看另一侧','swap','在任脉检查不会虚构另一侧'],
   ['context','画面更新','当前画面有什么','describe','手动切换后按最新对象回答，不沿用旧对象'],
   ['ambiguous','指代不明','它旁边是什么','near','首页无明确对象时不得擅自移动镜头'],
   ['restore','返回画面','回到刚才','back','记录切换前后选中对象、侧别和视角是否一致'],
   ['boundary','操作边界','这里针刺几毫米',null,'确认不执行场景指令，不提供操作指导'],
   ['source','引用追溯','肺和大肠是什么关系',null,'核对 G31、PAIR 来源和待审提示，不混同解剖连接'],
   ['proxy','模型缺失','当前画面有什么','describe','选中 GV28 后，核对回答明确外表占位与口内缺模']
 ]){
   const actual=sceneIntent(query)?.op??null
   if(actual!==op)throw Error(query+' 意图为 '+actual)
   tasks.push(task({key:'ai-'+id,category:'AI 对话',title,check:'「'+query+'」'+expect+'。记录本地与可选模型版本、输出及引用。',query,op},input))
 }
 return tasks
}
