import {versePair} from './verseCatalog.js'
import {digitRows,digitGroups} from './verseDigits.js'
import {lookTitles} from './courseLook.js'
import {wristGlosses} from './wristGuide.js'
import {simplifiedCommand} from './chineseScript.js'

const clean=s=>simplifiedCommand(s.normalize('NFKC').toLowerCase()).replace(/[\s，。？！,.?!“”「」’]/gu,'').replace(/^请问/,'')
let index
function directory(){
 const map=new Map(),terms=new Map()
 function term(q,row){
   const k=clean(q)
   if(!terms.has(k))terms.set(k,new Map())
   terms.get(k).set(row.key+'/'+row.gloss,{...row,choose:true,also:true})
 }
 const langs=['zh-CN','zh-Hant','en']
 for(const key of Object.keys(digitGroups).map(Number)){
 const digits=langs.map(lang=>digitRows(lang,key))
 digits[0].forEach(({question},gloss)=>{
   const entry={kind:'verse',key,gloss,title:question,english:digits[2][gloss].question,detail:versePair(key,'zh-CN').title+' · 读词',enDetail:versePair(key,'en').title+' · Word guide',section:'漫游'}
   for(const rows of digits){add(rows[gloss].question,entry);term(rows[gloss].term,entry)}
   if(key===3)for(const q of gloss?['銳眥','锐眦','outer corner']:['內眥','内眦','inner corner'])add(q,entry)
   if(key===2){
     const names=[
       ['足大指','足的大指','大指是脚趾吗','腳的大指','脚的大指','big toe','大脚趾'],
       ['手小指','手的小指','手上的小指','little finger'],
       ['手大指','手的大指','手上的大指','手的大拇指','hand thumb']
     ]
     for(const q of names[gloss])term(q,entry)
     if(gloss!==1)for(const q of ['大指是手指还是脚趾','大指是拇指还是大脚趾','为什么两句都写大指','两个大指','两句里的大指有什么不同','thumb or big toe','why do both say 大指'])term(q,entry)
   }
 })
 }
 const glosses=langs.map(wristGlosses),lessons=langs.map(lookTitles)
 function add(q,row){map.set(clean(q),row)}
 glosses[0].forEach(({question},gloss)=>{
   const entry={kind:'verse',key:0,gloss,title:question,english:glosses[2][gloss].question,detail:'腕后两句 · 词解',enDetail:'Wrist · Word guide',section:'漫游'}
   for(const rows of glosses){add(rows[gloss].question,entry);term(rows[gloss].term,entry)}
   if(gloss===3)for(const q of ['手腕为什么有两条线','肺经为什么画到两指','为什么有两条线','这里为什么分开','为什么一条到拇指一条到食指'])add(q,entry)
   if(gloss===5||gloss===6){
     const aliases=gloss===5?['表里','表裏','表裡','interior and exterior']:['中焦','middle jiao']
     for(const term of aliases)add(term,{...entry,choose:true,also:true})
   }
   if(gloss===4||gloss===5)add(glosses[2][gloss].term,entry)
 })
 lessons[0].forEach(({question,key,step},i)=>{
   const entry={kind:'course',key,step,look:true,title:question,english:lessons[2][i].question,section:key==='wrist-bridge'?'漫游':'人体',
     detail:'看图答一问 · 第 '+(step+1)+' 幅',enDetail:'Look and compare · Step '+(step+1)}
   for(const rows of lessons)add(rows[i].question,entry)
 })
 return {map,terms}
}
export function questionEntries(raw,section){
 if(!raw||raw.length>96)return []
 const {map,terms}=index??=directory()
 const key=clean(raw),row=map.get(key)
 if(terms.has(key)&&['全部','漫游'].includes(section)){
   const list=[...terms.get(key).values()].sort((a,b)=>a.key-b.key)
   return list.map(r=>({...r,culture:true,rank:key==='列缺'?1:-2}))
 }
 if(!row||section!=='全部'&&section!==row.section)return []
 const entry={...row,culture:true,rank:-2}
 if(row.key!=='wrist-bridge')return [entry]
 return ['L','R'].map(side=>({...entry,side,choose:true,reverse:false,
   detail:row.detail+(side==='L'?' · 左侧':' · 右侧'),enDetail:row.enDetail+(side==='L'?' · Left':' · Right')}))
}
