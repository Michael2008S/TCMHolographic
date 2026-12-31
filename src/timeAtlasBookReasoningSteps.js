import {row,figure,text,line,circle,compare} from './timeAtlasStudyKit.js'
import {maps} from './timeAtlasBookFigurePractice.js'
import {reading,gold,mint,ink,blue,rose} from './timeAtlasSeminarKit.js'
import {arrow} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const stages=['观察','解释','试拟','第三例','修订']
const methods=['借义','归纳','回推','复核']
const supplies=['图文俱在','乙复述甲','撤去旁注','撤去图','只见一端','观察者换序','遮住数签']
// Swapping the display order and hiding the count leave both examples intact.
const evidence=d=>d===5||d===6?0:d
const settings=['原样核对','另换一例','换时段','换地点','换对象','丙未到']
const topics=['取象','藏象','方象']
const aims=['核对图中','讨论取义','要求实测']
function material(t,c){
 if(t===0)return {
   items:['枝头上举','芽尖朝上','枝梢上挑','枝梢下垂'],
   trait:'末端朝上',models:['借伸展说向上','借朝向说起势'],kind:'枝梢',
   distinct:'姿态与生长过程仍有区别。换一个比方不会多出一次观察。',
   missing:'由自然景物转到人体，需要另取人的记录。枝的方向无法说明某人的变化。',
   link:reading('重看枝条的不同特征',152,{object:0,left:1,right:2}),
   refs:[['PBRT4QHHH','BR695KW7'],'PARTFW7RK',['PARG5TWE9','AR32YHAD'],['PARBQSKZD','ARJBCFGB'],['PAR938B2F','ARZUR25N']]}
 if(t===1){
   const path=e=>c.waterEdges[e].slice(0,2).map(i=>c.waterNodes[i][0]).join('→')
   return {items:[6,7,10,11].map(path),
     trait:'起点在肺',models:['借分支谈分工','借起点看联系'],kind:'水路',
     distinct:'只看起点，便舍去了去向差别。图上两个分支各自是一个例子。',
     missing:'传统水象和现代研究里的水即便同名，仍要交代测量对象、方法和记录。',
     link:reading('回到水液分路',160,{edge:10,trace:0}),
     refs:['PARSTWNAA','PARVW85Z2',['PARD72NZ7','ARQK78SB'],['PARJZH9EL','AR64NC5L'],'PBRHZFARM',['PBR7UK92A','BRXGEF7Y']]}
 }
 const m=maps[1]
 const ends=i=>m.wires[i].slice(4,6).map(k=>m.pins[k][2].split(' ')[0]).join('连')
 return {items:[2,3,4,1].map(ends),
   trait:'一端是丁',models:['借连结说协调','借共点说聚合'],kind:c.layouts[1][1],
   distinct:'丁和多处相接。能数的是图内连线，协调是另加的意思。',
   missing:'图中的线没有记录效果。测量要另有研究对象、可比较的指标和相应资料。',
   link:reading('查方图原有连线',150,{chart:1,spot:3,phrase:0}),
   refs:[m.refs[2],'PAR7ZS8XY',['PARBS9RVS','ARLQR6ML'],'PAR79UJVH',['PAR4AEXCJ','ARZBN23K']]}
}
function reasoning(s,x){
 const {supply:d,third:j}=s
 // These conditions are evaluated in forward order, even on the
 // return trip. A later counterexample cannot repair a missing premise.
 if(d===2)return [0,'没有旁注，图上无法查到约定采用哪一个比方。','撤回所借含义']
 if(d===3)return [0,'只有旁注，无法回看所指的图形特征。','撤回图上判断']
 if(d===4)return [0,'孤立一端没给出完整方向或两端关系。','先补全关系']
 if(d===1)return [1,'甲、乙同指一例，原定的两例归纳无法开始。','限于单例']
 if(j===1)return [2,'第三例与试拟的特征不符。保留前两例，撤回全都符合的说法。','限于前两例']
 if(j===5)return [2,'尚无第三张卡，不用预期填补这张空位。','第三例待查']
 if(j>1)return [2,'设定改变了'+['时段','地点','对象'][j-2]+'。在新范围重新核对。','另列新条件']
 return [-1,'眼前三项都能核到“'+x.trait+'”。没有看过的材料仍不能包入。','暂留三例']
}
function interpret(s,x){
 if(s.supply===1)return '乙的复述只指向甲。换一个说法仍在谈甲的这一例。'
 if(s.supply===2)return '不能替空栏选一个模型。'
 if(s.supply===3)return '甲乙只剩旁注，先找回图才能核对所指。'
 if(s.supply===4)return '甲乙各见一端，先补齐另一端，再看方向和关系。'
 return x.distinct
}
function verify(s,x){
 const {aim:r,supply:d,model:m}=s
 const words=['图内可核','可作讨论','还须外证']
 let correct,reason,askFor
 if(r===0){
   correct=d===3||d===4?2:0
   askFor='单看甲图，能否核对“'+x.trait+'”？'
   reason=correct===2?'还缺能看全这项特征的图。':'看甲这一张的完整关系即可，不依赖其他卡和数签。'
 }else if(r===1){
   correct=d===2||d===3||d===4?2:1
   askFor='在甲的材料中，所说的比方能谈到哪一步？'
   reason=correct===2?'原来的图、完整关系或旁注有缺，要先补入依据。':x.models[m]+'，只讨论甲图能否支持这一读法。'+interpret(s,x)
 }else{
   correct=2
   askFor='若要实测人体变化，现成资料够吗？'
   reason=x.missing
 }
 const option=i=>[words[i],i===correct?reason:['必须能从给出的完整图上直接核对。','比方要同时看图和说明，不能当作观测值。','先看当前问题所需的材料是否真的缺了。'][i]]
 return ask(askFor,s.topic+r+correct,option(correct),option((correct+1)%3),option((correct+2)%3))
}


function problem(s,c){
 const {topic:t,supply:d,third:j,model:m,aim:r,station:k,reverse:h}=s
 const x=material(t,c)
 const [broken,why,revision]=reasoning(s,x)
 const firstLabels=['借义处','归纳处','回推处','三步都可接']
 const target=broken<0?3:broken
 const item=i=>[firstLabels[i],target===i?why:['先查所借的共同点和说明是否都在。','核对是否真的给出两例。','要在同一条件下核对丙，仍需先过前两步。','每一段都得有相应材料，暂不把结论扩大到图外。'][i]]
 const alt=target===3?2:3
 const first=ask('先从观察往下读，哪一步率先受阻？',t+evidence(d)+j,item(target),item(alt),item((target+1)%3))
 const second=verify(s,x)
 const view=d===3?'图已收起':d===4?'只留局部':'看完整图'
 const half=t===0?'一段枝条':t===1?'肺':'丁'
 const examples=x.items.slice(0,2).map((name,i)=>d===3?'图未列':d===4?half:d===1&&i?'复述甲':name)
 const order=d===5?[1,0]:[0,1]
 const third=j===5?'尚无材料':x.items[j===1?3:2]
 const note=d===2?'旁注已收起':x.models[m]
 const proposed='同条件试问，丙也有“'+x.trait+'”吗？'
 const nums=d===6?'数签收起':d===1?'两签同源':'两例分列'
 const details=[
   '甲与乙分开看。'+(d===5?'这次先摆乙，甲的记录不变。':d===6?'不借现成数签，仍可逐张检查。':d===1?'乙的内容从甲转写而来。':'本问只看这两张卡各自给了什么。'),
   note+'。'+interpret(s,x),
   proposed+' 这是用两例试拟的说法，仍要拿丙来核。',
   '丙的设定为“'+settings[j]+'”。只改这一项。试拟时的前提还在吗？',
   '若有反例，要保留不合之处，再限缩或撤回。若缺材料，先写明缺什么。']
 const rows=[h?'R32.1 由设想到观察':'R32.0 由观察到解释','R32.3 范围']
 if(j===1)rows.push('R32.2 再试新例','R33.1 条件改变')
 if(t===0)rows.push('R33.0 取共同点','R38.0 次序相似')
 if(t===2)rows.push('R38.1 图式比较')
 if(r===2)rows.push('R33.2 验证条件')
 if(d===6)rows.push('R38.2 次数和范围')
 if(d===1)rows.push('R28.2 统计来路')
 if(j>=2&&j<=4)rows.push(j===2?'R28.0 时间条件':'R28.1 时地条件')
 const source=[
   ...(d===5?[['PBRT9CU3L','BRG2ZFET']]:d===6?[['PARBS9RVS','ARLQR6ML']]:d===4?[['PARVW85Z2','BRDXMYKL'],'PAR4AEXCJ']:d===2||d===3?['PAR7ZS8XY']:[['PARH52CZW','ARN8EJT6']]),
   ...[[['PARAW9PC2','ARN9DNHS']],['PAR6NKKN8',['PARRYY78K','ARLJSH9S']],[['PARYZSPRM','ARPZS5A6']],[['PARW8DDXN','ARFXC4C9']],[['PARNXWKTW','ARJBCFGB']],[['PARH52CZW','BRNXB9QC']]][j],
   ...[['PARVJK72D','PAR6PJ288'],[['PBRT4QHHH','BR2W5BP4'],['PARJZH9EL','ARYWG6L4']],['PAR2VJNUW',['PARBFZ3KC','ARCL9KMV']]][r],...x.refs]
 return {focus:x.kind+' · '+(h?'倒查':'顺读')+' · '+stages[k],subject:'从例到说法',questions:[first,second],
   controls:row('用同一套步骤','topic',topics,t,3)+row('前两张材料','supply',supplies,d,3)+
     row('第三张 · 单改条件','third',settings,j,3)+
     (d===2?'':row('旁注所取','model',['读法甲','读法乙'],m,2))+
     row('第二问的范围','aim',aims,r,3)+row('只换阅读方向','reverse',['顺读','倒查'],h,2),
   diagram:done=>{
     const seq=h?[4,3,2,1,0]:[0,1,2,3,4],pins=[]
     let art=text(160,13,'课堂例子 · '+view+' · '+nums,blue,13)
     order.forEach((id,i)=>{
       art+=text(79+i*162,40,'甲乙'[id]+' · '+examples[id],id?blue:mint,14)
     })
     art+=line(9,59,311,59,ink)
     const briefs=['甲乙两签',note,x.trait+'？',third,done?revision:'核对后再看']
     seq.forEach((id,i)=>{
       const y=88+i*55
       pins.push([48,y,'station',id,stages[id],k===id,84,gold])
       art+=text(220,y,briefs[id],k===id?gold:mint,13)
       if(i===4)return
       const edge=Math.min(id,seq[i+1]),alert=done&&broken===edge
       const tone=alert?rose:blue
       art+=arrow(106,y+3,106,y+50,tone)+text(135,y+27,(h?'查':'')+methods[edge],tone,12)
       if(alert)art+=circle(168,y+27,4,rose,rose)+text(214,y+27,'先查此处',rose,12)
     })
     const alt=seq.map(id=>stages[id]+' '+briefs[id]).join('，')
     return figure((h?'倒查':'顺读')+'。甲 '+examples[0]+'。乙 '+examples[1]+'。'+alt+(done&&broken>=0?'。先查'+methods[broken]:''),340,art,pins)+
       compare('点选 · '+stages[k],done&&k===4?why:details[k],'试拟与核对',proposed+' 丙所处条件为“'+settings[j]+'”。')
   },
   before:'前两张是不同例子还是复述？以两例提出一项临时设想，再找丙核对。顺读和倒查只改查看次序。',
   instruction:'先按观察到解释、解释到试拟、试拟到丙的顺序找缺口。第二问另查材料能否回答所问。丙的时间、地点与对象属于课堂假设。',
   after:'红点标出从观察出发首先受阻的一步。归纳限于给出的几例。图上可核对的关系、可以讨论的解释和需要另取的实测资料分开处理。',
   sources:source,witnesses:rows,
   links:[x.link,reading('对照两种记录口径',167,{window:d===1?1:3,study:j===4?4:0}),
     r===2?reading('再问研究设计',120,{tab:2}):reading('前提不足还是抵触',165,{left:j===1?2:j===5?1:0})],
   quiz:['让乙复述甲，再上调独立例数，推理会从哪里出错？',['归纳','调换顺序','核对数签'],0,'两张卡可以来自同一例。计入独立例子之前要查来路。']}
}
export const reasoningSteps=evidenceLesson(185,{topic:0,supply:0,third:0,model:0,aim:0,station:0,reverse:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.third=(s.third+1)%settings.length;s.aim=(s.aim+1)%aims.length;return}
 if(!['station','reverse','supply','topic','third','model','aim'].includes(k))return false
 const same=k==='supply'&&evidence(s.supply)===evidence(n)
 s[k]=n
 if(same||k==='station'||k==='reverse')return false
 if(k==='third')return 'first'
 if(k==='aim'||k==='model')return 'second'
},'图式查读',[
 '推理用的是课堂练习。借义和由例试拟都须交代来路。',
 '先核对图的两端，再看解释、例数和第三项条件。',
 '回推只检验眼前例子。另问测量，要另有方法、定义和记录。',
 '遇到缺项或反例先保留原样，缩小判断的范围。'
])
