import {bridgeLesson} from './bridgeLesson.js'

// Resolve by source rather than assuming that a number is a slide index.
export function anchorEntries(query,current){
 const match=/^(?:GRAPH\/)?(G\d+|R0[345])$/i.exec(query.trim())
 const ray=/^wrist-([LR])-[0-3]$/i.exec(query.trim())
 if(!match&&!ray)return []
 const anchor=ray?'wrist-'+ray[1].toUpperCase()+query.trim().slice(-2):match[1].toUpperCase()
 const active=current?.lesson?.id==='wrist-bridge'?current.lesson:null
 const choices=active?[[active.side,active.reverse]]:[[ 'L',false ],['R',false],['L',true],['R',true]]
 const entries=[]
 for(const [side,reverse] of choices){
   if(ray&&ray[1].toUpperCase()!==side)continue
   const l=active||bridgeLesson(side,'zh-CN',reverse)
   const step=l.steps.findIndex(s=>ray?!!s.quote:s.reviews.some(([,ref])=>ref==='graph/'+anchor))
   if(step<0)continue
   const label=lang=>bridgeLesson(side,lang,reverse).steps[step].label
   const hand=side==='L'?'左腕':'右腕',order=reverse?'反读':'正读'
   const detail=hand+' · '+order+' · 第 '+(step+1)+' 幅'
   const enDetail=(side==='L'?'Left':'Right')+' · '+(reverse?'Reverse':'Forward')+' · '+(step+1)
   entries.push({kind:'course',key:l.id,anchor,step,side,reverse,choose:!active,culture:true,rank:-2,section:'漫游',
     title:anchor+' · '+label('zh-CN'),english:anchor+' · '+label('en'),detail,enDetail,...(active?{lesson:active}:{})})
 }
 return entries
}
