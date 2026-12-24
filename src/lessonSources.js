import {textEdition} from './readingEdition.js'
import {versePair} from './verseCatalog.js'
import {readingLink} from './readings.js'
import {seasonReading,seasonSource,termWords} from './seasonCulture.js'

import {inquiry} from './cultureLinks.js'
const pairs=new Map(),catalogues=new Map()
function pairSources(lang){
 if(pairs.has(lang))return pairs.get(lang)
 const result= ['心','脾','肺','肝','肾','心包'].flatMap(node=>{
   const {id,lines}=inquiry(node,lang)
   return lines.map((l,i)=>({id:id.toLowerCase()+i,ref:'《灵枢·经脉第十》 · '+l.name+' · '+l.channel,quote:l.line,plain:l.plain,url:l.source,channel:l.channel}))
 })
 pairs.set(lang,result)
 return result
}
export function pairedCitation(pair,channel,lang){
 const row=pairSources(lang).find(r=>r.id.slice(0,-1)===pair.toLowerCase()&&r.channel===channel)
 if(!row)throw Error('请核对经脉与关系')
 return row.id
}

// A cross-reading can be intentional. Offer a preview and never mutate the original.
export function citationRepairs(pack,lang){
 const rows=pairSources(lang)
 return pack.data.scenes.flatMap(({key,citation},index)=>{
   const from=rows.find(r=>r.id===citation)
   const to=from&&rows.find(r=>r.id.slice(0,-1)===citation.slice(0,-1)&&key.replace(/:[LR]$/,'')==='route:'+r.channel)
   return to&&to!==from?[{index,from,to}]:[]
 })
}
import {circadian} from './circadian.js'
import {hourWords,hourSource,scienceWords} from './timeWords.js'
import {hours,hourReading} from './hours.js'
import {word} from './timeWords.js'

// Labels describe editorial use, never anatomical correspondence.
export function citationRelation({key='',citation},lang='zh-CN'){
 if(key==='reading:'+citation)return word('文字对读 · 无空间定位','Reading only · No model location',lang)
 if(!citation)return ''
 const w=(a,b)=>word(a,b,lang)
 if(citation[0]==='h'&&key.split(':')[1]===hours[+citation.slice(1)]?.id&&key.startsWith('route:'))
   return w('原文写经脉，时辰配属另据传统资料。现代昼夜节律单独阅读。','Passage about a channel. Traditional time pairings and circadian research are separate.')
 if(citation[0]==='g'&&key.replace(/:[LR]$/,'')==='route:'+pairSources(lang).find(r=>r.id===citation)?.channel)
   return w('同经对读 · 表里另据关系资料','Same channel · pairing from separate records')
 if(citation[0]==='s'&&key.startsWith('topic:term.')&&Math.floor(Number(key.split('.')[1])/6)===Number(citation[1]))
   return w('相关季节段首 · 非节气专文','Related season opening · not a term-specific passage')
 if(citation[0]==='s'&&key.startsWith('topic:season.'+citation[1]+'.'))
   return w('同季段首 · 人体任务由编者另选','Same season · model task selected separately')
 if((citation==='w0'&&/^(point:LU1[01]|fork:LU.hands):[LR]$/.test(key))||
    (citation==='w1'&&/^(fork:LU.hands|belongs:G83):[LR]$/.test(key)))
   return w('指端对读 · 标记为编者参照','Finger reading · editorial landmarks')
 return w('作者联想 · 原文未给出此镜的对应依据','Author association · no direct match established')
}

// Only local identifiers travel with a draft. Resolve quotations at display time.
export function lessonSources(lang='zh-CN'){
 if(catalogues.has(lang))return catalogues.get(lang)
 const wrist=versePair(0,lang).lines.map(({reading:r,plain},i)=>({
   id:'w'+i,ref:'《灵枢·经脉第十》 · '+r.heading+' · '+r.start,quote:r.line,plain,url:readingLink(r)
 }))
 const texts=Object.values(textEdition(lang))
 const periods=hours.map((h,i)=>{
   const row=hourWords(h,lang),r=hourReading(h.id)
   return {id:'h'+i,ref:row.label+' '+h.span+' · 《灵枢·经脉》 · '+r.heading,quote:r.line,plain:row.guide,url:readingLink(r)}
 })
 const result=wrist.concat(pairSources(lang),[0,1,2,3].map(i=>{
   const {quote,ref,gloss}=seasonReading(i,lang).entries[0]
   return {id:'s'+i,quote,ref,plain:gloss,url:seasonSource}
 }),texts,periods).map(row=>Object.freeze({...row,revision:row.revision||'4.31 / 1'}))
 catalogues.set(lang,Object.freeze(result))
 return result
}
export function citationFor(scene,lang){
 if(!scene.citation)return
 const row=lessonSources(lang).find(r=>r.id===scene.citation)
 if(!row)throw Error('引用已失效')
 return {...row,relation:citationRelation(scene,lang),adapted:!!scene.paraphrase,plain:scene.paraphrase||row.plain}
}

export function timeEvidence(scene,lang){
 const w=(cn,en)=>word(cn,en,lang)
 const term=/^topic:term\.(\d+)\.\d+$/.exec(scene.key)
 if(term&&Number(term[1])<24){
   const row=termWords(+term[1],lang)
   return [{label:w('编者观察','Editorial observation'),text:row.prompt}]
 }
 const m=/^h(\d+)$/.exec(scene.citation)
 if(!m||!hours[+m[1]])return []
 const i=+m[1],s=scienceWords(circadian[i],i,lang)
 return [
   {label:w('传统时辰配属资料','Traditional period source'),text:hourWords(hours[i],lang).label,url:hourSource},
   {label:w('独立阅读 · 昼夜节律，与时辰配属无对应关系。','Independent circadian reading. No equivalence with the traditional period. ')+s.title,text:s.text,url:s.source.url,source:s.source.name}
 ]
}
export function appendTimeEvidence(host,scene,lang){
 for(const {label,text,url,source} of timeEvidence(scene,lang)){
   const p=document.createElement('p')
   p.textContent=label+' · '+text+' '
   if(url){
     const a=document.createElement('a')
     a.href=url;a.textContent=(source||label)+' ↗';a.target='_blank';a.rel='noreferrer'
     p.append(a)
   }
   host.append(p)
 }
}
