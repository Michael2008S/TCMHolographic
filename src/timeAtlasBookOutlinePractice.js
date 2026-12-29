import {figure,row,compare,text,line} from './timeAtlasStudyKit.js'
import {pairs} from './timeAtlasStudyReasoning.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// This is literal reading of classroom labels. Do not infer a missing term,
// a diagnosis, or an overall category by voting across the other columns.
const terms=['表虚','里热','表寒','里实','虚寒','实热','阴','阳']
const contexts=['同次不同项','后一次记录','同一单选格','时点未记']
const results=[
 ['只用甲','乙栏没给词。甲没有填写的地方也照旧留空。'],
 ['分项并列','同一时点的两个不同项目允许并排保留，各自标清归属。'],
 ['同格同字','两次填写是同一个字，这一格的内容没有增加。'],
 ['补上空格','这一格原来空着，新增的是乙提供的一个字。'],
 ['分时保留','乙属于另一次，不能回填甲当时的记录或据此断言发生转化。'],
 ['标记冲突','同一时点的同一单选格写了相反的字，先查记录，不能任选一边。'],
 ['先问时点','乙有没有和甲发生在同一次尚不清楚，先分开放。']
]
const needed=['需要乙栏确实未添字。','需要同次且是不同项目。','需要原格已有同一个字。','需要原格为空且乙补在同一格。','要有明确的先后。','需要同一单选格出现不同的字。','只有时间关系不明才先问时点。']
const code=({extra:e,scope})=>e?1+(e-1)*4+scope:0
function problem(s){
 const {term:t,axis:i,extra:e,scope,first,second}=s
 const term=terms[t],words=pairs.map(([,,x,y])=>term.includes(x)?x:term.includes(y)?y:'')
 const [label,kind,x,y]=pairs[i],old=words[i]
 const value=['',x,y][e]
 const outcome=!e?0:scope!==2?[1,4,0,6][scope]:!old?3:value===old?2:5
 const [seed]=positions(4*t+i),seed2=positions((4*t+i)*9+code(s))[1]
 const options=[x,y,'未交代']
 const q1=ask('只看甲，'+kind+'栏填什么',seed,...[old||'未交代',...options.filter(k=>k!==(old||'未交代'))].map(k=>
   [k,k==='未交代'?old?'这里有明确的字，不能跳过。':'甲没有给出'+label+'这一对中的任何一个字。':
     term.includes(k)?'甲写了「'+k+'」，只放在'+kind+'栏。':'甲的用词里找不到这个字。']))
 const wrong=j=>[results[j][0],needed[j]]
 const q2=ask('乙和甲怎样放在一起',seed2,results[outcome],wrong([3,5,5,1,1,1,4][outcome]),wrong([4,4,4,4,5,2,1][outcome]))
 const detail=e?'「'+value+'」 · '+contexts[scope]:'没有补充'
 const summary=results[outcome][1]
 const missed=words.filter(t=>!t).length
 return {focus:term+' · '+kind,subject:'八纲用词',questions:[q1,q2],
   controls:row('甲卡 · 选一个课堂术语','term',terms,t,4)+row('换一栏重读','axis',pairs.map(p=>'辨'+p[0]),i,4)+
     row('乙卡 · 加一个字','extra',['不加',x,y],e,3)+(e?row('乙与甲在记录上的位置','scope',contexts,scope,2):''),
   instruction:'只按字面拆开「'+term+'」。再看乙是不是同一次、同一个项目。练习中的单选格只允许一个字，这是整理卡片的规则。',
   before:'每栏只收明确给出的字。乙栏另列，换乙的时点会保留甲的选择。',
   diagram:done=>{
     const one=done?old||'未交代':q1.choices[first]?.[0]||'？'
     const two=done?results[outcome][0]:q2.choices[second]?.[0]||'待核'
     const cells=pairs.map(([name,subject],j)=>{
       const xx=40+j*80,color=i===j?gold:mint
       return text(xx,20,subject,color)+tag(xx,55,j===i?one:done?words[j]||'—':'·',color,72,13)+text(xx,90,name,blue,13)
     }).join('')
     const stage=done?pairs.map(([,key],j)=>key+'栏'+(words[j]||'未交代')).join('，'):kind+'栏'+one
     return compare('甲卡',term,'乙卡',detail)+figure('甲的'+stage+'，乙的处理为'+two,145,cells+
       line(20,110,300,110,ink)+text(160,128,'乙 · '+two,mint,14))
   },
   after:'横线表示甲未写这一栏。'+summary+'四栏都是术语练习，不用多数表决补出阴阳。',
   basis:['AR6ZJMPJ','AR4FE7LU','ARXGV22U'],cards:['PAR6ZJMPJ','PBRCXUXAP'],
   rows:[['Q11',5,'旁读 · 合参的要求'],['R38',1,'旁读 · 逐项比较']],
   links:[reading('看'+label+'这一对',23,{tab:1,pair:i}),
     reading('换例 · 同次与先后',118,{tab:0,moment:e&&scope===1?1:e&&scope===3?2:0}),
     reading('换例 · 病位和病性',40,{tab:0,site:Number(i===1),nature:Number(i===2)})],
   quiz:['只看「'+term+'」，四栏里还有几栏没有明说？',['都写了','一栏','两栏','三栏'],missed,
     '本题只提到'+pairs.filter((_,j)=>words[j]).map(p=>p[1]).join('、')+'。不明说的部分不补。']}
}

export const outlinePractice=practice(142,{term:0,axis:2,extra:0,scope:0},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const j=((s.term*4+s.axis)*9+code(s)+47)%288,r=j%9
   Object.assign(s,{term:Math.floor(j/36),axis:Math.floor(j/9)%4,extra:r?1+Math.floor((r-1)/4):0,scope:r?(r-1)%4:0})
   return
 }
 if(!['term','axis','extra','scope'].includes(k)||s[k]===n)return false
 s[k]=n
 if(k==='axis'){s.extra=0;s.scope=0}
 if(k==='extra'&&!n)s.scope=0
 if(k==='extra'||k==='scope')return 'second'
},'条件练习')
