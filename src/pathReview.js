import {namedPair,nodes,pathBetween,relationTokens,sources} from './graph.js'
import {anchorOf,pathAnchor,sideAt,sideForNetwork} from './graphSide.js'
import {readingPath} from './relationPath.js'
import {endpointPlace,routeName} from './networkPaths.js'

// A graph walk is evidence to inspect, not a ready-made lecture. Resolve
// both catalogue names first and retain each edge in its original direction.
export function pathReview(request,state){
 if(!request||request.specific)return
 const via=request.subject.match(/^从(.+?)到(.+?)(?:的)?(?:关系链|关联路径|两步对读)$/)
 if(!request.linked&&!via&&request.subject!==request.text)return
 const parts=via?via.slice(1):relationTokens(request.text)
 const current=pathAnchor(state?.path)
 // Resolve pronouns in the conversation first. The visible marker can be
 // unrelated to the subject of the last question (e.g. after a tour).
 const pair=namedPair(parts)
 if(!pair)return
 const {id,end}=pair
 if(![id,end].every(k=>['经穴','经脉','脏腑'].includes(nodes.get(k).type))||readingPath(id,end))return
 const list=pathBetween(id,end)
 if(!list.length||list.some(e=>!sources[e.source]?.locator||!sources[e.source]?.url?.startsWith('https://')))return
 const side=pair.side||sideForNetwork(current,id,end)
 const anchor={id:anchorOf(id,end),side}
 const title=routeName({from:id,to:end,side})
 return {id,end,list,anchor,text:title+'。已找到 '+list.length+' 条依据，暂没有整段讲解。请分别定位或查阅原文。'}
}
export function reviewPanel(review,locate,view){
 const {id,end,list,anchor}=review
 const section=document.createElement('section')
 section.className='pathReview'
 const add=(tag,text,action)=>{
   const el=document.createElement(tag)
   el.textContent=text
   if(action){el.type='button';el.onclick=action}
   section.append(el)
   return el
 }
 add('small','按资料原方向列出，间接关系不表示人体连接或因果。内容待专业复核。')
 for(const key of [id,end]){
   const n=nodes.get(key)
   const place=({L:'左侧',R:'右侧',M:'正中'})[endpointPlace(anchor,key)]||''
   const label=n.type==='脏腑'?'查看'+n.name+'相关经脉':'定位'+place+n.name+(n.type==='经穴'?' '+key:'')
   add('button',label,()=>locate(key,sideAt(anchor,key))).dataset.locate=key
 }
 add('button','查看关系图',()=>view(id,end,false,anchor.side))
 for(const e of list){
   const source=sources[e.source]
   const line=add('p',e.id+'　'+nodes.get(e.from).name+' · '+e.relation+' → '+nodes.get(e.to).name)
   line.dataset.evidence=e.id
   if(e.context)add('small',e.context)
   const link=add('a','查阅原文 · '+source.locator+' ↗')
   link.href=source.url;link.target='_blank';link.rel='noreferrer'
 }
 return section
}
