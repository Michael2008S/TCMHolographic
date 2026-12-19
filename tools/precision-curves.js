import {Vector3} from 'three'
import {scanTrack,inspect} from './precision.js'
import {revisedLine,samplePosition} from './center-line.js'

const vec=p=>new Vector3(...p)
const code=f=>[f.track,f.kind,f.at].join('/')
export function fitSample(path,line,i,target,nearest){
 const p=vec(line[i]),hit=nearest(target),surface=vec(hit.position)
 if(p.distanceTo(target)>.006||p.x*target.x<0||hit.mm<0||hit.mm>5.99)return
 if(['CV','GV'].includes(path.route)&&Math.max(Math.abs(target.x),Math.abs(surface.x))>.000004)return
 return {track:path.id,at:i,position:hit.position,triangle:hit.triangle,weights:hit.weights,offset:target.clone().sub(surface).toArray()}
}

// Rotate the two adjacent directions towards their bisector around the fixed mark.
// Limit segment compression and reject any regression on the complete resampled path.
export function bendCandidates(path,line,at,edits,nearest,prior){
 const pinned=i=>i<=0||i>=line.length-1||edits.has(path.id+'/'+i)||path.marks.some(m=>m.at===i)
 const center=vec(line[at]),v=[-1,1].map(d=>vec(line[at+d]).sub(center))
 const lengths=v.map(u=>u.length())
 if(Math.min(...lengths)<.0003)return []
 const incoming=v[0].clone().normalize().negate(),outgoing=v[1].clone().normalize()
 const direction=incoming.clone().add(outgoing)
 if(direction.lengthSq()<1e-8)return []
 direction.normalize()
 const angle=incoming.angleTo(outgoing)
 const base=1-70*Math.PI/180/angle
 const priorMap=new Map(prior.map(f=>[code(f),f.value]))
 for(const factor of [base,base+.08,base+.16,.85]){
   for(const scale of [1,.85,.7,.55]){
     const test=line.slice(),samples=[]
     for(const [j,d] of [-1,1].entries()){
       const i=at+d
       if(pinned(i))continue
       const u=v[j].clone().normalize().lerp(direction.clone().multiplyScalar(d),factor)
       const target=center.clone().addScaledVector(u.normalize(),lengths[j]*scale)
       const s=fitSample(path,line,i,target,nearest)
       if(!s)continue
       samples.push(s)
       test[i]=samplePosition(s)
     }
     if(!samples.length)continue
     const turn=i=>vec(test[i]).sub(vec(test[i-1])).angleTo(vec(test[i+1]).sub(vec(test[i])))*180/Math.PI
     if(turn(at)>73||samples.some(s=>turn(s.at)>74))continue
     if(samples.some(s=>[-1,1].some(d=>vec(test[s.at]).distanceTo(vec(test[s.at+d]))<.0003)))continue
     const after=scanTrack(path,test,nearest).issues
     if(after.every(f=>priorMap.has(code(f))&&f.value<=priorMap.get(code(f))))return samples
   }
 }
 return []
}
export function refine(paths,anchors,notes,all,nearest){
 const locked=new Map(all)
 const initial=inspect(paths,anchors,notes,all,nearest)
 for(const path of paths){
   const issues=initial.issues.filter(f=>f.track===path.id)
   if(!issues.length)continue
   const line=revisedLine(path,anchors,notes,all)
   let prior=issues
   for(const f of issues){
     if(f.kind!=='急弯'||!f.key||path.marks.some(m=>m.key==='GV28_M'&&Math.abs(m.at-f.at)<=2))continue
     const samples=bendCandidates(path,line,f.at,all,nearest,prior)
     for(const s of samples){
       all.set(s.track+'/'+s.at,s)
       line[s.at]=samplePosition(s)
     }
     if(samples.length)prior=scanTrack(path,line,nearest).issues
   }
 }
 const after=inspect(paths,anchors,notes,all,nearest)
 return {after,bends:[...all.keys()].filter(k=>!locked.has(k))}
}
