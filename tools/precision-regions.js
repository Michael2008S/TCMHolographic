import {CatmullRomCurve3,Vector3} from 'three'
import {scanTrack,limits} from './precision.js'
import {fitSample} from './precision-curves.js'
import {revisedLine,samplePosition} from './center-line.js'

// Stable endpoints rather than file-specific sample indices.
const regions=[
 ['TE','耳周','TE18','TE19'],['PC','肩胸','PC1','PC2'],['SP','肩胸','SP20','SP21'],['GV','口唇','GV26','GV28']
]
function measure(line,start,end,nearest,steps=32){
 const curve=new CatmullRomCurve3(line.slice(Math.max(0,start-1),end+2).map(p=>new Vector3(...p)))
 const offset=start?1:0
 let min=Infinity,max=-Infinity,worst=0,at=start
 for(let i=0;i<=(end-start)*steps;i++){
   const pos=curve.getPoint((offset+i/steps)/(curve.points.length-1))
   const mm=nearest(pos).mm
   min=Math.min(min,mm);max=Math.max(max,mm)
   const over=Math.max(mm-limits.outside,-mm-limits.inside)
   if(over>worst){worst=over;at=start+Math.round(i/steps)}
 }
 return {min,max,worst,at,steps}
}
function adjust(path,line,start,end,nearest,locked,prior){
 const base=measure(line,start,end,nearest)
 if(!base.worst)return null
 const bound=new Set(path.marks.map(m=>m.at))
 const indexes=[base.at,base.at-1,base.at+1].filter(i=>i>start&&i<end&&!bound.has(i)&&!locked.has(path.id+'/'+i))
 for(const d of [.25,.5,1,1.5,2,2.5,3,3.5,4,5]){
   for(const at of indexes){
     const pos=new Vector3(...line[at])
     for(const x of [0,-1,1])for(const y of [0,1,-1])for(const z of [0,1,-1]){
       if(!x&&!y&&!z)continue
       const delta=new Vector3(x*Math.sign(pos.x),y,z).normalize().multiplyScalar(d/1000)
       const target=pos.clone().add(delta)
       if(target.distanceTo(new Vector3(...path.line[at]))>.006)continue
       const s=fitSample(path,line,at,target,nearest)
       if(!s)continue
       const test=line.slice()
       test[at]=samplePosition(s)
       if([at-1,at+1].some(i=>target.distanceTo(new Vector3(...test[i]))<.0005))continue
       if(measure(test,start,end,nearest,4).worst||measure(test,start,end,nearest).worst)continue
       const after=scanTrack(path,test,nearest).issues
       if(after.some(f=>!prior.some(g=>g.at===f.at&&g.kind===f.kind&&f.value<=g.value)))continue
       return s
     }
   }
 }
}
export function regionalPass(paths,anchors,notes,locked,all,nearest){
 const result=[]
 for(const path of paths){
   for(const [id,name,first,last] of regions){
     if(path.route!==id)continue
     const index=key=>path.marks.find(m=>m.key.split('_')[0]===key)?.at
     const start=index(first),end=index(last)
     if(start===undefined||end===undefined||start>=end)continue
     const line=revisedLine(path,anchors,notes,all)
     const before=measure(revisedLine(path,anchors,notes,locked),start,end,nearest)
     const blocked=last==='GV28'
     const s=blocked?null:adjust(path,line,start,end,nearest,locked,scanTrack(path,line,nearest).issues)
     if(s){all.set(path.id+'/'+s.at,s);line[s.at]=samplePosition(s)}
     const after=measure(line,start,end,nearest)
     result.push({name,track:path.id,route:id,first,last,start,end,before,after,blocked,adjusted:s?.at,
       status:blocked?'口周两点拟合待复核，保留龈交外表占位，禁止自动修正':after.worst?'仍需人工核对':'加密采样未越界'})
   }
 }
 return result
}
