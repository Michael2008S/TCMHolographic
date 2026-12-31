import {row,figure,compare,text,line,circle} from './timeAtlasStudyKit.js'
import {blue,mint,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// Direct cards carry the specific interpretation. Teacher links below
// compare related classroom examples and never stand in for a hidden cue.
const layers=[
 {name:'所依',label:'体取阴',hint:'本题只看血的贮藏与濡养怎样给活动以支持。',why:'按这套体用说法，所藏、所养是谈体的一面。',
   card:'PBRRA8NJN',ids:['BRRA8NJN','BRCS6NJ3'],teacher:['F02',0,'旁读 · 藏血'],link:reading('分读藏血',13,{organ:0,part:0,role:1})},
 {name:'作用',label:'用取阳',hint:'把升发和调畅气机合在一起，问功能怎样展开。',why:'从活动的一面读用。调畅比单指向上更宽。',
   card:'PARHLPFYT',ids:['ARHLPFYT','ARSZL654'],teacher:['F01',0,'旁读 · 疏泄'],link:reading('比较两种升',46,{tab:0,subject:0,swap:0})},
 {name:'刚柔',label:'刚柔兼看',hint:'一处说容易发动，另一处提醒偏态下才格外突出。能用偏态包住平常吗？',why:'这一说法对单讲刚有所保留。讨论平常的状态还要顾及柔的一面。',
   card:'PBRBE6UCU',ids:['BRW3ZGHA','BR4HTSUB'],teacher:['M1',1,'旁读 · 取刚的一面'],link:reading('换看曲与直',75,{tab:1,curve:0})},
 {name:'所宜',label:'宜条达',hint:'先把枝叶能否舒展开来当作比喻，再问哪种状态合宜。',why:'在所宜这一问中借舒展说明畅达。比喻不能单独证明实际功能。',
   card:'PBRE6PBP9',ids:['BRMGS6M6','BR32F2EH'],teacher:['F01',2,'旁读 · 条达'],link:reading('换一个树的特征',26,{tab:2,trait:2})}
]
const pairs=[[0,1],[2,3],[0,2],[1,3],[1,2],[0,3]]
const names=pairs.map(([a,b])=>layers[a].name+'与'+layers[b].name)
const missed=['暂留空','只按目前展开的卡判断，撤下依据时暂不填这一格。']
function problem(s){
 const {pair:p,mask}=s,source=pairs[p].map(i=>layers[i])
 const show=i=>!!(mask&(1<<i)),visible=source.filter((_,i)=>show(i))
 const q=source.map((item,i)=>{
   const other=source[1-i]
   const right=[item.label,item.why]
   const wrong=[other.label,'这要从「'+other.name+'」一栏找理由。']
   const desc=['甲','乙'][i]+'格能读到什么'
   const seed=positions(p*4+Number(show(i)))[i]
   return show(i)?ask(desc,seed,right,wrong,['暂留空','这一格有线索，可以在给定范围内作答。']):
     ask(desc,seed,missed,[item.label,'即使熟悉这个词，也不能补写拿走的依据。'],wrong)
 })
 const focus='肝 · '+names[p]
 const make=(i,done)=>{
   const h=i?'乙':'甲',word=q[i].choices[done?q[i].correct:s[i?'second':'first']]?.[0]||'？'
   return [h,word,show(i)?source[i].hint:'线索已收起，这一格只看当前可见的材料。']
 }
 const rows=visible.map(t=>t.teacher)
 const cards=visible.map(t=>t.card)
 if(!visible.length){
   rows.push(['methods',1,'另读 · 怎样作类比'])
   cards.push('PBRRRTWD3')
 }
 const count=visible.length
 const after=count?visible.map(t=>t.name+' · '+t.label).join('，')+'。':'这两处都要补回材料后再判断。'
 return {focus,subject:'肝的特性',questions:q,controls:row('换一组问题','pair',names,p,2),
   instruction:'甲、乙各用一张线索。可以先收起一张再答。曾经见过的解释，仍需有本格的依据才能填入。',
   before:'点图上按钮撤下或补回一张卡。只清除该格的选择，另一格保留。',
   diagram:done=>{
     const values=[make(0,done),make(1,done)],pins=[]
     let art=text(160,14,'同一脏 · 两个问题',gold,14)
     for(const [i,[key,word]] of values.entries()){
       const x=i?242:78,color=show(i)?mint:blue
       art+=line(160,31,x,48,show(i)?color:ink,1.5,show(i)?'':'stroke-dasharray="3 5"')+
         circle(x,48,4,color)+text(x,69,word,color,15)
       pins.push([x,109,'evidence',i,(show(i)?'收起':'补回')+key,show(i),110,color])
     }
     return compare('甲卡',values[0][2],'乙卡',values[1][2])+figure('甲格'+values[0][1]+'，乙格'+values[1][1],138,art,pins)
   },
   after:after+'收起一张只改变本题能用的材料。这里保留对不同说法的讨论，不据此给出调养建议。',
   rows,cards,basis:visible.flatMap(t=>t.ids),
   links:[...visible.map(t=>t.link),reading('回看本性与所宜',75,{tab:0,organ:0,ask:p===1||p===2||p===4?2:0}),
     reading(mask===3?'只留下甲卡':'补齐这两张卡',140,{pair:p,mask:mask===3?1:3})],
   quiz:['如果只切换甲卡的可见性，还能凭材料填哪几格？',['两格都留空','只有甲','只有乙','甲乙都有'],mask^1,
     '乙格保持原状。甲卡将'+(show(0)?'收起，改选暂留空。':'重新展开，可以独立判断。')]}
}

export const liverPractice=practice(140,{pair:0,mask:3},problem,(s,k,n)=>{
 if(k==='evidence'){s.mask^=1<<n;return n?'second':'first'}
 if(k==='nextPair'){
   const j=(s.pair*4+s.mask+5)%24
   s.pair=Math.floor(j/4);s.mask=j%4;return
 }
 if(k!=='pair'||s.pair===n)return false
 s.pair=n
},'条件练习')
