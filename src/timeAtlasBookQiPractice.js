import {compare,figure,row,text,line,circle} from './timeAtlasStudyKit.js'
import {blue,mint,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {branches,spread,usage} from './timeAtlasBookQi.js'
import {relation} from './timeAtlasBookQiBranches.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const inputs=[
 ['水谷相关','凡生成或充养讲到水谷精气，都先留下。',0],
 ['先天为本','只找把先天之精当根本来讲的那一项。',2],
 ['须合清气','除水谷外，还要合看从外界吸入的清气。',1],
 ['直接取资','限于从水谷直接取资的情况。',0,'直接取资'],
 ['后续充养','水谷在这里承担后续充养的作用。',0,'后续充养']
]
const details=['暂不追加',...spread,...usage,'元卫协作']
const cards=['PBR8Y5K6X','PBRREBG3J','PARP6MWLH','PBR3DGPAU']
const each=[1,2,4,8]
const secondGroup=[15,...each,...each,9]
const list=bits=>branches.filter((_,i)=>bits&each[i])
const label=bits=>bits===15?'四种都留':!bits?'暂无符合':list(bits).map(t=>t[0]).join('、')
const where=i=>i===9?'只看卫外协作中并提的两方。':i===0?'先不加限制，保留第一轮结果。':
 (i<5?'按分布再找':'按职分再找')+'「'+details[i]+'」。'
const source=i=>{
 const [,,k,role]=inputs[i]
 return relation.reduce((bits,r,j)=>r[k]&&(!role||r[k]===role)?bits|each[j]:bits,0)
}
function options(bits,seed,wrongOrder){
 const choices=[...new Set(wrongOrder.concat([12,15,9,...each,0]))].filter(k=>k!==bits)
 const shift=seed%choices.length
 return [bits,choices[shift],choices[(shift+1)%choices.length]]
}
const gap=(chosen,bits)=>{
 const minus=bits&~chosen,plus=chosen&~bits
 return (plus?'多留了'+list(plus).join('、')+'。':'')+(minus?'漏了'+list(minus).join('、')+'。':'')
}
const result=bits=>bits?'这轮留下'+list(bits).join('、')+'。':'两条线索在这四张卡里没有交集，不能凑成一种气。'

function problem(s,c){
 const {sourceNo:a,extra:b,first,second}=s
 const one=source(a),two=secondGroup[b],both=one&two
 const [z,w]=positions(a*10+b)
 const question=(title,seed,goal,why,pool)=>{
   const [ok,x,y]=options(goal,seed,pool)
   const alternative=bits=>[label(bits),gap(bits,goal),bits]
   return ask(title,seed,[label(ok),why+result(ok),ok],alternative(x),alternative(y))
 }
 const reason=list(one).map(t=>t+'讲'+relation[branches.indexOf(t)][inputs[a][2]]).join('，')+'。'
 const added=b?details[b]+'在本题对应'+list(two).join('、')+'。':'没有加条件。'
 const q1=question('只按来路，留下谁',z,one,reason,[both,9,12,two])
 const q2=question('同时满足两条，留下谁',w,both,added,[one,two,0])
 const material=[7,8,6,7,7][a],rows=[['qi',material,'查来路 · '+c.bookLessons.get('qi').rows[material].from]]
 const active=each.map((_,i)=>i).filter(i=>(one|(b?two:0))&each[i])
 for(const i of active)rows.push(['qix'+(10+i),9+i,'细读 · '+branches[i]])
 if(b===9)rows.push(['qi',13,'另读 · 元卫协作'])
 const focus=inputs[a][0]+' · '+details[b]
 const pick=active.find(i=>both&each[i])??active[0]
 const recall=question('若撤下来路线索，只按「'+details[b]+'」能留下谁？',z+w,two,added,[both,one,0])
 return {focus,subject:'诸气的分工',questions:[q1,q2],
   controls:row('第一条 · 换来路','sourceNo',inputs.map(r=>r[0]),a,3)+row('第二条 · 换分布、职分或协作','extra',details,b,2),
   instruction:'元、宗、营、卫各有一张课堂卡。先读生成或充养，再把第二条限制加上。没有卡片同时符合，请选择「暂无符合」。',
   before:'两轮分别选。点只表示你的选择，核对后才显示哪些卡片符合。',
   diagram:done=>{
     const values=[done?one:q1.choices[first]?.[2],done?both:q2.choices[second]?.[2]]
     let art=text(48,15,'课堂卡',blue,13)+text(159,15,'仅来路',gold,13)+text(263,15,'合看',mint,13)
     each.forEach((bit,i)=>{
       const y=45+32*i
       art+=text(48,y,branches[i])+line(88,y,118,y,ink)+line(201,y,222,y,ink)
       values.forEach((bits,j)=>{
         const x=j?263:159,color=j?mint:gold,ok=bits&bit
         if(ok)art+=circle(x,y,14,color,'#143735')
         art+=text(x,y,bits==null?'？':ok?'留':'—',ok?color:blue,13)
       })
     })
     const names=values.map(k=>k==null?'未选':label(k))
     return compare('只看第一条',inputs[a][1],'再加第二条',where(b))+figure((done?'核对后':'我的选择')+'，第一轮'+names[0]+'，第二轮'+names[1],165,art)
   },
   after:result(both)+'横线仅表示本轮未取用，不能据此否定其他解释。四张卡没有先后次序。',
   rows,cards:active.map(i=>cards[i]),
   links:[reading('回到'+branches[pick]+'分读',28,{tab:2,kind:pick,ask:b&&b<5?1:b>=5&&b<=8?2:0}),
     reading('查这一种来路',102,{tab:1,source:inputs[a][2],mask:7}),
     reading(b?'撤下第二条':'补一条分布',139,{sourceNo:a,extra:b?0:pick+1})],
   quiz:[recall.label,recall.choices.map(t=>t[0]),recall.correct,recall.choices[recall.correct][1]]}
}

export const qiPractice=practice(139,{sourceNo:3,extra:3},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const next=(10*s.sourceNo+s.extra+13)%50
   s.sourceNo=Math.floor(next/10);s.extra=next%10;return
 }
 if(!['sourceNo','extra'].includes(k)||s[k]===n)return false
 s[k]=n
},'条件练习')
