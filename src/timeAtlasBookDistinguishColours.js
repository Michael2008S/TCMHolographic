import {row,figure,text,compare,names} from './timeAtlasStudyKit.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger,sources,on} from './timeAtlasSeminarInquiry.js'

const places=['未指明','本例材料','断面','苗','花']
const colours=['不限','青','赤','黄','白','黑','紫']
const feels=['不限','纤维','肉质','稠润','柔润']
const states=['仍符合','已排除','资料不足']
// 每行只比较题面实际列出的记录。未说明的另一部位没有继承颜色。
const sample=c=>[
 ['青黛',{1:['青']}],['青皮',{1:['青']}],
 [c.sweet[0][0],{1:['黄',1],3:['青'],4:['紫']}],
 [c.sweet[1][0],{1:['白',2],2:['白']}],
 [c.sweet[2][0],{1:['白黄',3]}],
 [c.sweet[5][0],{1:['赤',4]}],
 [c.sweet[3][0],{}]
]
function filter({part:p,hue:h,feel:f},c){
 const list=[[],[],[]]
 for(const [name,parts]of sample(c)){
  const [hues,feel]=parts[p]||[]
  const no=h&&hues&&!hues.includes(colours[h])||f&&feel&&feel!==f
  const unknown=!hues||f&&!feel
  const i=no?1:unknown?2:0
  list[i].push(name+(hues?'（'+hues+(feel?'，'+feels[feel]:f?'，质未记':'')+'）':''))
 }
 const n=list[1].length
 return {title:places[p]+' · 符合'+list[0].length+' · 排除'+n+' · 待核'+list[2].length,
  controls:row('固定观察范围','part',places,p,3)+(p?row('记录的颜色','hue',colours,h,4)+row('记录的质地','feel',feels,f,3):''),
  plot:ledger(list.map((a,i)=>[states[i]+' '+a.length,a.join('、')||'无','',i!==2]))+
   compare('当前条件',p?places[p]+' · '+colours[h]+' · '+feels[f]:'撤去颜色与质地','只比七条记录','未记且没有冲突的另列'),
  caption:'没有另指部位时，先选本例材料。换到断面、苗或花后重新核色与质。',bodyText:'只按本题明列的描述筛选。赤含本题的红色，蜂蜜一项兼记白与黄。',contrast:'筛选题不作药材鉴定，不用组内数量推测效果。',
  bids:'BRJDR3NK BRAR9WS9 BR5X28T6 BRMN9R8Y BR4QHAAU BRYW93NE BRX9QT96 BRVDQY8E BR2E4RWV BRRQWG8N',
  quiz:['有多少条记录和本题条件明确冲突？',Array.from({length:8},(_,i)=>i+' 条'),n,'只数已排除一组，缺项本身不构成矛盾。'],
  links:[reading('复核七例中的物象',41,{tab:1,material:1}),reading('另查山药的断面',93,{other:1})]}
}
function category({organ:i},c){
 const name=names[i],t=c.axes[3][1][i],r=c.bookLessons.get('D4').rows[i]
 return {title:t+' · '+name+' · 传统所属',controls:row('换一行分类','organ',names,i,3),
  plot:figure('色名到功能归类，不标身体位置',124,tag(70,42,t,gold)+arrow(124,42,196,42)+tag(250,42,name,mint)+text(160,95,'支持归类 · 不能鉴别实物',blue)),
  caption:'颜色名称与图上的高亮颜色分开。',bodyText:'这一行只讨论传统功能归类。',contrast:'同色各物并非相同，功能归属也不能证明某种物质到达了哪个部位。',bids:'BRX9U25A BRJ596S9 '+r.bids.join(' '),
  quiz:['归类行能独自把七条记录分清吗？',['能','不能'],1,'先核具体观察，再查归类说法。'],
  links:[reading('五色按原列复查',20,{tab:2,organ:i,axis:3}),reading('归类与观察',24,{facet:3})]}
}
function honey({mask:b},c){
 const a=c.sweet[2]
 return {title:a[0]+' · 两路分读',controls:sources('分别展开',b,['外观记录','来源说明']),
  plot:ledger([['外观',on(b,0)?'稠润，色有白、黄之别':'收起','',on(b,0)],['来源',on(b,1)?a[2]:'收起','',on(b,1)],['再作解释','从味或来源另取类比']]),
  caption:'撤去来源说明，仍可留下对材料的直接描述。',bodyText:'同物可以记下多种颜色，来源说明另有材料。',contrast:'比喻和文献说法都不能替代验证。',
  bids:'BRH8TB4E BRZU8L8Z BR2E4RWV BR2RXQ5Q BRZN324Y BRPZJTR5',
  quiz:['哪一栏可以支持对稠润的直接描述？',['外观记录','仅来源','本轮没有外观记录'],on(b,0)?0:2,'来源陈述没有给出质地。'],
  links:[reading('回看蜂蜜',41,{tab:1,material:2}),reading('拿走卦画',93,{tab:2,show:0})]}
}
export const distinguishColours=studio(127,{part:1,hue:1,feel:0,organ:0,mask:3},'PBRJ596S9 PBR5X28T6 PBRH8TB4E PBRX9U25A PBRMN9R8Y PBRZU8L8Z PBR4QHAAU PBRZN324Y PBRPZJTR5 PBRX9QT96 PBRVDQY8E PBRRQWG8N',
 'D4.0 D4.1 D4.2 D4.3 D4.4 R18.2 R32.1 R33.2',[
 ['能排除几项',filter],['色名与归类',category],['蜂蜜两问',honey]
],(s,k,n)=>{
 if(k==='part'&&n!==s.part)s.hue=s.feel=0
 s[k]=n
})

export {sample as colourCases}
