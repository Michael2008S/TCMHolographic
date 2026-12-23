import {versePair} from './verseCatalog.js'
import {readingLink} from './readings.js'
import {seasonReading,seasonSource} from './seasonCulture.js'

import {word} from './timeWords.js'

// Labels describe editorial use, never anatomical correspondence.
export function citationRelation({key='',citation},lang='zh-CN'){
 if(!citation)return ''
 const w=(a,b)=>word(a,b,lang)
 if(citation[0]==='s'&&key.startsWith('topic:season.'+citation[1]+'.'))
   return w('同季段首 · 人体任务由编者另选','Same season · model task selected separately')
 if((citation==='w0'&&/^(point:LU1[01]|fork:LU.hands):[LR]$/.test(key))||
    (citation==='w1'&&/^(fork:LU.hands|belongs:G83):[LR]$/.test(key)))
   return w('指端对读 · 标记为编者参照','Finger reading · editorial landmarks')
 return w('作者联想 · 原文未给出此镜的对应依据','Author association · no direct match established')
}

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
 return {...row,relation:citationRelation(scene,lang),adapted:!!scene.paraphrase,plain:scene.paraphrase||row.plain}
}
