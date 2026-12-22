import {digitRows} from './verseDigits.js'
import {lookTitles} from './courseLook.js'
import {wristGlosses} from './wristGuide.js'
import {simplifiedCommand} from './chineseScript.js'

const clean=s=>simplifiedCommand(s.normalize('NFKC').toLowerCase()).replace(/[\s，。？！,.?!“”「」’]/gu,'').replace(/^请问/,'')
let index
function directory(){
 const map=new Map()
 const langs=['zh-CN','zh-Hant','en']
 const digits=langs.map(digitRows)
 digits[0].forEach(({question},gloss)=>{
   const entry={kind:'verse',key:2,gloss,title:question,english:digits[2][gloss].question,detail:'手还是足 · 读段名',enDetail:'Hand or foot · Heading',section:'漫游'}
   for(const rows of digits)add(rows[gloss].question,entry)
   if(!gloss)for(const q of ['大指是脚趾吗','大指是手指还是脚趾','大指是拇指还是大脚趾'])add(q,entry)
 })
 const glosses=langs.map(wristGlosses),lessons=langs.map(lookTitles)
 function add(q,row){map.set(clean(q),row)}
 glosses[0].forEach(({question},gloss)=>{
   const entry={kind:'verse',key:0,gloss,title:question,english:glosses[2][gloss].question,detail:'腕后两句 · 词解',enDetail:'Wrist · Word guide',section:'漫游'}
   for(const rows of glosses)add(rows[gloss].question,entry)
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
 return map
}
export function questionEntries(raw,section){
 if(!raw||raw.length>96)return []
 const row=(index??=directory()).get(clean(raw))
 if(!row||section!=='全部'&&section!==row.section)return []
 const entry={...row,culture:true,rank:-2}
 if(row.key!=='wrist-bridge')return [entry]
 return ['L','R'].map(side=>({...entry,side,choose:true,reverse:false,
   detail:row.detail+(side==='L'?' · 左侧':' · 右侧'),enDetail:row.enDetail+(side==='L'?' · Left':' · Right')}))
}
