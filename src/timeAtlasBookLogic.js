import {numberedTerm,row,group,pick,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,gold,mint,blue,rose,ink} from './timeAtlasSeminarKit.js'

const modes=['病位与病性','三种传变读法','三段记录','七例对读','治则读法']
const questions=[
 ['病位暂且不动，寒渐化热。作者用哪个字？',['传','变'],1,'在本段先看病性，尚无病位传移的依据。'],
 ['合病、卫气同病都提醒读者什么？',['有并见的可能','每一格必须经过'],0,'图列出层次。原段还写到越经、并见、逆传等。'],
 ['撤下区分甲乙的线索，只有共同表现。还能择定一路吗？',['能','资料不足'],1,'两篇材料都谈到同一表现，分歧仍应保留。'],
 ['讲解中的三个镜头，能够替哪份记录补上病程吗？',['可以替第一份','都不能'],1,'镜头次序组织解释，前后实况须另有记录。']
]
function coordinates({site,nature}){
 const x=site?232:100,y=nature?58:168
 const title=['两项未动','传 · 只换病位','变 · 只换病性','传与变 · 两项都换'][site+nature*2]
 const inked=path('M58 26V202H288M53 33L58 26L63 33M280 197L288 202L280 207',ink)+
  text(25,17,'病性',gold)+text(292,227,'病位',mint)+
  ['寒','热'].map((t,i)=>text(29,168-i*110,t,gold,16)+line(59,168-i*110,265,168-i*110,ink,1,'stroke-dasharray="4 5"')).join('')+
  ['甲处','乙处'].map((t,i)=>text(100+i*132,227,t,mint)+line(100+i*132,35,100+i*132,201,ink,1,'stroke-dasharray="4 5"')).join('')+
  circle(100,168,17,blue)+text(78,137,'原记',blue)+line(100,168,x,y,mint,2.5)+circle(x,y,10,gold,gold)+text(x+39,y-18,'再记',gold)
 return {title,plot:figure(title,250,inked)+row('横向 · 固定或换病位','site',['仍在甲处','移至乙处'],site,2)+
    row('纵向 · 固定或换病性','nature',['仍作寒读','改作热读'],nature,2),
  caption:'空圈为原记，实点为再记。两点间连线只对照两份记录，中途经过未知。',
  bodyText:'保持一轴不动，换另一轴。'+(site?'本格借甲处、乙处区分所指，原文另举由浅入深的讲法。':'第一册举肺这一病位保持不变，寒渐化热的例子。')+' 两项都换时，单凭两端还分不出先后。',
  contrast:'甲、乙是课堂占位。撤掉病位或病性的记录，缺项就无从比较。继续读三种框架，或试着从两份讲解中撤去线索。',refs:'AKD2NADG、AKKBSYFP、AKPH2RMT · ARZS2CYH、ARQQF5UY',
  quiz:questions[0],...across([reading('八纲里的两组问题',23,{tab:1,pair:nature?2:1}),reading('另看卦中的爻位',31)])}
}
// Named strata are a shared vocabulary, never an automatic mapping.
export const frameLabels=['六经病类','卫气营血','三焦分区']
export const columnName=i=>'一二三四五六'[i]+'栏'
export function frameVocabulary(c){
 const six=[3,4,5,0,1,2].map(i=>c.yi.kin[i][0])
 return [['六经',six],['卫气营血',['卫分','气分','营分','血分']],['三焦',['上焦','中焦','下焦']]]
}
export function frames({frame,readingMode},c,showMode=true){
 const cols=frameVocabulary(c)
 const notes=[
  ['书中从太阳至厥阴顺列六个病类。','原段另举越经传、表里传及直中，虚线跳过一格只示意越过中间项。','原段还提合病与并病。相邻点并列只作读图标志，具体组合与先后须另有材料。'],
  ['叶天士一段分卫、气、营、血。','只知一处分层，不能补齐先后各分。','从卫和气同时出现，再读营、血等层次也可能并见。不能依格子顺序规定每次只出现一层。'],
  ['吴鞠通一段按上、中、下分读。','原段并提顺传与逆传，此处没有具体经过，保留方向问题。','本段未指明三焦并见的实例。此栏留空，不能从邻栏搬来对应关系。']
 ]
 const title=cols[frame][0]+' · '+['层名','跳步与方向','并见与缺项'][readingMode]
 const svg=cols.map(([,names],j)=>{
  const x=54+106*j,hi=j===frame
  const tags=names.map((n,i)=>{
   const y=76+i*35,focus=hi&&(readingMode===0||readingMode===1&&j===0&&(i===0||i===2)||readingMode===2&&j!==2&&i<2)
   return text(x-15,y,columnName(i),focus?gold:blue,11)+text(x+17,y,n,focus?gold:hi?mint:blue,15)
  }).join('')
  return tags+(hi&&readingMode===1&&!j?path('M25 76 Q0 111 25 146',gold,2,'stroke-dasharray="4 4"'):
   hi&&readingMode===2&&j!==2?path(`M${x-32} 76h-8v35h8`,gold):
   hi&&readingMode?text(x,76+35*names.length,'待查',rose):'')
 }).join('')
 return {title,plot:figure(title,280,svg,frameLabels.map((t,j)=>[54+j*106,31,'frame',j,t,j===frame,96]))+
  (showMode?row('三栏各读各的，同一行不互译','readingMode',['层名','跳步与方向','并见与缺项'],readingMode):''),
  caption:notes[frame][readingMode],bodyText:'六子图用三阴三阳讲排行与手足经名。本页的太阳等读作六经病类。比如同一段另从八纲称“表虚”，须交代所问的问题。',
  contrast:'部位三焦、辨证三焦及水液气化各有语境。全图无跨栏连线，也不据现有一层预测下一层。',quiz:questions[1],
  refs:'AKNQ2TMH、AK9QAJAU、AKKBSYFP、AKPH2RMT、AKBUCU87　BKM8PQVP、BKGE7NYJ、BK8P4Z9D、BKPRW8J6',teachers:[original('R36',2,'三焦换义的界限')],
  ...across([reading('辨证三焦与部位',17,{lens:4}),reading('表虚谈哪两纲',23,{tab:1,pair:1})])}
}
function replay({story,passage,scope},c){
 const item=Object.values(c.pathways)[story]
 const [name,focus,explanation]=c.mechanisms[scope]
 const p=item.branches[passage-2]
 const bridge=passage===1
 const positions=[[160,29],[160,110],[75,211],[245,211]]
 const marks=path('M160 49V57 M160 83V151L75 182V192M160 151L245 182V192',ink)+
  (passage?path('M160 49V57 M160 83V90',mint,3):'')+(p?line(160,133,positions[passage][0],190,gold,3):'')+
  text(160,70,'补入另一份同题记录',blue,13)
 const proof=p?[
   '全程缺失。讲解的起点“'+p.theme+'”不能补足这段病程的始末。',
   '阶段材料　'+p.cue+'。本支用“'+p.theme+'”来组织这一组线索。',
   '单项表现　'+item.name+'。本支由“'+p.via+'”说明这一项。',
   '只知道线索在分歧后才被补入。'+(['未记病程转折。','黎明只说明发生时段，两支共用。','夜间这一背景不能确定转折。'][story])
 ][scope]:'只有'+item.name+'这一项'+(bridge?'由两份记录共同提及':'见于第一份记录')+'。缺少区分甲乙的依据，停止推演。'
 const choices=['起读 · '+item.name,'分歧点','甲 · 补记','乙 · 补记']
 return {title:item.name+' · '+(p?'甲乙'[passage-2]+' · '+name:bridge?'分歧点':'只读一项'),
  plot:row('虚构记录 · 复用两份讲解','story',Object.values(c.pathways).map(t=>t.name),story)+
   figure(item.name+'的两支材料',247,marks,positions.map(([x,y],i)=>[x,y,'passage',i,choices[i],i===passage,129]))+
   (p?compare('此支补记',p.cue,'此支解释',p.via)+group('可逆阅读',pick('rewind',1,'撤证 · 回分歧点')+pick('rewind',0,'重新回放')):'')+
   row('这一次想解释什么','scope',c.mechanisms.map(t=>t[0]),scope,4),
  caption:'按读到材料的次序点读。甲乙各为一支，随时可退回分歧处。'+item.scope+'。',
  bodyText:'<b>'+name+' · '+focus+'</b>　'+proof+(p&&[1,2].includes(scope)?'<br>'+p.explain:''),
  contrast:explanation+' 课堂记录从已有资料改写，只检验这段解释有何依据。',quiz:questions[2],
  refs:'AKQNGJ3Y、AKJ3MQDE、AKWBWWH4、AK6A8FK2、AKP56Z3Y、AK32LXY8、AK77KC5T、AK3A3YD3、AKL2LLPZ、AKBWW7FU、AKDTRZ6H、AKL7PNBM、AKBUCU87、AKEFGSHP、AKPRDWEF、AKZCPKEN、AKZ3SL6K　BKR4NQTR、BK9HBE9P、BKV2JKT2、BKG3EJNU、BKUNK5KR、BK5XY3EY、BKN2JZL2、BK3CCVZG'+(p?' · 资料 '+p.refs.join('、'):''),
  ...across([p&&reading('核对本支的三个镜头',40,{tab:3,caseNo:Object.keys(c.cases).indexOf(p.id)}),
   reading('回看'+name+'的提问',23,{tab:2,layer:3,mech:scope}),p&&reading('同题 · 补读前后背景',39,{story:story+2})])}
}
function examples({caseNo,moment},c){
 const list=Object.values(c.cases),m=list[caseNo],steps=m.steps
 const story=Object.values(c.pathways).findIndex(t=>t.branches.some(b=>c.cases[b.id]===m))
 const pair=Object.values(c.pathways)[story]
 return {title:m.title+' · '+steps[moment][0],
  plot:row('七例病机对照 · 读原图解说','caseNo',list.map(t=>t.title),caseNo)+
   figure(m.title+'的三个镜头',112,line(50,40,270,40)+[0,1,2].map(i=>text(55+105*i,84,'镜头 '+(i+1),i===moment?gold:mint)).join(''),
    steps.map(([title],i)=>[55+105*i,39,'moment',i,title,i===moment,99])),
  caption:'下文摘取观络原演示的镜头解说，方位与颜色指原动画。',bodyText:steps[moment][1],
  contrast:pair?pair.summary:'胃气上逆这支谈胃失和降，与肺气上逆同有“逆”字。三组双路径没有这组对读，保留单独一例。',refs:'AK3A3YD3、AKL2LLPZ、AKBWW7FU、AKDTRZ6H、AKL7PNBM、AKBUCU87 · 辨机　观络镜头 '+m.sources.join('、'),
  quiz:questions[3],...across([pair&&reading('带回本支 · 再撤证',40,{tab:2,story,passage:2+pair.branches.findIndex(t=>c.cases[t.id]===m),scope:2}),
   reading('另读气机',28)])}
}
const principles=[
 ['标本','先后缓急','标与本','何者居先，何者并提','一处写缓急，另一处谈兼顾。','本段把主次放在变化中读。'],
 ['正反','本质与表象','正治与反治','表象与本质相合或相背','作者从外在假象追问内里。','正治谈反其性质，反治一段表面似顺其假象。'],
 ['扶正祛邪','虚实主次','单用与合用','错杂时还须讨论先后','原段把邪正消长与主次放在一起。','重在关系与轻重，不宜见虚实字样即套一法。'],
 ['调整阴阳','偏盛偏衰','有余与不足','相制还有互根','作者从偏盛转谈不足，又引入互根。','把阴阳盛衰和彼此为根分为两问。'],
 ['调理气血','量与运行','气与血','不足和运行失常须分读','先辨说的是气血不足，还是升降运行。','气机的方向与血运的状态各有所指。'],
 ['三因制宜','时、地、人','时令与地域','加上年龄、体质等个人差异','改变时令、地域或人物背景再读。','作者将同一名称放回其时地与个体背景。']
]
function rules({rule,pairing}){
 const [name,what,x,y,excerpt,explain]=principles[rule]
 return {title:name+' · '+what,
  plot:row('读术语 · 本页没有操作方案','rule',principles.map(([term],i)=>numberedTerm(term,i)),rule,2)+compare(x,excerpt,what,y)+
   row('理法方药 · 划出本段能够讲到的范围','pairing',['原段','同病异治','异病同治'],pairing)+
   figure('只追到论述原则',112,line(40,43,110,43,mint,3)+line(153,15,153,75,rose,2,'stroke-dasharray="5 4"')+
    ['理','法','方','药'].map((s,i)=>circle(40+i*79,42,21,i<2?mint:ink)+text(40+i*79,42,s,i<2?gold:ink,17)).join('')+
    text(78,91,'读原则',mint)+text(233,91,'无材料 · 停步',rose)),
  caption:['只辨认作者在问什么。','固定病名，书中再追问证与机有无变化。','换了病名，书中仍追问能否有共同的机。'][pairing],
  bodyText:explain+' 原段讨论的是思路。本页未给出具体方药依据，读到治则即停。',
  contrast:'同病异治、异病同治都是另一个比较角度。不能依这些词、讲解片段或个人表现生成治法、处方或预后。',
  quiz:[excerpt+' 这是哪一组问题？',[rule,(rule+1)%principles.length].map(i=>principles[i][0]+' · '+principles[i][1]),0,what+'。'+explain],refs:'AK2V9EEE、AKWVP9FK、AKEFGSHP、AKPRDWEF、AKZCPKEN、AKZ3SL6K、AKDHTYXT、AKDECYAB、AK9B295W　BK87Z6TK、BKYSDBK5、BK3YW5Z3、BKBD47MP、BK8P4Z9D、BKPRW8J6',
  ...across([reading('复核内外与阴阳',21,{tab:2,kind:rule===1?3:0}),reading('同一背景换人再看',39)])}
}
export const logicLesson={
 version:40,initial:{tab:0,site:0,nature:1,frame:0,readingMode:0,story:0,passage:0,scope:2,caseNo:0,moment:0,rule:0,pairing:0},
 change(s,k,n){
  if(k==='rewind'){s.passage=n;return}
  if(k==='story')s.passage=0
  if(k==='caseNo')s.moment=0
  s[k]=n
 },
 render(s,c){
  return {controls:tabs(modes,s.tab),subject:modes[s.tab],...[coordinates,frames,replay,examples,rules][s.tab](s,c)}
 }
}
