import {readings} from './readings.js'
import {sourceEdition} from './readingEdition.js'
import {word} from './timeWords.js'

export function sourceContext(row){
 const {lang,url,quote,ref,previous}=row
 const w=(a,b)=>word(a,b,lang)
 const fragment=decodeURIComponent(new URL(url).hash.slice(1))
 const heading=fragment.startsWith(':~:text=')?fragment.slice(8).split(',')[0]:fragment
 const passage=readings.find(r=>r.heading===heading&&r.line===quote)
 const locator=passage?[heading,w('段内第 ','Character ')+passage.start+w(' 字起（计标点）',' including punctuation')]:
   [heading,ref,quote]
 const basis=previous?w('沿用原文与链接，白话补充编者参照','Unchanged passage and link. The gloss identifies editorial landmarks.'):
   w('据在线整理稿选录，按段名和原句定位，底本待校','Online transcription. Locate by heading and phrase. Textual review pending.')
 return {locator:locator.join(' · '),basis,header:[row.id,row.revision,row.edition,lang,previous&&'← '+previous].filter(Boolean).join(' · ')}
}

export function changesBetween(a,b){
 if(!a||!b||a.lang!==b.lang||a.id===b.id||!(a.previous===b.id||b.previous===a.id))throw Error('请核对校订链')
 return ['quote','plain','url','ref'].filter(k=>a[k]!==b[k]).map(field=>({field,from:a[field],to:b[field]}))
}
export function revisedCopy(draft,index,next,lang,id,catalog=sourceEdition(lang)){
 const copy=structuredClone(draft),shot=copy.data.scenes[index]
 const from=catalog.find(r=>r.id===shot.citation),to=catalog.find(r=>r.id===next)
 const changes=changesBetween(from,to)
 if(!changes.length||!id||id===draft.id)throw Error('请另存为新副本')
 copy.id=id
 shot.citation=to.id
 if(shot.key.startsWith('reading:'))shot.key='reading:'+next
 if(changes.some(r=>r.field==='plain'||r.field==='quote'))delete shot.paraphrase
 return copy
}
