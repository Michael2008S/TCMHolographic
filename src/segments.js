import {tissueNames} from './tissueNames.js'
import atlas from '../data/atlas.json' with {type:'json'}
import base from '../data/anatomy.json' with {type:'json'}

import lungs from '../data/za-lobes.json' with {type:'json'}
import muscles from '../data/hand-muscles.json' with {type:'json'}
import wrist from '../data/za-wrist.json' with {type:'json'}
export const sourceGroups={...base.groups,...atlas.groups,...muscles.groups,...wrist.groups,...lungs.groups}
export const swatches=['#ff8d79','#81dedb','#f6cb81','#96b9f8','#db9ad5','#92d39b','#ff9e5d','#c7b4ff','#ccdfef','#fa91b4','#60ceb1','#f8df8e']

// Preserve the component order from the packed meshes. Each item owns its
// original triangle range, including disjoint branches of the same part.
export function ranges(id){
 let start=0,vertex=0
 return sourceGroups[id].items.map(([source,fma,name,n,faces],index)=>{
   const item={index,source,fma,name,vertex,vertices:n,start,count:faces*3}
   start+=item.count;vertex+=n
   return item
 })
}
const groups={
 heart:[
   ['右心房腔',/^Cavity of right atrium/],['左心房腔',/^Cavity of left atrium/],
   ['右心室腔',/^Cavity of right ventricle/],['左心室腔',/^Cavity of left ventricle/],
   ['心房壁',/^Wall of/],['瓣叶与瓣尖',/valve/],['乳头肌',/papillary muscle/],['其余血管段',/.*/]
 ],
 airway:[['气管',/^Trachea/],['左主支气管',/^Left main bronchus/],['右主支气管',/^Right main bronchus/],['其余支气管分支',/.*/]],
 arteries:[['升主动脉',/^Ascending aorta/],['主动脉弓',/^Arch of aorta/],['胸主动脉段',/^Descending thoracic aorta/],['腹主动脉段',/^Abdominal aorta/],['其余动脉段',/.*/]],
 veins:[['上腔静脉',/^Superior vena cava/],['下腔静脉',/^Inferior vena cava/],['其余静脉段',/.*/]],
 liver:[['尾状叶',/^Caudate/],...['II','III','IV','V','VI','VII','VIII'].map(k=>['肝段 '+k,new RegExp('segment '+k+'$')])],
 digestive:[['食管',/^Esophagus/],['胃',/^Stomach/]],
 kidneys:[['右肾',/^Right/],['左肾',/^Left/]],
 small:[['十二指肠',/^Duodenum/],['空肠段',/jejunum/],['回肠段',/ileum/],['回盲交界',/Ileocecal/]],
 colon:[['升结肠',/Ascending/],['横结肠',/Transverse/],['降结肠',/Descending/],['直肠',/^Rectum/],['结肠带',/^Taenia/],['回盲交界',/Ileocecal/]],
 lungs:[['右肺估算轮廓',/./],['左肺估算轮廓',/./]]
}
export const regionalLayers=['torso','upper','lower','forearm','calf','palm','sole','ocular','nerves','orbital','armFlow','legFlow']
function regionalPieces(id){
 const result=new Map()
 for(const item of ranges(id)){
   const name=item.name.toLowerCase(),base=name.replace(/\b(left|right) /g,'')
   const side=/\bleft /.test(name)?'L':/\bright /.test(name)?'R':'M'
   if(!Object.hasOwn(tissueNames,base))throw Error('未登记的部件 '+item.source)
   const label=({L:'左',R:'右',M:''})[side]+tissueNames[base]
   if(!result.has(name))result.set(name,{id,side,label,english:item.name,base,items:[]})
   result.get(name).items.push(item)
 }
 return Array.from(result.values())
}
export function oppositePiece(pieces,index){
 const part=pieces[index]
 if(!part?.base||part.side==='M')return -1
 return pieces.findIndex(p=>p.base===part.base&&p.side!==part.side)
}
export function segments(id){
 if(regionalLayers.includes(id))return regionalPieces(id)
 if(!Object.hasOwn(groups,id))return []
 const result=groups[id].map(([label])=>({id,label,items:[]}))
 for(const item of ranges(id)){
   const index=id==='lungs'?(item.source==='sketch-1'?1:0):groups[id].findIndex(([,r])=>r.test(item.name))
   if(index<0)throw Error('缺少部件名称 '+item.source)
   result[index].items.push(item)
 }
 return result.filter(s=>s.items.length)
}
export function breakdown(keys,entries){
 const subs=keys.length===1?segments(keys[0]):[]
 return subs.length?subs:keys.map(id=>({id,label:entries[id].label,items:ranges(id)}))
}
