import {versePair} from './verseCatalog.js'
import {readingLink} from './readings.js'
import {seasonReading,seasonSource} from './seasonCulture.js'

// Only local identifiers travel with a draft. Resolve quotations at display time.
export function lessonSources(lang='zh-CN'){
 const wrist=versePair(0,lang).lines.map(({reading:r,plain},i)=>({
   id:'w'+i,ref:'《灵枢·经脉第十》 · '+r.heading+' · '+r.start,quote:r.line,plain,url:readingLink(r)
 }))
 return wrist.concat([0,1,2,3].map(i=>{
   const {quote,ref,gloss}=seasonReading(i,lang).entries[0]
   return {id:'s'+i,quote,ref,plain:gloss,url:seasonSource}
 }))
}
export function citationFor(scene,lang){
 if(!scene.citation)return
 const row=lessonSources(lang).find(r=>r.id===scene.citation)
 if(!row)throw Error('引用已失效')
 return {...row,adapted:!!scene.paraphrase,plain:scene.paraphrase||row.plain}
}
