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

export function wristViews(side,lang=timeLang()){
 if(side!=='L'&&side!=='R')throw Error('腕侧无效')
 const x=side==='L'?1:-1
 return [
   ['正面','Front',[0,0,1]],['背面','Back',[0,0,-1]],
   ['同侧外方','Lateral',[x,0,0]],['后上斜位','Upper rear oblique',[x*.5,.1,-.8]]
 ].map(([zh,en,d],i)=>({
   id:'wrist-'+side+'-'+i,label:word(zh,en,lang),direction:d.map(v=>v/Math.hypot(...d)),shared:i<2,
   note:i<2?word('固定视线有共同命中，仅比较该射线上的前后，不证明接触。','Shared hit in the reference view only. Depth along that ray cannot prove contact.',lang):
     word('固定视线没有共同命中，仅并列观察。','No shared hit in this reference view. Compare side by side only.',lang)
 }))
}
