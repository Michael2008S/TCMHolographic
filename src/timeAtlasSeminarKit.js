import {row,group,pick,compare} from './timeAtlasStudyKit.js'

export const gold='#ffda91',mint='#8de5cf',ink='#50877f',rose='#efacaa',blue='#9ecdef'
export const reading=(label,version,selection={},why='')=>({label,version,selection,why})
export function across(list){
 const links=list.filter(Boolean)
 return {links,related:links.length?group('带着问题继续读',links.map((t,i)=>pick('related',i,t.label+' ↗')).join('')):''}
}
export const original=(id,index,label)=>({id,index,label})
export const cite=bids=>[...new Set(bids.map(b=>b[0]==='A'?'Ⅰ '+Number(b.slice(1).split('.')[0]):'Ⅱ '+Number(b.slice(1).split('.')[0])))].join('、')
// Include the authorship of the *relationship* rather than a single label
// for the whole screen. Segments refer to this edition of the local corpus.
export function evidence(item,index){
 const r=item.rows[index]
 return compare(r.kind||'编者对读',r.from+' · '+r.verb,r.to,r.note||'按本行的上下文理解')+
  '<small class="studyWitness">'+item.id+'　'+r.bids.join('、')+'</small>'
}
export const tabs=(labels,i)=>row('换读法','tab',labels,i,labels.length>3?2:labels.length)
