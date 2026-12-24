import {sourceEdition} from './readingEdition.js'
import {termWords} from './seasonCulture.js'

const pairSources=lang=>sourceEdition(lang).filter(r=>r.channel)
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
import {hours} from './hours.js'
import {word} from './timeWords.js'

// Labels describe editorial use, never anatomical correspondence.
export function citationRelation({key='',citation},lang='zh-CN'){
 if(key==='reading:'+citation)return word('文字对读 · 无空间定位','Reading only · No model location',lang)
 if(!citation)return ''
 const w=(a,b)=>word(a,b,lang)
 const route=/^route:(SP|SI|LU):([LR])$/.exec(key)
 if(route&&({t1d0:'SP',t1d1:'SI',t1d2:'LU'})[citation]===route[1])
   return route[1]+' · '+(route[2]==='L'?w('左侧','Left'):w('右侧','Right'))+' · '+w('同经对读，侧别与画面标记由编者选取，原文未指定。','Same channel. Side and landmarks are editorial choices.')
 if(citation[0]==='h'&&key.split(':')[1]===hours[+citation.slice(1)]?.id&&key.startsWith('route:'))
   return w('原文写经脉，时辰配属另据传统资料。现代昼夜节律单独阅读。','Passage about a channel. Traditional time pairings and circadian research are separate.')
 if(citation[0]==='g'&&key.replace(/:[LR]$/,'')==='route:'+pairSources(lang).find(r=>r.id===citation)?.channel)
   return w('同经对读 · 表里另据关系资料','Same channel · pairing from separate records')
 if(citation[0]==='s'&&key.startsWith('topic:term.')&&Math.floor(Number(key.split('.')[1])/6)===Number(citation[1]))
   return w('相关季节段首 · 非节气专文','Related season opening · not a term-specific passage')
 if(citation[0]==='s'&&key.startsWith('topic:season.'+citation[1]+'.'))
   return w('同季段首 · 人体任务由编者另选','Same season · model task selected separately')
 if(((citation==='w0'||citation==='w0b')&&/^(point:LU1[01]|fork:LU.hands):[LR]$/.test(key))||
    (citation==='w1'&&/^(fork:LU.hands|belongs:G83):[LR]$/.test(key)))
   return w('指端对读 · 标记为编者参照','Finger reading · editorial landmarks')
 return w('作者联想 · 原文未给出此镜的对应依据','Author association · no direct match established')
}

export const lessonSources=sourceEdition
export function citationFor(scene,lang,scenes){
 if(!scene.citation)return
 const row=lessonSources(lang).find(r=>r.id===scene.citation)
 if(!row)throw Error('引用已失效')
 const contextual=row.id==='t1d2'&&scenes&&!['t1d0','t1d1'].every(id=>scenes.some(s=>s.citation===id))
 const plain=contextual?row.plain.replace(/把三句[并並]列.*$|Comparing these three excerpts.*$/,'').trim():row.plain
 return {...row,relation:citationRelation(scene,lang),adapted:!!scene.paraphrase,plain:scene.paraphrase||plain}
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

export function noteLabel(scene,lang){
 return scene.own?word('作者复述','Author retelling',lang):word('旧稿说明 · 来源待确认','Legacy note · origin unconfirmed',lang)
}
// Derived only from known catalogue identifiers. The author cannot provide
// editorial text through a file. These explanations survive a public copy.
export function editorialGuide(scene,lang){
 const w=(c,e)=>word(c,e,lang)
 if(scene.key.startsWith('fork:LU.hands'))return w('金色到大指，青色向次指。颜色与路线是编者示意。','Gold leads to the thumb, teal to the index finger. Colours and traces are editorial.')
 if(/^(belongs:G(78|83)|point:LU1[01])(:|$)/.test(scene.key))return w('穴位是编者选取的参照，请对读原来的身体区域。','Point markers are editorial landmarks. Compare with the region in the text.')
 if(/^(relation|chain):G(22|25|28|31|34|37)$/.test(scene.key))return w('表里另查关系资料。画面不表示实体直接相连。','Check the pairing record separately. The image implies no physical connection.')
 if(scene.key.startsWith('topic:term.'))return w('节气与季节段首分读。画面是编者另选的观察任务。','The image is an editorial exercise alongside a seasonal opening.')
 if(scene.key.startsWith('topic:season.'))return w('本镜人体观察由编者另选。','The body observation is editorial.')
 if(scene.citation?.startsWith('g'))return w('从段名辨认经脉，再读这句话的方向。','Read the heading for the channel, then follow the wording.')
 return ''
}
