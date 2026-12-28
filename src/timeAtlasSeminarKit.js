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

// 每次只列当前问题所据的段，另列可供扩读的本机卡。卡号不是段号。
// 所有控件值均为数字，便于沿用研习课的历史、原位返回与键盘焦点。
export function workshop(version,initial,cards,pages,change){
 const labels=pages.map(([label])=>label)
 return {version,initial:{tab:0,...initial},change,
  render(s,c){
   const v=pages[s.tab][1](s,c)
   const bids=[...new Set(v.bids.split(' ').filter(Boolean))]
   const refs=cite(bids)+' · '+bids.join('、')+(v.refs?'　'+v.refs:'')
   return {...v,controls:tabs(labels,s.tab)+(v.controls||''),bids,refs,cards:cards.split(' '),
    ...across(v.links||[])}
  }}
}
