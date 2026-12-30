import {lists,subjects} from './timeAtlasStudyLists.js'
import {row,figure,text,compare,line} from './timeAtlasStudyKit.js'
import {reading,mint,blue,gold,ink} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const titles=['五脏','六腑','奇恒之腑','十二官']
const pairs=[[0,1],[1,2],[1,3]]
const rules=['逐项都计','同名合计']
const questions=['数的解释','成员交叉','三焦分工']
const jobs=['诸气','水液','精微']
const prompts=['谈气的布达与调节。','这里关心水道通行。','从饮食化出的精微怎样布散。']
function why(s,intersection){
 const {query:q,job:j,idea:a}=s
 if(q===2){
   const option=i=>[jobs[i],i===j?['这格关心气的调节。','这一栏沿水道读通行。','要看饮食所化的部分如何布散。'][j]+'不要把职分数当成器官数。':'三焦另有这方面的说法，所述对象却和本栏不同。']
   return ask('三焦 · 这一次在问什么？',j+1,option(j),option((j+1)%3),option((j+2)%3))
 }
 if(q===1){
   const placed=intersection.includes('三焦')?'三焦':intersection.includes('胆')?'胆':null
   const match=['胆','胆也在奇恒之腑中。'],separate=['都不重叠','本组两张名单分开列。']
   // A six-organ list and the office list share several names. Never
   // turn one selected example into a claim that the intersection is unique.
   return placed==='三焦'?ask('锁定三焦，哪边能查到它？',2,
     ['两张都有','三焦在两边都能查到。'],['只在左','十二官里也有三焦。'],['只在右','六腑里也有三焦。']):
     ask('左、右两列交集如何？',s.set,placed?match:separate,
       ['三焦','右列没有三焦。'],placed?['都不重叠','再看两列的胆。']:['胆','五脏一栏没有胆。'])
 }
 return ask('数字比附在本题处于哪一层？',a,
   a?['解释设想','把数字与自然分类对照，是另外提出的理解。']:['已经撤下','名单仍可计数，暂不援用数字解释。'],
   a?['已经撤下','请再看右侧的比拟栏。']:['解释设想','本题暂时搁置了这一条。'],
   ['解剖证明','数目相合没有给出结构或发生证据。'])
}
function problem(s){
 const {set:p,unique:u,query:q,job:j,idea:a}=s
 const [l,r]=pairs[p],left=lists[l],right=lists[r],both=left.filter(t=>right.includes(t))
 const n=u?new Set([...left,...right]).size:left.length+right.length
 const numbers=[n,n-1,n+1]
 // Longer names first on both sides. Membership comes from the original lists.
 const display=list=>[...list].sort((a,b)=>b.length-a.length).join(' · ')
 const first=ask('依本题规则合计多少项？',2*p+u,...numbers.map((v,i)=>[v+' 项',i?'重查两列相同的名称和计数规则。':
   left.length+' 加 '+right.length+(u?'，减去 '+both.length+' 个重复名称。':'，同名仍按两次读。')]))
 const names=titles[l]+'与'+titles[r],target=p===1?'胆':'三焦'
 const rows=['jiao.0 三焦的功能','Q26.0 形与名的讨论']
 if(q===2){
   rows.push(['Q26',j+1,'专读 · '+jobs[j]],['jiao',j+1,'分工 · '+jobs[j]])
   if(j===1)rows.push('waterJiao.0 水液与通道')
 }else if(q===1)rows.push('R36.2 更换解释的界限')
 return {focus:names+' · 合数',subject:'计数与解释',questions:[first,why(s,both)],
   controls:row('换两张名录','set',pairs.map(([x,y])=>titles[x]+'与'+titles[y]),p,2)+
     row('计数规则','unique',rules,u,2)+row('第二问','query',questions,q)+
     (q===2?row('锁定三焦 · 换功能','job',['甲','乙','丙'],j):row('数字解释','idea',['收起','加入'],a,2)),
   diagram:done=>{
     let art=text(50,14,'名录',blue)+text(160,14,'计数',mint)+text(270,14,'另论',gold)+
       line(100,50,114,50,ink)+line(206,50,222,50,ink,1,'stroke-dasharray="3 4"')+
       tag(50,50,'两列',blue,94)+tag(160,50,rules[u],mint,96)+tag(270,50,a?'数字比附':'已收起',gold,94)
     art+=text(160,91,done?'同名 '+both.length+' 项 · 本次共 '+n+' 项':'先看同名，再决定怎样计数',mint)
     return figure(names+'，'+rules[u]+'，'+(a?'另有数字比附':'不采用数字比附'),110,art)+
       compare(titles[l],display(left),titles[r],display(right))+
       compare('数字解释',a?'把五和六分别联系到五行与六气。':'保留两张原名录。',q===2?'单看三焦':'再核一项',q===2?prompts[j]:'两列是否都写了'+target+'？')
   },
   instruction:'先按给定的两张名单和合数规则作答，再看另一问。三焦出现在六腑名录中，另读它的三项功能时不把一名计成三名。',
   before:'长名称排在前面。数目解释可以单独拿掉。选三焦分工后保留两张名录，换读气、水液与精微。',
   after:'同数未必是同类，同名也可能见于多表。关于为何恰为五与六的比附保留为一种设想。',
   sources:['PBRHE6WKB','PARLNW2NC',...(a?[['PBRHE6WKB','BRUW9V8T']]:[])],witnesses:rows,
   links:[reading('按原名录再查',145,{left:l,right:r,unique:u,subjectNo:subjects.indexOf(target)}),
     reading('核三焦职分',51,{tab:1,candidate:0,job:q===2?j:0}),reading('回到六腑分类',17,{tab:0,lens:1})],
   quiz:['两张表各列六项，就能逐一对应吗？',['按序对应','仍须核名','一定相同'],1,'六腑和奇恒之腑同为六项，各自的分类依据仍有区别。']}
}
export const countReasons=evidenceLesson(162,{set:0,unique:1,query:0,job:0,idea:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.set=(s.set+1)%3;s.query=(s.query+1)%3;s.unique=1-s.unique;return}
 if(!['set','unique','query','job','idea'].includes(k))return false
 s[k]=n
 if(k==='idea'&&s.query!==0)return false
 if(k==='set'&&s.query===1)return
 return k==='set'||k==='unique'?'first':'second'
},'脏腑合看',[
 '名录按原课读取，数字比附保留为一种设想。',
 '成员集合、合数规则和功能解释各自核对。',
 '先给两份名单，再明确同名是否重复计数。',
 '撤去数字类比不改变名单。缺分类条件不能从同数反推。'
])
