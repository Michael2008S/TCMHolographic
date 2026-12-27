import {organs as pairs} from './relations.js'
import {hours,organs} from './timeAtlasCycles.js'
// A pin is a regional reference on the shared body, not a segmented tissue or a diagnostic site.
const regions=[
 [['目','眼部',[.033,.686,.142]],['筋','膝周',[.10,-.412,.07]]],
 [['舌','口腔',[0,.638,.145]],['脉','腕部',[.48,.035,.052]]],
 [['口','口部',[0,.638,.145]],['肌肉','上臂',[.24,.37,.064]]],
 [['鼻','鼻部',[0,.658,.152]],['皮毛','前臂',[.365,.194,.064]]],
 [['耳','耳部',[.065,.665,.043]],['骨','小腿',[.10,-.59,.026]]]
]
export function organLink(o){
 const [,phase,pair,inner,outer,,mesh]=pairs[o]
 const [sense,tissue]=regions[o]
 const channels=[inner,outer].map(id=>hours.findIndex(h=>h.id===id))
 const links=[['生我',4],['我生',1],['克我',3],['我克',2]].map(([verb,n])=>({verb,to:(o+n)%5,name:organs[(o+n)%5]}))
 return {sense,tissue,pair,phase,mesh,channels,links}
}
