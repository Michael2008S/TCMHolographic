import {row,figure,text,line,polar,circle,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,ledger} from './timeAtlasSeminarInquiry.js'
import {phaseAt} from './timeAtlasBookScales.js'

const start=i=>(3*i+3)%24
function eight({dir:i,place:j},c){
 const {later,direction}=c.yi,terms=c.calendar.terms
 const corner=i%2,word=n=>terms[(start(i)+n)%24].name
 const names=Array.from({length:6},(_,n)=>word(n))
 const art=later.map((x,n)=>{
  const [a,b]=polar(n+6,8,110,160,146),t=i===n?gold:n%2?blue:mint
  return text(a,b-12,direction[n]+x,t,14)+text(a,b+12,terms[start(n)].name,t,14)
 }).join('')
 return {title:(corner?'四隅':'四正')+' · '+direction[i]+later[i]+' · '+word(corner?0:j),
  controls:row('选方位 · 南在上','dir',direction,i,4)+(corner?'':row('选择本组一位','place',names,j,3)),
  plot:figure('南在上，东在左。金色为所选方位，蓝色标其余四隅。',294,art+circle(160,146,53,ink)+
   text(160,132,corner?'四隅':'第'+(j+1)+'位',blue,14)+text(160,163,word(corner?0:j),gold,21))+
   compare('八节之一',word(0),'展开范围',corner?'不另起六位':word(0)+'至'+word(5)),
  caption:'四正各取六位，跨过年序末尾再接开头。',bodyText:corner?'本位用来标季节开端，也能在相邻四正的分段里找到。':'只从此处分列六个节气，方向和节气须分别读。',
  contrast:'这是传统记法，不从节气日期推出个人状况。',bids:(corner?'ARREHTMH ARZVGN79':'ARQ4MCWA AR746DB8 '+['ARW2QYPT', 'ARWH2NDF', 'AR9NQYPQ', 'ARU2P3VM'][i/2])+' ARD2AU38',
  quiz:['所选位置另起六位吗？',['是','否'],corner?1:0,'四隅不另起一组。'],
  links:[reading('另查节气页',54,{solar:(start(i)+(corner?0:j))%24}),reading('另看季节归类',55,{season:Math.ceil(i/2)%4})]}
}
function dials({spoke:i,scale:k,units:u},c){
 const {cycle,months}=c.yi
 const unit=k?'月内一段':'年内一月'
 const mark=u?k?phaseAt(i):months[i]+'月':'第'+(i+1)+'位'
 const marks=cycle.map((word,n)=>{
  const at=r=>polar(n+6,12,r,160,159),t=n===i?gold:mint
  return line(...at(64),...at(115),n===i?gold:ink,n===i?3:1)+
   circle(...at(110),k?3:6,k?ink:t)+circle(...at(67),k?6:3,k?t:ink)+text(...at(139),word+'卦',t,word.length>1?12:13)
 }).join('')
 return {title:cycle[i]+' · '+(u?unit:'只看次序')+' · '+mark,
  controls:row('锁住一个符号','spoke',cycle.map(name=>name+'卦'),i,4)+row('外圆到内圆','scale',['年内','月内'],k,2)+row('显示尺度','units',['只看次序','标注'],u,2),
  plot:figure('一根金线保留同一符号。大圆点表示选中哪一圈。',317,marks+
   text(160,145,cycle[i],gold,19)+text(160,177,mark,mint,14))+
   compare('当前一格',u?unit:'第'+(i+1)+'位','刻度说明',u?k?'只画盈亏，天数待核':'按传统月序排列':'已收起'),
  caption:'外圈读月序，内圈只示意月中变化。两圈的起止不能按图换算。',bodyText:'月内的等距位置只为方便比较，不对应实测月相或某日。',
  contrast:'此处不接日历、经气和治疗时机。',bids:(k?'ARZNV4YY BRUYCRVD':'ARB78J4A ARFMWFLN')+' ARRD6AU8 BR3TD6WA',
  quiz:['只凭这条金线能换算实际的日期吗？',['可以','还不能'],1,'图上同一位置表示便于比读。'],
  links:[reading('重看同一位',32,{spoke:i,scale:k?1:2}),reading('一天和一年',108,{spoke:i,scale:2})]}
}
function divide({plan:k,units:u}){
 const label=['简计','带余分'][k]
 const measure=k?'六日加八十分之七日':'六日'
 return {title:'四正以外 · '+(u?label:'保留分组'),controls:row('分日约定','plan',['简计','带余分'],k,2)+row('收放单位','units',['只列分组','显示计数'],u,2),
  plot:ledger([['四正卦','各看六位的节气'],['另六十卦','十二组，每月配五卦'],['月中一例','复与十一月相配'],['每卦记日',u?measure:'数值收起']]),
  bodyText:'用六十卦安排分日时，略去余分和留下余分的结果有差异。',caption:'这个按月分组的例子没有列出全部卦序。',contrast:'历制差别与置闰另待核实，不能据此推算真实日期。',
  bids:'ARTKQ6L6 ARP8DBKJ ARB78J4A AR7ZFSJ3 ARD9FSW7',
  quiz:['两种记法能按相同日数互换吗？',['能','不能'],1,'简计略去了每卦另附的余分。'],
  links:[reading('先对读旧课的计时',54,{role:0}),reading('另问月候',86,{ruler:1})]}
}
export const seasonDials=studio(124,{dir:6,place:0,spoke:0,scale:0,units:1,plan:0},'PARZVGN79 PARQ4MCWA PARTKQ6L6 PARD2AU38 PAR8P4DWE PAR6QAPJS PARRD6AU8 PAR7YZ3EZ PBRUYCRVD PBR3TD6WA',
 'R30.0 R30.2 R30.3 Q14.1 Q14.2',[
 ['八节与四正',eight],['年内与月内',dials],['纪日约定',divide]
],(s,k,n)=>{
 if(k==='dir')s.place=0
 s[k]=n
})
