import {modelId,surfacePoint,distance} from './atlas-anchors.mjs'
export const states=['待复核','复核中','需修改','已修待审','依据不足','受阻','通过']
export const escapeCell=s=>String(s).replace(/[^\p{L}\p{N} .,，。·、\-]/gu,c=>/\s/.test(c)?' ':'&#'+c.codePointAt(0)+';')
const filled=v=>typeof v==='string'&&v.trim()
export function applyRecords(tasks,data){
 if(data.modelId!==modelId||data.version!==1||!Array.isArray(data.events))throw Error('记录格式或模型不符')
 const map=new Map(tasks.map(t=>[t.key,t]))
 for(const e of data.events){
   const t=map.get(e.key)
   if(!t||!states.includes(e.status)||!/^[a-f0-9]{64}$/.test(e.digest)||
      ![e.reviewer,e.opinion,e.date].every(filled)||typeof e.basis!=='string'||
      !/^\d{4}-\d\d-\d\d$/.test(e.date)||!Number.isFinite(Date.parse(e.date))||new Date(e.date).toISOString().slice(0,10)!==e.date||
      (e.status==='通过'&&(!filled(e.basis)||t.blocked&&t.digest===e.digest)))throw Error('无效复核记录 '+e.key)
   ;(t.history??=[]).push(e)
   t.status=e.digest===t.digest?e.status:'需复审'
 }
}
export function applyNotes(tasks,anchors,data){
 if(data.modelId!==modelId||!data.notes||Array.isArray(data.notes)||typeof data.notes!=='object')throw Error('笔记格式或模型不符')
 for(const [key,n] of Object.entries(data.notes)){
   const a=anchors.find(x=>x.key===key),p=n.proposed
   if(!a||typeof n.text!=='string'||n.anchor&&(n.anchor.triangle!==a.triangle||distance(surfacePoint(n.anchor.triangle,n.anchor.weights),a.surface)>0.000004))throw Error('原锚点不符 '+key)
   const note={text:n.text,updated:n.updated}
   if(p){
     const surface=surfacePoint(p.triangle,p.weights)
     if(p.surfaceNode!=='Body'||!Array.isArray(p.position)||p.position.length!==3||!p.position.every(Number.isFinite)||distance(surface,p.position)>0.000004)throw Error('候选位置不符 '+key)
     Object.assign(note,{surface,triangle:p.triangle,weights:p.weights,mm:1000*distance(surface,a.surface)})
   }
   tasks.find(t=>t.key===key).note=note
 }
}
