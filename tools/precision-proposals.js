import {refine} from './precision-curves.js'
import {Vector3} from 'three'
import {scanTrack} from './precision.js'
import {revisedLine,samplePosition} from './center-line.js'

const key=f=>[f.track,f.at,f.kind].join('/')
export function proposals(paths,anchors,notes,edits,nearest,baseline){
 const groups=[],manual=[]
 const prior=new Map(baseline.issues.map(f=>[key(f),f]))
 const all=new Map(edits)
 for(const path of paths){
   const line=revisedLine(path,anchors,notes,edits)
   const issues=baseline.issues.filter(f=>f.track===path.id)
   const pinned=new Set(path.marks.map(m=>m.at))
   const proxy=path.marks.filter(m=>anchors.some(a=>a.key===m.key&&a.method==='proxy'))
   const pending=[]
   for(const f of issues){
     const i=f.at
     const reason=pinned.has(i)?'绑定穴位，需核对解剖标志':i===0||i===line.length-1?'轨迹端点':
       edits.has(path.id+'/'+i)?'已有手工候选':proxy.some(m=>Math.abs(m.at-i)<=2)?'邻近缺模占位':f.kind==='急弯'?'需局部平滑复核':''
     if(reason)manual.push({...f,reason})
     else pending.push(f)
   }
   if(!pending.length)continue
   const candidates=new Map()
   for(const f of pending){
     const p=new Vector3(...line[f.at]),hit=nearest(p)
     const skin=new Vector3(...hit.position),normal=p.clone().sub(skin).normalize()
     if(hit.mm<0)normal.negate()
     const mid=['CV','GV'].includes(path.route)
     if(mid&&Math.abs(skin.x)>.000004)continue
     if(mid)normal.x=0
     for(const target of f.kind==='悬空'?[5.5,4.5,3]:[.4,1,2]){
       const offset=normal.clone().multiplyScalar(target/1000)
       const shown=skin.clone().add(offset)
       if(shown.distanceTo(p)>.006||shown.x*p.x<0||nearest(shown).mm<0)continue
       const sample={track:path.id,at:f.at,triangle:hit.triangle,position:hit.position,weights:hit.weights,offset:offset.toArray()}
       const test=line.slice()
       for(const c of candidates.values())test[c.at]=samplePosition(c)
       test[f.at]=samplePosition(sample)
       if([f.at-1,f.at+1].some(i=>shown.distanceTo(new Vector3(...test[i]))<1e-6))continue
       const after=scanTrack(path,test,nearest).issues
       if(after.some(v=>!prior.has(key(v))||v.value>prior.get(key(v)).value||key(v)===key(f)))continue
       candidates.set(f.at,sample)
       break
     }
   }
   // Remove redundant moves when neighbouring samples already clear the warning.
   const simulate=()=>{
     const test=line.slice()
     for(const c of candidates.values())test[c.at]=samplePosition(c)
     return scanTrack(path,test,nearest).issues
   }
   let best=simulate()
   for(const [at,item] of [...candidates]){
     candidates.delete(at)
     const result=simulate()
     if(result.every(a=>best.some(b=>key(a)===key(b)&&a.value<=b.value)))best=result
     else candidates.set(at,item)
   }
   const samples=[...candidates.values()]
   for(const s of samples)all.set(path.id+'/'+s.at,s)
   const after=scanTrack(path,revisedLine(path,anchors,notes,all),nearest).issues
   const fixed=pending.filter(f=>!after.some(v=>key(v)===key(f)))
   if(samples.length&&fixed.length){
     groups.push({track:path.id,route:path.route,samples,fixed:fixed.length})
   }else for(const s of samples)all.delete(path.id+'/'+s.at)
   for(const f of pending)if(!fixed.includes(f))manual.push({...f,reason:'位移或复测约束未满足'})
 }
 const {after,bends}=refine(paths,anchors,notes,all,nearest)
 for(const path of paths){
   const updates=bends.map(k=>all.get(k)).filter(s=>s.track===path.id)
   if(!updates.length)continue
   let group=groups.find(g=>g.track===path.id)
   if(!group){
     group={track:path.id,route:path.route,samples:[]}
     groups.push(group)
   }
   group.samples.push(...updates)
   group.fixed=baseline.issues.filter(f=>f.track===path.id).length-after.issues.filter(f=>f.track===path.id).length
 }
 const remaining=new Set(after.issues.map(key))
 return {groups,manual:manual.filter(f=>remaining.has(key(f))),after,bends}
}
