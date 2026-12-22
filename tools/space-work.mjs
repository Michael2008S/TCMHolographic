// A complete offline worksheet, including the reasons for unreviewed rows.
// Only the disposition and an optional plain note are editable.
export const actions={pending:'保留原位待核',source:'复查原件与归属',position:'复查配准和角度',rework:'建议另作修订',retain:'建议保留并说明'}
const invalid=()=>{throw Error('空间复查表的版本、项目或说明不符')}
const plain=v=>v&&typeof v==='object'&&!Array.isArray(v)
const same=(a,b)=>plain(a)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>Object.hasOwn(a,k))
export function blankSpace(data){
 const {build,digest,version,stamp}=data
 return {format:'guanluo-space/1',build,digest,version,stamp,items:data.rows.map(row=>({
   key:row.key,title:row.title,
   source:row.kind==='lung'?[row.code,row.shell,'OBJ '+row.branchFace.face,'配准面 '+row.shellFace.face,
     '三轴 '+row.axis.toFixed(2),'十三向 '+row.worst.toFixed(2),'方向 '+row.vector.join(',')].join(' · '):
     [...row.pieces.map(p=>p.id+' '+p.name+(p.raw?' 原始 '+p.raw.face:' 原始未取值')+(p.current?' 简化 '+p.current.face:'')),
       '相机方向 '+row.direction.map(n=>n.toFixed(6)).join(',')].join(' · '),
   reason:row.reason,action:'pending',note:''
 }))}
}
export function checkedSpace(value,data){
 const out=blankSpace(data)
 if(!same(value,out)||!Array.isArray(value.items)||value.items.length!==out.items.length)invalid()
 for(const key of Object.keys(out))if(key!=='items'&&value[key]!==out[key])invalid()
 for(const [i,record] of out.items.entries()){
   const row=value.items[i]
   if(!same(row,record)||['key','title','source','reason'].some(k=>row[k]!==record[k])||
     typeof row.action!=='string'||!Object.hasOwn(actions,row.action)||typeof row.note!=='string'||
     row.note.length>240||/[\u0000-\u0008\u000b-\u001f\u007f]/.test(row.note))invalid()
   record.action=row.action;record.note=row.note
 }
 return out
}
