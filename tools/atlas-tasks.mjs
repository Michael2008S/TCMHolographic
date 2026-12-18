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
