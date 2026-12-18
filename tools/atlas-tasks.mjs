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
