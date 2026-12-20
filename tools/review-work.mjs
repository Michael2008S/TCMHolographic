// Work lists help a reviewer route questions. They grant no approval, and
// the shipping gates never read a note or a progress filter.
export const domains={rights:'授权与分发范围',medical:'医学与科普内容',spatial:'空间与配准'}
export function reviewers(key,fields=[]){
 if(fields.length){
   if(fields.some(k=>!Object.hasOwn(domains,k)))throw Error('未知复核分工 '+key)
   return [...new Set(fields)]
 }
 const [area,id]=key.split('/')
 if(area==='signoff')return id==='digest'?Object.keys(domains):[id]
 if(area==='route')return ['medical','spatial','rights']
 if(area==='graph'||area==='lung'||area==='card')return ['medical','rights']
 if(area==='slide'||area==='question')return ['medical']
 throw Error('复核分工未登记 '+key)
}
export const domainText=row=>row.roles.map(k=>domains[k]).join('、')
export const openRefs=(row,index)=>row.refs.map(id=>'graph/'+id).filter(key=>!index.get(key)?.ready)
export function evidenceGap(note){
 if(!note)return '尚未记录'
 const missing=[]
 if(!note.basis.trim())missing.push('依据')
 if(!note.comment.trim())missing.push('意见')
 return missing.length?'待补'+missing.join('和'):''
}
export function progressMatches(row,notes,choice,index){
 const n=notes.get(row.key)
 switch(choice){
  case '':return true
  case 'marked':return !!n
  case 'empty':return !n
  case 'evidence':return !!n&&!!evidenceGap(n)
  case 'handoff':return n?.stage==='check'&&!evidenceGap(n)
  case 'reference':return !!openRefs(row,index).length
  default:return n?.stage===choice
 }
}
export function nextEntry(visible,current,order){
 if(!visible.length)return null
 const i=current?order.get(current.key):-1
 const next=visible.find(row=>order.get(row.key)>i)||visible[0]
 return next===current?null:next
}
export function noteSubset(visible,notes){
 return new Map(visible.filter(r=>notes.has(r.key)).map(r=>[r.key,notes.get(r.key)]))
}
