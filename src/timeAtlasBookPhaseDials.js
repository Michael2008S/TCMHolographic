import {row,figure,text,line,compare,path,polar,circle} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const years=[2024,2025,2026,2027,2028,2029]
const seasons=[...'春夏秋冬']
const scales=['四时','主气','年序']
const gaps=['前一分钟','交节当刻','后一分钟']
const starts=['外圈 · 立春起，每六格一季','内圈 · 大寒起，每四格一步','外沿 · 立春列第一格']
const records=['年说','再述','甲站','乙站','历名']
const outcomes=[
 ['尚无观察','对节律的一般说明，没有现场登记。'],
 ['仍是一次引说','讲年度再用来讲人体，问题有两种。引说的来路只有一个，没有实测。'],
 ['本次甲站','核对地点与时点后，只能确认这一条课堂模拟记录。'],
 ['站点不同','先核站名。方位接近也不能把乙站的一次记录移到甲站。'],
 ['不能换算','仅有历名，还缺起算点和换算规则。'],
 ['时点不同','甲站虽相同，表上的时点与指针有别。']
]
function clockFace(t,c,scale,done){
 const point=(n,r)=>polar(n,24,r,160,145)
 const arc=(n,width,r,color,weight)=>{
   const from=point(n+.08,r),to=point(n+width-.08,r)
   return path('M'+from+' A'+r+' '+r+' 0 0 1 '+to,color,weight)
 }
 let art=circle(160,145,114,ink,'none')
 for(let j=0;j<4;j++){
   const selected=t.season===j
   art+=arc(j*6,6,101,selected?gold:ink,23)+text(...point(j*6+3,101),selected&&!done&&scale===0?'？':seasons[j],'#062025',15)
 }
 for(let k=0;k<6;k++){
   const selected=k===t.k
   art+=arc(4*k-1,4,70,selected?gold:blue,21)+text(...point(k*4+1,70),selected&&!done&&scale===1?'？':c.calendar.qiNames[k],'#082328')
 }
 for(let i=0;i<24;i++){
   const color=i===t.i?gold:i%3?ink:mint
   art+=line(...point(i,115),...point(i,123),color,2)
   if(i%3===0)art+=text(...point(i+.5,135),String(i+1),mint,12)
 }
 for(const [from,to]of [[48,59],[81,89],[113,124]])art+=line(...point(t.i+.5,from),...point(t.i+.5,to),gold,2)
 art+=circle(...point(t.i+.5,124),5,gold,gold)+
    text(160,132,t.term.name,gold,19)+text(160,159,t.y+' 年',mint,14)
 const value=[seasons[t.season]+'季',c.calendar.qiNames[t.k]+'气','第'+(t.i+1)+'格'][scale]
 const alt='同一指针。'+t.term.name+'。外圈分四季，内圈分六步。'+starts[scale]+(done?'。落在'+value:'')
 return figure(alt,288,art)
}
const instant=(t,{dateOf,clock})=>dateOf(t.ms)+' '+clock(t.ms)
const order=i=>(i+1)%24
const term=j=>(j+23)%24
function problem({year:y,solar:z,edge:e,scale:l,record:r},c){
 const cal=c.calendar
 const t=cal.atTerm(years[y],z,(e-1)*60000),fixed=cal.atTerm(2026,23,0)
 const i=t.i,index=[t.season,t.k,i][l],count=[4,6,24][l]
 const item=n=>{
   const j=(n+count)%count
   const word=l===0?seasons[j]+'季':l===1?cal.qiNames[j]+'气':'第'+(j+1)+'格'
   const begin=[j*6,term(j*4),j][l]
   return [word,'按'+scales[l]+'从'+cal.terms[begin].name+'起算这一段。'+(l===1?'主气为'+c.climate[cal.qBase[j]]+'。':'')]
 }
 const first=ask('按'+scales[l]+'读，指针落在哪里？',i+l,item(index),item(index-1),item(index+1))
 const result=r===2&&fixed.ms!==t.ms?5:r
 const other=j=>[outcomes[j][0],['适合只有一般说明时选。','需要同一条引说再次出现。','须甲站、时间都相同并有记录。','须另一个地点。','须问到缺规则的换算。','须甲站已登记但时点有别。'][j]]
 const second=ask(r===4?'按这个历名能还原指针日期吗？':'先核甲站，再核时点，下卡能算什么？',r,
   outcomes[result],other([1,2,5,2,2,2][result]),other([2,0,3,0,1,3][result]))
 const sample=['讲一年中的节律，未给观测。','把上项再用来说明人的节律，未加观测。',
   '甲站 · '+instant(fixed,cal)+' · 有雨','乙站 · '+instant(fixed,cal)+' · 有雨','写着「阴阳历」，另提到年与月，未附规则。'][r]
 const time=instant(t,cal),termName=cal.terms[z].name
 const notes=['从四时说春，可再与五脏分配的说法对看。','六步的名称可以和三阴三阳对看，不代表已经记录了某种变化。','年内的分段可与经络的时位解释并读。共用刻度不能确定哪一说先有。']
 const step=order(z)
 return {focus:termName+' · '+gaps[e],subject:'同一时点分读',questions:[first,second],
   controls:row('以大寒为界的课堂年','year',years,y,3)+row('选择一步 · 再选交节','segment',cal.qiNames,Math.floor(step/4),6)+
     row('交节目标','within',Array.from({length:4},(_,j)=>cal.terms[term(step-step%4+j)].name),step%4,4)+
     row('指针停在哪里','edge',gaps,e)+row('只换读法','scale',scales,l)+row('下卡 · 虚构记录与旁说','record',records,r,5),
   diagram:done=>clockFace(t,c,l,done)+compare('指针 · 东八区',time+'，'+t.term.name+'。'+starts[l]+'。','下卡 · '+records[r],sample)+
     row('沿本课六年移动交节目标','move',['上一个','下一个'],-1,2),
   before:'圈内年份按大寒换年。两圈共用一个时点，等宽格只表位次。对看下卡时，先查站点再核时间。下卡日期不会跟随上图改变。',
   instruction:starts[l]+'。交节按观络时序近似计算。金色指针标出所属节气，圈内不按经过的天数分配角度。',
   after:notes[l]+(r===4?' 太阳的周年变化与月相的循环是两种参照，须另知怎样安排行历。':' 分期可比，历史影响仍需另查。')+'下卡为课堂示例，不预测天气或人的状态。',
   sources:[['PARA4ENTY','ARBHE6F6'],r===1?'PBR2Z67FN':'PAR9C5V8Q',r===2||r===3?'PAR7LRG6V':r===4?['PARFHWFED','ARYSZH72']:['PARAXN7KU','ARQN9Q6Q'],l===0?'PAR7YZ3EZ':l===1?['PAR7YZ3EZ','ARKHL3XG']:['PAR7YZ3EZ','ARPC93PN']],
   witnesses:['Q14.0 气变与观察',[['Q24',0,'四时与长夏'],['Q14',2,'常位和变化'],['R30',3,'更换尺度']][l],
    r===2||r===3?'R28.1 时与地':'R28.0 年份的范围'],
   links:[reading('移到目标交节后一分钟',149,{year:y,solar:z,layer:0,sample:0}),
     reading('按指针节气回时序课 · 沿用原年',54,{tab:0,solar:i,scale:1}),
     reading('另练记录的来路',164,{slip:[4,2,3,3,4][r]})],
   quiz:['两种说法都借四季说明问题，能确定哪一种借鉴了另一种吗？',['按季序可定','要另查材料','比较格数'],1,'共享分期不能代替历史证据。']}
}

export const phaseDials=evidenceLesson(178,{year:2,solar:23,edge:1,scale:1,record:0},problem,(s,k,n)=>{
 const p=order(s.solar)
 if(k==='nextPair'){s.scale=(s.scale+1)%3;s.record=(s.record+1)%5;return}
 if(k==='segment'){
   if(Math.floor(p/4)===n)return false
   s.solar=term(4*n)
 }else if(k==='move'){
   const next=(24*s.year+p+(n?1:-1)+144)%144
   s.year=Math.floor(next/24);s.solar=term(next%24)
 }else if(k==='within'){
   if(p%4===n)return false
   s.solar=term(p-p%4+n)
 }else if(['year','edge','scale','record'].includes(k))s[k]=n
 else return false
 if(k==='record')return 'second'
 if(k==='scale'||s.record!==2)return 'first'
},'五行时位',[
 '上图使用观络时序。举例用的年说、站名和观测由课堂拟定。',
 '外圈看四季，内圈看六步。年序只说明一个节气的排列位置。',
 '比较两条登记时要核对时点、站点和记录的性质。交节按东八区显示。',
 '只有历法的名称不能推出日期。两处借用同一说法不增加观察次数。'
])
