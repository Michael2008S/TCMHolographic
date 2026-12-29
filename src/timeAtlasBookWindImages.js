import {row,group,pick,figure,text,line,path,circle,compare} from './timeAtlasStudyKit.js'
import {inquiry,ledger,fork} from './timeAtlasSeminarInquiry.js'
import {blue,ink,gold,mint,reading} from './timeAtlasSeminarKit.js'

const changes=['不变','只换位置','只改显隐','只动标杆']
const results=['未见变化','善行','数变','主动']
const reasons=[
 '四次都在甲处，标杆始终直立。先保留这份底稿。',
 '观察点依次为甲、乙、丙、甲。用所在位置改变比拟善行。',
 '只在第一与第三次出现，出现时仍在甲处。借这种时显时隐说明数变，不能据此选善行。',
 '底座不动，标杆左右摆。这里借物体本身发生动作来说明主动。'
]
function wind({pattern:i}){
 let art=['甲','乙','丙'].map((t,k)=>text(20,72+52*k,t,mint,16)).join('')
 const record=[]
 for(let j=0;j<4;j++){
   const x=70+68*j
   const pos=i===1?[0,1,2,0][j]:0,show=i!==2||j%2===0,y=72+52*pos
   const dx=i===3?[0,12,-12,12][j]:0
   record.push(show?'甲乙丙'[pos]+(dx?dx>0?'右倾':'左倾':'直立'):'未见')
   art+=text(x,21,'一二三四'[j],blue,16)
   for(let n=0;n<3;n++)art+=circle(x,72+n*52,22,ink)
   if(show)art+=line(x-10,y+9,x+10,y+9,gold,3)+line(x,y+9,x+dx,y-10,gold,3)+circle(x+dx,y-10,3,gold,gold)
   else art+=path('M'+(x-7)+' '+y+'h14',blue)
 }
 return {title:'风的比拟 · '+results[i],controls:row('每次与不变的底稿比较','pattern',changes,i,2),
  plot:figure('甲乙丙三处，横读四次。'+record.join('、'),211,art)+ledger([['四次所见',record.join('、')],['取象',results[i],reasons[i]]]),
  caption:'三处均为课堂假设。逐列看金色标杆，短横表示该时点未见。',
  bodyText:reasons[i],contrast:'古典术语可以并举。这里有意拆开位置、出现的时点和物体动作，比较各自支持哪一种描述。',
  bids:'BRJTCRZB BREGZT58 BR6NBTZ5 BRYE2TPQ BRKB35SP',rows:[3],more:'methods',
  links:[reading('风的旧课小结',39,{tab:3,element:0}),reading('从风邪回到六淫',22,{tab:2,evil:0})],
  quiz:['只按这四次记录，哪个比拟最合适？',results,i,reasons[i]]}
}
function language({meaning:i,pair:k}){
 const labels=['风寒','风热','风湿']
 const other=['寒取收缩之象，别把它与开泄相抵。','文字说热。六淫分类中的火只供对照。','湿取沉重和黏着之象，不抹去风的流动特点。'][k]
 const note=i?'所谓长，重在可以作为先导，与其他特征并举。'+other:'由枝头受风而动，作者注意到向上、向外的趋向，再借门户打开解释腠理与汗出。'
 return {title:i?'百病之长 · '+labels[k]:'开泄 · 从自然到体表',
  controls:row('换一个问题','meaning',['如何讲开泄','怎样理解长'],i,2)+(i?row('两类描述分开读','pair',labels,k):''),
  plot:i?fork('风与其他用语并提',labels[k],[['风','先导'],['兼见',labels[k][1]+'的特征']])+ledger([['兼夹',other]]):
    fork('三步取象，不能倒推个体病因','开泄',[['自然','枝梢动'],['取向','向上向外'],['体表','腠理开']]),
  caption:'两种说法分别解释取象和兼夹。共用风字，不表示一切疾病都有同一原因。',
  bodyText:note,contrast:'由表面现象推测原因还要核对情境。本课只拆解术语。',
  bids:i?'BRK5KTH9 BR6QQTAB BRWXDDFU BRH95F5V':'BRJTCRZB BRYS395G BRH95F5V BRYRR47H',rows:[0,1],
  links:[reading('体表 · 腠理与汗孔',69,{tab:1,gate:1}),reading('原课 · '+labels[k],39,{tab:3,causeMode:1,mixture:k}),reading('另查病势与质势',56,{tab:2})],
  quiz:i?['“长”能推出所有病因都是风吗？',['能','不能'],1,'这里只说明传统上怎样谈先导与兼夹。']:
   ['开泄取象后，应查哪一课？',['腠理与汗孔','五输穴编号'],0,'开合是这个比拟的重点。']}
}
export const shared=[['耗气伤津',[2,5]],['列为阳邪',[0,2,5]],['伤阳',[1,3]],['涉及伤津',[2,4,5]],['列为阴邪',[1,3]]]
function reverse({feature:f,item:i,weather:w},c){
 const [term,ids]=shared[f],matches=ids.map(k=>c.evils[k][0]).join('、')
 const [name,,why]=c.evils[i],hit=ids.includes(i)
 const note=w?'课堂虚构记录只有一阵风，可以描述当时环境，仍不足以断定病因。':'环境记录已撤。外部致因待查。'
 const pins=c.evils.map(([label],n)=>[58+(n%3)*102,n<3?40:126,'item',n,label,ids.includes(n),82,ids.includes(n)?gold:blue])
 return {title:'六淫 · '+term+' · '+matches,controls:row('只标所问的共同点','feature',shared.map(t=>t[0]),f,3)+
   group('单独核查环境',pick('weather',1-w,w?'清空天气记录':'加入一条天气记录',!!w)),
  plot:figure('金色只标符合当前条件的项。点任一字看它还有哪些特点',166,text(160,82,term,gold,15),pins)+
   compare('按特征反查',matches,'所查 · '+name,(hit?'符合这一项。':'不在这一组。')+why)+
   ledger([['天气',note],['作者判断','作者给暑与燥的气象因素较大分量，其他几类的估计含经验判断。不是统计结论。'],['外因','尚待独立材料','不据术语认定病原体。',false]]),
  caption:'一项共同特征不能替换各自的完整说明。耗气与伤津同时出现和只看伤津，范围不同。',
  bodyText:note+' '+name+'的传统读法仍可查。',contrast:'有的材料从经过追问病因，有的从表现回推。风的形容也包含对反应的概括，不足以辨认某种微生物。',
  bids:'BRGQGL99 BR83KP3Q BR6QQTAB BRWXDDFU BR48S869 BRFAEEBM BRJDWB9A BR9BMPCB BRX8BZ9F',rows:[2,3],more:'Q14',
  links:[reading('本项取象 · '+name,22,{tab:2,evil:i}),reading('天气与记录',43,{tab:0}),reading('从时标到实测',54,{tab:2}),reading('同词换语境',57,{tab:3})],
  quiz:['只凭'+term+'可以把同组各项等同吗？',['不能','可以'],0,'同组仅指在所问的一项上相交。']}
}
export const windImages=inquiry(87,{pattern:0,meaning:0,pair:0,feature:0,item:2,weather:1},'PBR8E8K4M PBREGZT58 PBRKB35SP PBR6QQTAB PBR48S869 PBRJDWB9A',
 'R09.1 R16.3 R28.1 D6.0',
 [['位置与时点',wind],['开泄和先导',language],['共同特征',reverse]])
