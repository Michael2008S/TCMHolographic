import {row,figure,text,line,circle,compare,body} from './timeAtlasStudyKit.js'
import {relations,stroke} from './timeAtlasBookLines.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const rules=['下邻','上邻','同位','中正','数画']
const branches=[
 ['肝','疏泄','藏血','一收一展','借收与伸作对看。藏、泄还须分别查肝的职分。','F02.2 伸与收','PARYU338K',body(0)],
 ['肺','宣发','肃降','一散一降','从外布与下行两面理解同一脏的作用。','F10.0 宣与肃',['M03','ARK5P4HQ'],body(3)],
 ['心肾','心火','肾水','上下配合','先按心在上、肾在下摆好两端。要解释如何相济，还得看各自的作用。','R23.0 水火',['PARCJMGEK','ARY4ECKT'],body(1,4)]
]
function positions({pattern:n,at:i,rule:r},c){
 const {seq,info,peer,middle,correct}=relations(n,i,0,c)
 const levels=c.lab.levels
 const index=r===0?i-1:r===1?i+1:r===2?peer:-1
 const beside=index>=0&&index<6
 const name=levels[i]+'位',count=c.yi.count(seq)
 let question,note,source
 const teachers=[]
 if(r<=1){
   note=beside?'锁定'+name+'，比较'+levels[index]+'位。由下向上读这一对。':'锁定'+name+'，先看相邻位置是否还在六画之内。'
   // Use the atlas bits, independent of the wording of its labels.
   const low=Math.min(i,index)
   const result=!beside?3:seq[low]===seq[low+1]?2:Number(seq[low])
   const options=[['承与亲比','断画在下，连画在上。'],['乘与逆比','连画在下，断画在上。'],['同类无比','相邻两层的画性相同。'],['这一端无邻','没有下一层可作本问指定的相邻项。']]
   const choice=k=>[options[k][0],(result===k?'':'要符合这一项，条件是')+options[k][1]]
   question=ask('从所选位置看'+rules[r]+'，本例是哪种情况？',i+n+r,choice(result),choice((result+1)%4),choice((result+3)%4))
   source=['M03','ARUEKZX2']
   if(n===6&&i>=4)teachers.push(['R06',i-3,'另看上下相邻'])
 }else if(r===2){
   const good=info.pairs[i%3]
   note='下三画和上三画各自从下数。在两边选同一层。'
   const pair=k=>[k?'同位有应':'同位无应',k?'须对应的两画正好一连一断。':'须配对的两画相同。']
   question=ask('只核对上下两组的同层位置',n+i,pair(good),pair(!good),['按相邻读','同位相隔三层。'])
   source=['PARPXCJUD','ARFPVHLW']
   teachers.push('Q27.4 另看相遇的条件')
   if(n===42||n===21)teachers.push(['R05',Number(n===21),'回查有应和当位'])
 }else if(r===3){
   const result=(middle?2:0)+Number(correct)
   const term=j=>[['两者皆否','只当位','只居中','中且正'][j],
    '第二、第五居中。'+name+'为'+(i%2?'阴':'阳')+'位，须配'+(i%2?'断':'连')+'画。现在是'+(seq[i]==='1'?'连':'断')+'画，'+(correct?'当位。':'未当位。')]
   note='居中看各组三画中的位置。当位另看奇偶与连断。'
   question=ask(name+'，分开核对中和正',i+n,term(result),term(result^1),term(result^2))
   source='PARWA4LEU'
   teachers.push('Q27.0 奇偶和画性')
 }else{
   const sign=count===3?1:count>3?2:0
   const item=k=>[['断画较多','两者同数','连画较多'][k],'六层内有连画 '+count+' 画，断画 '+(6-count)+' 画。计数不能说明谁居主位。']
   note='只统计整组六层。一个断画算一层。'
   question=ask('合计六画，能确认什么？',n,item(sign),item((sign+1)%3),item((sign+2)%3))
   source='PARPXCJUD'
   teachers.push('R03.0 另看整组分层')
 }
 return {seq,question,note,source,index,teachers}
}
function problem(s,c){
 const {pattern:n,at:i,rule:r,subject:j,tie}=s
 const p=positions(s,c)
 const [name,upper,lower,paired,detail,key,card,scene]=branches[j]
 const second=ask('按当前的比较条件，能读到哪一步？',j+tie,
   tie?[paired,detail]:['只读原职分','比方已撤去。两项各有本来的说法。'],
   tie?['由爻位支配','图中只借两面并看，不能说画决定了脏职。']:[paired,'有这样的解释，当前却没有连类比线。'],
   ['两面同等强','位置、数量都不能代替强弱的依据。'])
 const levels=c.lab.levels
 const locate=h=>186-29*h
 const pair=p.index>=0&&p.index<6
 return {focus:rules[r]+'与'+name,subject:'画位与脏职',questions:[p.question,second],scene,
   controls:row('选中一层','at',levels,i,6)+row('左图要核什么','rule',rules,r,5)+
     row('试改一画 · 只翻这一层','invert',levels,-1,6)+row('右栏选两面','subject',branches.map(v=>v[0]),j)+
     row('中间的类比','tie',['撤去','只借关系'],tie,2),
   diagram:done=>{
     let art=text(65,14,'结构',gold)+text(244,14,name+' · 另据',blue)
     for(let k=0;k<6;k++){
       const y=locate(k),tone=k===i?gold:k===p.index?blue:mint
       art+=text(14,y,levels[k],tone)+stroke(36,y,68,p.seq[k],tone,6)
       if(k===i)art+=circle(116,y,4,tone,tone)
     }
     if(pair)art+=line(112,locate(i),112,locate(p.index),blue,2,'stroke-dasharray="3 3"')
     if(tie)art+=line(122,111,188,111,ink,2,'stroke-dasharray="4 4"')
     art+=text(155,94,tie?'借看':'分开',tie?mint:ink)+tag(246,63,upper,blue,108)+tag(246,157,lower,blue,108)+
       text(246,110,done&&tie?paired:'同栏对看',gold,13)+text(160,223,'左侧只算位置 · 右侧只读职分',blue,13)
     return figure('初到上为'+[...p.seq].map(b=>b==='1'?'连':'断').join('、')+'。'+p.note+name+'，上栏为'+upper+'，下栏为'+lower+'。',246,art)+
      compare('左图',p.note,'右栏',detail)
   },
   before:'一边改画，一边观察右栏有没有改变。虚线只表示本次作比较，不代表身体的通道。',
   instruction:'初画在最下方。位置与画性分别查，居中与合宜也是不同的问题。结构计算不能说明人体作用的原因。',
   after:'两栏各凭自己的材料。可以比较相对方向或配合的说法，不能从画的位置、数量或变化断定主从和病势。',
   sources:[card,p.source,'PARCJMGEK',r===3?['PARWA4LEU','ARVTGBK8']:['PARPXCJUD','AR2HBBTR']],
   witnesses:[key,...p.teachers],
   links:[reading('回到同一位置',31,{tab:0,pattern:n,at:i,rule:[2,2,3,1,0][r]}),
     j===0?reading('对照藏泄',140,{pair:0}):reading('核对上下与分工',157,{pair:j===1?1:0})],
   quiz:['某一画居中，是否足以说明两种作用的程度恰好合适？',['足以','不能','看六画总数'],1,'中间的位置可数。恰当的程度还需另有标准。']}
}
export const relationBridge=evidenceLesson(183,{pattern:42,at:4,rule:0,subject:0,tie:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.rule=(s.rule+1)%5;s.subject=(s.subject+1)%3;return}
 if(k==='invert'){s.pattern^=1<<(5-n);return 'first'}
 if(!['rule','at','subject','tie'].includes(k))return false
 s[k]=n
 return k==='tie'||k==='subject'?'second':'first'
},'图式查读',[
 '左边沿用六画课的规则。右边是三组传统解释，中间只作比较。',
 '邻接看上下，同位隔三层。中看位置，正还要比较连断。',
 '只借两面或协作的思路。撤去比方，职分材料仍可单读。',
 '初画没有下邻，上画没有上邻。相同数量不足以判断主次。'
])
