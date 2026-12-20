import {appendFoot} from './footStudy.js'
import {valveHint,heartSource} from './valveCycle.js'
import {appendLobes,lobes,lungLimit} from './lungLobes.js'
import {appendMuscles,classifyMuscles} from './handMuscles.js'
import {appendWrist} from './zaParts.js'
import {ranges} from './segments.js'
import membership from '../data/pulmonary.json' with {type:'json'}

// Select original index ranges only. Order is shared by the two sides so
// changing side keeps the same named component, including in a saved visit.
export const studies={
 wrist:{bilateral:true,title:'手腕',ids:['hands','arms','palm','forearm','armFlow'],start:'手舟骨',hint:'原位观察只显示腕部附近。单独观察可看整块肌肉或整段血管。腕周神经与韧带仅选取部分结构。'},
 cage:{title:'胸廓',ids:['ribs','spine','diaphragm'],start:'胸骨体',hint:'肋骨按人体左右侧编号。可旋转至背面观察胸椎，或从下方看膈肌。'},
 cardiac:{title:'心脏',ids:['heart'],start:'二尖瓣',hint:'心腔显示腔内空间。可选择瓣膜，按充盈、射血和等容阶段定格观察。'},
 pulmonary:{title:'心肺',ids:['airway','vessels','heart','diaphragm','lungs'],start:'右上叶气道',hint:'气道、血管按来源归组。整肺轮廓为估算。'+lungLimit},
 ankle:{bilateral:true,title:'足踝',ids:['feet','sole','legs'],start:'距骨',hint:'原位对照足骨、足内肌和小腿骨局部。单独观察可看整块部件。模型只包含目录所列结构。'}
}
export const fingerSource={label:'约翰斯·霍普金斯医学中心 · 手的结构',url:'https://www.hopkinsmedicine.org/health/treatment-tests-and-therapies/anatomy-of-the-hand'}
const digits=[['thumb','拇指'],['index finger','食指'],['middle finger','中指'],['ring finger','无名指'],['little finger','小指']]
const phalanges=[['Proximal','近节'],['Middle','中节'],['Distal','远节']]
const carpal=[
 ['scaphoid','手舟骨'],['lunate','月骨'],['triquetral','三角骨'],['pisiform','豌豆骨'],
 ['trapezium','大多角骨'],['trapezoid','小多角骨'],['capitate','头状骨'],['hamate','钩骨']
]
const forearm=[
 ['flexor carpi radialis','桡侧腕屈肌'],['palmaris longus','掌长肌'],['flexor digitorum superficialis','指浅屈肌'],
 ['flexor digitorum profundus','指深屈肌'],['flexor pollicis longus','拇长屈肌'],['pronator quadratus','旋前方肌'],
 ['extensor carpi radialis longus','桡侧腕长伸肌'],['extensor carpi radialis brevis','桡侧腕短伸肌'],
 ['extensor carpi ulnaris','尺侧腕伸肌'],['extensor digitorum','指伸肌'],['extensor digiti minimi','小指伸肌'],
 ['extensor indicis','示指伸肌'],['extensor pollicis brevis','拇短伸肌'],['extensor pollicis longus','拇长伸肌'],
 ['abductor pollicis longus','拇长展肌'],['brachioradialis','肱桡肌'],['supinator','旋后肌']
]
const palm=[
 ['abductor pollicis brevis','拇短展肌'],['flexor pollicis brevis','拇短屈肌'],['opponens pollicis','拇对掌肌'],
 ['abductor digiti minimi','小指展肌'],['flexor digiti minimi brevis','小指短屈肌'],['opponens digiti minimi','小指对掌肌']
]
const ordinals='first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split(' ')
const cardiac=[
 ['心腔','右心房腔',/^Cavity of right atrium/],['心腔','右心室腔',/^Cavity of right ventricle/],
 ['心腔','左心房腔',/^Cavity of left atrium/],['心腔','左心室腔',/^Cavity of left ventricle/],
 ['瓣膜','二尖瓣',/mitral valve/],['瓣膜','三尖瓣',/tricuspid valve/],['瓣膜','主动脉瓣',/aortic valve/],['瓣膜','肺动脉瓣',/pulmonary valve/],
 ['心房壁与乳头肌','右心房壁',/^Wall of right/],['心房壁与乳头肌','左心房壁',/^Wall of left/],
 ['心房壁与乳头肌','右室乳头肌',/papillary muscle of right/],['心房壁与乳头肌','左室乳头肌',/papillary muscle of left/],
 ['血管','冠状静脉窦',/^Coronary sinus/],['血管','心静脉分支',/vein/],['血管','其余血管段',/.*/]
]
const tones={
 hands:'#efd8b5',arms:'#d1e7d7',forearm:'#e88c77',palm:'#e2a679',armFlow:'#fc6959',
 ribs:'#e6dfc6',spine:'#a2c9db',diaphragm:'#d58580',lungs:'#5bb9b2',airway:'#82e0d4',heart:'#ee817c',vessels:'#83acf0'
}

export function studyPieces(key,side='L'){
 const list=[]
 const pool=Object.fromEntries(studies[key].ids.map(id=>[id,ranges(id)]))
 function add(id,group,label,match=()=>true,color=tones[id],parent){
   const items=pool[id].filter(match)
   if(!items.length)throw Error('精细观察缺少来源部件 '+label)
   pool[id]=pool[id].filter(i=>!items.includes(i))
   list.push({id,group,label,items,color,parent})
 }
 if(key==='wrist'){
   const prefix=side==='R'?'right':'left'
   const pick=(id,group,name,label,color)=>add(id,group,label,({name:n})=>{
     const normalized=n.toLowerCase()
     return normalized.includes(prefix)&&normalized.replace('of '+prefix+' hand','').replace(prefix+' ','').trim()===name
   },color)
   for(const [name,label] of carpal)pick('hands','腕骨',name,label)
   pick('arms','前臂骨与动脉','radius','桡骨')
   pick('arms','前臂骨与动脉','ulna','尺骨')
   pick('armFlow','前臂骨与动脉','radial artery','桡动脉')
   pick('armFlow','前臂骨与动脉','ulnar artery','尺动脉')
   ordinals.slice(0,5).forEach((name,i)=>pick('hands','掌骨',name+' metacarpal bone','第 '+(i+1)+' 掌骨','#d8c9ac'))
   for(const [name,label] of forearm)pick('forearm','前臂肌',name,label)
   for(const [name,label] of palm)pick('palm','手内肌',name,label)
   // Keep indices 0–39 stable for older bookmarks and QR codes. Do not
   // manufacture a middle segment for the thumb or reuse the other hand.
   for(const [d,[finger,title]] of digits.entries()){
     for(const [bone,position] of phalanges){
       if(!d&&bone==='Middle')continue
       add('hands',title+'指骨',title+position+'指骨',part=>part.name===bone+' phalanx of '+prefix+' '+finger,'#d7c7a5')
       Object.assign(list.at(-1),{finger:title,position,digit:d})
     }
   }
   // Append to the 3.6 list. Saved hand layer IDs stay unchanged.
   pool.wristExtra=ranges('wristExtra')
   appendWrist(list,add,prefix)
   pool.handMuscles=ranges('handMuscles')
   appendMuscles(list,add,prefix)
   classifyMuscles(list)
 }else if(key==='ankle'){
   appendFoot(list,add,side)
 }else if(key==='cage'){
   const mid=['Manubrium','Body of sternum','Xiphoid process']
   mid.forEach((n,i)=>add('ribs','胸骨与锁骨',['胸骨柄','胸骨体','剑突'][i],p=>p.name===n))
   for(const [name,label] of [['Left','左'],['Right','右']]){
     add('ribs','胸骨与锁骨',label+'锁骨',p=>p.name===name+' clavicle')
     ordinals.forEach((s,i)=>add('ribs',label+'侧肋骨',label+'第 '+(i+1)+' 肋',p=>p.name===name+' '+s+' rib'))
     add('ribs','肋软骨与膈肌',label+'肋软骨',p=>p.name.startsWith(name)&&p.name.includes('costal cartilage'),'#91cabb')
   }
   add('diaphragm','肋软骨与膈肌','膈肌')
   ordinals.forEach((s,i)=>add('spine','胸椎','第 '+(i+1)+' 胸椎',p=>p.name.toLowerCase()===s+' thoracic vertebra'))
   add('spine','胸椎','胸椎间盘',p=>/disk of .*thoracic/i.test(p.name),'#97c4aa')
 }else if(key==='cardiac'){
   for(const [group,label,pattern] of cardiac)add('heart',group,label,p=>pattern.test(p.name),
     group==='瓣膜'?'#f7d58e':group==='血管'?'#91bbe8':label.startsWith('右')?'#84b6d8':'#e58074')
   for(const p of list)if(p.group==='瓣膜')Object.assign(p,{hint:valveHint(p.label),source:heartSource})
 }else if(key==='pulmonary'){
   add('airway','气管与主支气管','气管',p=>p.name==='Trachea')
   add('airway','气管与主支气管','右主支气管',p=>p.name==='Right main bronchus proper')
   add('airway','气管与主支气管','左主支气管',p=>p.name==='Left main bronchus')
   for(const [parent,name] of lobes){
     const sources=new Set(membership[parent])
     add('airway','气道分支',name+'气道',p=>sources.has(p.source),tones.airway,parent)
     add('vessels','动脉分支',name+'动脉',p=>sources.has(p.source)&&/arter/i.test(p.name),'#ef847e',parent)
     add('vessels','静脉分支',name+'静脉',p=>sources.has(p.source)&&/vein/i.test(p.name),tones.vessels,parent)
   }
   add('heart','周围结构','心脏')
   add('diaphragm','周围结构','膈肌')
   add('lungs','周围结构','右肺估算轮廓',p=>p.source==='sketch--1')
   add('lungs','周围结构','左肺估算轮廓',p=>p.source==='sketch-1')
   pool.lungLobes=ranges('lungLobes')
   appendLobes(list,add)
 }
 return list
}

export function makeStudy(study,side,focus,solo=-1,family=false){
 const pieces=studyPieces(study,side)
 if(family&&(solo>=0||!pieces[focus]?.family))throw Error('肌群与选中部件不符')
 return {study,pieces,...(family?{family:true}:{}),focus:focus??pieces.findIndex(p=>p.label===studies[study].start),solo,spread:0,animate:false}
}
export const studySide=(study,side)=>studies[study]?.bilateral?(side==='R'?'右':'左'):''
export const studyLabel=(plate,side)=>studySide(plate.study,side)+plate.pieces[plate.focus].label
export const studyZoom=52
export function partHint(study,part){
 if(part?.hint)return part.hint
 if(part?.id==='lungs')return '当前显示按支气管树估算的整肺轮廓。可点分叶对照，查看独立肺叶外形。'
 if(!part?.finger)return studies[study].hint
 return part.digit===0?'拇指有近节和远节两块指骨。对照第一掌骨，沿拇指向指尖看。':'从手掌向指尖看，'+part.finger+'的三块指骨依次是近节、中节和远节。'
}
