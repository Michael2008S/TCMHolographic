import {word,timeLang} from './timeWords.js'

const layers=[
 ['muscle','Flexor carpi radialis','肌群 · 桡侧腕屈肌','Muscle · Flexor carpi radialis'],
 ['bone','Lunate bone','骨性标志 · 月骨','Bone · Lunate'],
 ['nerve','Median nerve','神经 · 正中神经','Nerve · Median'],
 ['artery','Radial artery','动脉 · 桡动脉','Artery · Radial'],
 ['vein','Cephalic vein','静脉 · 头静脉','Vein · Cephalic']
]
export function wristLayers(items,side,lang=timeLang()){
 if(!['L','R'].includes(side))throw Error('腕侧无效')
 return layers.map(([type,stem,zh,en])=>{
   const part=items.find(p=>p.type===type&&p.side===side&&p.name===stem+'.'+side.toLowerCase())
   if(!part)throw Error('缺少同侧分层对象')
   return {part,label:word(zh,en,lang)}
 })
}
