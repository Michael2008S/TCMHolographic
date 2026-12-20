// Compare the checklist text and registered graph references. A digest
// identifies the whole content build. Equality here never clears a review.
export const maxChecklist=16*1024*1024
export const changeNames={added:'新增',edited:'内容修改',linked:'所引关系变化',status:'状态变化',same:'清单文字未变'}
const list=Array.isArray
const string=v=>typeof v==='string'&&v.length<=32768
const identifier=v=>string(v)&&v.length<=220&&/^[\p{L}0-9_.+-]+(?:\/[\p{L}0-9_.+-]+)+$/u.test(v)
const strings=v=>list(v)&&v.every(string)
const bad=()=>{throw Error('请选择上版复核包中的 review.json。不能用意见、签核文件或不完整的清单进行对照。')}
export function readPrevious(raw){
 if(typeof raw!=='string'||raw.length>maxChecklist)bad()
 let data
 try{data=JSON.parse(raw)}catch{bad()}
 if(!data||!string(data.digest)||!(/^[a-f0-9]{64}$/).test(data.digest)||!list(data.rows)||!data.rows.length||data.rows.length>20000||!strings(data.missing)||'notes' in data)bad()
 const map=new Map()
 for(const r of data.rows){
   if(!r||!identifier(r.key)||map.has(r.key)||r.area!==r.key.split('/')[0]||!string(r.name)||!string(r.description)||
     !string(r.scope)||typeof r.ready!=='boolean'||!strings(r.refs)||!strings(r.uses)||!list(r.sources)||!list(r.details)||
     !r.details.every(t=>strings(t)&&t.length===2)||!r.sources.every(s=>s&&string(s.locator)&&string(s.url)))bad()
   map.set(r.key,r)
 }
 const missing=new Set(data.missing)
 if(missing.size!==data.missing.length||data.missing.some(k=>!map.has(k)))bad()
 for(const r of map.values()){
   if(r.ready===missing.has(r.key)||r.refs.some(id=>!map.has('graph/'+id))||r.uses.some(key=>!map.has(key)))bad()
 }
 return {digest:data.digest,map}
}
const fields=[
 ['标题',r=>r.name],['说明',r=>r.description],['明细',r=>r.details],
 ['关系编号',r=>r.refs],['出处',r=>r.sources.map(s=>[s.locator,s.url])],['专项范围',r=>r.scope]
]
const show=value=>!Array.isArray(value)?value:value.map(row=>Array.isArray(row)?row.join(' · '):row).join('\n')
export function compareChecklist(current,previous){
 const byKey=new Map(),removed=[]
 const counts=Object.fromEntries(Object.keys(changeNames).map(k=>[k,0]))
 for(const r of current){
   const old=previous.map.get(r.key)
   const changes=[]
   if(old)for(const [label,read] of fields){
     const a=read(old),b=read(r)
     if(JSON.stringify(a)!==JSON.stringify(b))changes.push([label,show(a),show(b)])
   }
   const status=!!old&&old.ready!==r.ready
   const kind=!old?'added':changes.length?'edited':status?'status':'same'
   if(status)changes.push(['登记状态',old.ready?'检查通过':'待核对',r.ready?'检查通过':'待核对'])
   byKey.set(r.key,{kind,changes,refs:[]})
 }
 // A graph relationship is a leaf in the review catalog. Propagate edits
 // and withdrawals to readers of that relationship, even with stable text.
 for(const r of current){
   const result=byKey.get(r.key)
   result.refs=r.refs.filter(id=>byKey.get('graph/'+id)?.kind!=='same')
   if(result.refs.length&&result.kind==='same')result.kind='linked'
   counts[result.kind]++
 }
 for(const [key,row] of previous.map)if(!byKey.has(key))removed.push([key,row.name])
 return {digest:previous.digest,byKey,removed,counts}
}
export function changeMatches(diff,key,choice){
 if(!diff||!choice)return true
 const detail=diff.byKey.get(key)
 if(choice==='changed')return detail.kind!=='same'
 return choice==='linked'?detail.refs.length>0:detail.kind===choice
}
