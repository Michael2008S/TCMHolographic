// BodyParts3D supplies each side as separate source ranges. Resolve the
// original names, including their mixed prefix and suffix conventions.
// Keep indices append-only for QR codes, playlists and saved progress.
const tarsals=[
 ['talus','距骨'],['calcaneus','跟骨'],['navicular bone','足舟骨'],['cuboid bone','骰骨'],
 ['medial cuneiform bone','内侧楔骨'],['intermediate cuneiform bone','中间楔骨'],['lateral cuneiform bone','外侧楔骨']
]
const toes=[['big','拇趾'],['second','第二趾'],['third','第三趾'],['fourth','第四趾'],['little','小趾']]
const ordinals=['first','second','third','fourth','fifth']
const muscles=[
 ['abductor hallucis','拇展肌'],['extensor hallucis brevis','足拇短伸肌'],
 ['flexor accessorius','足底方肌'],['flexor digitorum brevis','趾短屈肌'],
 ['abductor digiti minimi','小趾展肌'],['flexor digiti minimi brevis','小趾短屈肌'],['opponens digiti minimi','小趾对跖肌']
]
export function appendFoot(list,add,side){
 const prefix=side==='R'?'right':'left'
 function take(id,group,term,label,color){
   add(id,group,label,({name})=>{
     const str=name.toLowerCase()
     return str===prefix+' '+term||str===term+' of '+prefix+' foot'||(term.includes(' phalanx ')&&str===term.replace(' phalanx ', ' phalanx of '+prefix+' '))
   },color)
   const part=list.at(-1)
   if(part.items.length!==1)throw Error('足踝来源不唯一 '+label)
   return part
 }
 for(const [term,label] of tarsals)take('feet','跗骨',term,label,'#e9dab8')
 ordinals.forEach((name,i)=>take('feet','跖骨',name+' metatarsal bone','第 '+(i+1)+' 跖骨','#d8c9ac').toe=i)
 for(const [i,[toe,title]] of toes.entries()){
   for(const [level,position] of [['proximal','近节'],['middle','中节'],['distal','远节']]){
     if(i===0&&level==='middle')continue
     const part=take('feet',title+'骨',level+' phalanx '+toe+' toe',title+position+'趾骨','#dfcba5')
     Object.assign(part,{toe:i,position,hint:'选中'+part.label+'。可按分组查看同一趾的其他部件，或切换至另一侧对照。'})
   }
 }
 for(const [term,label] of muscles)take('sole','足内肌',term,label,'#ed997f')
 for(const [term,group,n] of [['lumbrical','足蚓状肌',4],['plantar interosseous','骨间足底肌',3]]){
   for(let i=0;i<n;i++)take('sole',group,ordinals[i]+' '+term,'第 '+(i+1)+' '+group,'#e2a679')
 }
 for(const [term,label] of [['tibia','胫骨'],['fibula','腓骨']]){
   take('legs','小腿骨',term,label,'#b9decf').hint='原位观察显示足踝附近，单独观察可看整块'+label+'。'
 }
}
