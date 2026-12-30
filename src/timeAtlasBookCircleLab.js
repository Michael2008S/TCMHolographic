import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'
import {angleAt,partAt,ordinal,symbolAt,share,sampleView,rings,six} from './timeAtlasBookCircleSample.js'

const modes=['整圆','径线','三画','小点','极与序']
const menus=[['只留名称','看轮廓','未分'],['直分','曲分','对径'],['初画','中画','上画'],['撤去两点','讲互含','另约起点'],['标尺','过界','复的两读']]
const places=[...'甲乙丙丁戊己庚辛']
const samples=['界前','界上','界后','格中']
const noTime=['推出时序','次序还要单独约定。']
const noValue=['读出强弱','没有给出个人记录或身体数值。']
const noBits=['推出三画','逐层分格的规则尚未给出。']
const noArea=['查整体面积','这一问不比较两色的总面积。']
const noName=['名称就能定','一个名称不能决定这里的画法。']

function whole(s){
 const j=s.stage
 const a=[['另查图形','只见术语时，分界和画法还没有选定。'],['轮廓闭合','从外形能看出封闭，转向是另一问。'],['尚未分区','这里只留整体，无从数其中的格。']][j]
 return {art:()=>j?sampleView(s):figure('只有术语，无图形',90,text(160,46,'太极 · 术语',blue,19)),
   given:['只说太极，未配图。','面前只画一圈。','暂按未分来理解。'][j],extra:'先分清用词、形状和解释。图可以辅助认出结构，不能补写未给的说明。',
   questions:[ask('目前能确定什么？',j,a,noName,noBits),
     ask('若要沿图讲先后，第一步要什么？',2*j,['另定起点和方向','一个圆没有注明从哪里走。'],noValue,['只需加粗','线条粗细不规定先后。'])],
   witnesses:['Q23.0 名称与图形'],sources:[['PARZVQS65',['PARWQ79ZE','ARYGZSYA'],'PARC9FCBW'][j],['PARW8E7CM','ARCHPBRP']],
   link:reading('另看整圆的含义',21,{tab:0,focus:0})}
}
function measure(s){
 const j=s.stage,a=angleAt(s.slot,s.edge),width=share(a,j!==0)
 const index=width==null?3:width===.5?2:width>.5?1:0
 const parts=[['深段长','浅段少于一半。'],['浅段长','浅段多于一半。'],['两段等长','截点恰好落在半径中点。'],['沿着界线','直分时，径线与分界重合，先不分给任何一边。']]
 const miss=k=>[parts[k][0],['要有更长的深段。','需要浅段更长。','两段长度须相等。','只有直分重叠才单列。'][k]]
 const second=j===2?ask('对面蓝线的浅段同金线有什么关系？',s.slot,['合计一条半径','两条半径上同一距离的颜色互补。'],
   ['总是相同','只有恰好各半时才相等。'],noBits):
   ask('改变取样位置，哪项能保持？',s.slot+j,['两色等面积','两色在每个同心小圆上各占半圈。'],['浅段总等长','从不同方向取样，不保证所得长度一样。'],noBits)
 return {art:done=>sampleView(s,done),given:'沿金线量一条半径。直分取上下直径。曲分让每层的界线随半径转过不同角度。',
   extra:'这是观络设计的等面积图。沿线只量颜色的长度，中心不另占长度。百分比只为读图。',
   questions:[ask('金线从圆心到边缘，两色怎样比？',s.slot+s.edge,parts[index],miss((index+1)%4),miss((index+2)%4)),second],
   witnesses:['Q23.3 全图和局部'],sources:[['PARG5R2T5','AR96U8ZW'],'PAR6CU7AK',j===2?'PARQ4WT5A':'PARG5R2T5'],
   link:reading('回到边界和再分',21,{tab:0,focus:3})}
}
function strokes(s,yi){
 const {slot,edge,stage:j,reverse:r}=s,cell=partAt(slot,edge),sign=symbolAt(cell,r,yi)
 const code=yi.bits[sign],bit=code[j]==='1',names=menus[2]
 const choice=k=>k?['连画','浅色带在这一层不断开。']:['断画','深色一层按约定画成两短段。']
 const one=ask(names[j]+'怎样画？',cell+j,choice(bit),bit?['断画','再看这一层，深色才断开。']:['连画','要在浅色那一层才画连线。'],noArea)
 const check=n=>{
   const word=yi.early[n]
   const wrong=[...code].findIndex((v,k)=>yi.bits[word][k]!==v)
   return [word,wrong<0?'按内、中、外三层，从下往上画成'+[...code].map(v=>v==='1'?'连':'断').join('、')+'。':'先重看'+names[wrong]+'。'+word+'在这一层应该是'+(yi.bits[word][wrong]==='1'?'连':'断')+'画。']
 }
 const index=yi.early.indexOf(sign)
 const two=j===2?ask('按这三层，哪一组吻合？',cell+2*j,check(index),check((index+1)%8),check((index+4)%8)):
  ask('只读到这里，八组中还剩几种可能？',cell+j,[j?'两种':'四种',j?'还剩外层未读，末画可连可断。':'中层和外层各能选连或断，两两组合。'],
   [j?'四种':'两种','先数已经确定的画，再看还有几层没读。'],['唯一一种','还缺至少一画，无法唯一确定。'])
 const n='震离兑乾'.indexOf(sign)
 return {art:done=>rings(s,yi,done),given:'内层作初画。浅连深断，深灰空带还没展开。下方的画从下往上读。',
   extra:'可按符号跳回相应格中。重选读向时先看序号，取样线不动。找对面要再核对三层是否逐一相反。',
   questions:[one,two],witnesses:['Q23.2 分层取法',...(n<0?[]:[['R04',n,'核对 · '+sign]])],
   sources:[['PARABEGL2','ARNRGU5Q'],'PAR8HH9NT',['PARW8GQMJ','ARCBK36G'],['PARMR9NR7','ARR3LW4R'],j===2?['PARQ4WT5A','ART8L27Z']:'PARW8GQMJ'],
   link:reading('对看两画的上下',80,{tab:0,bits:parseInt(code.slice(0,2),2),phase:1})}
}
function eyes(s){
 const j=s.stage
 const role=[['保留两分','两色分界没有随小点消失。'],['彼此含有','在一色中标另一色，只为说明互含。'],['按约定起读','起点由图上另加的标记指定，不能只看小点的颜色。']][j]
 return {art:()=>sampleView(s),given:['保留曲分，暂不点出两眼。','加上两眼，这次只问互藏。','两眼位置不动，约定从上方标记起读。'][j],
   extra:'指示起点和借点谈互含，各有各的提问。对径格互补还要看另一套分区。',
   questions:[ask('这一幅所问能读到什么？',j,role,noBits,noValue),
    ask('再问下一层怎样画，还要什么？',j+2,['另给划分法','小点不能代替每一层的读法。'],['数两处小点','点的个数不规定下一层。'],noName)],
   witnesses:['Q23.1 点在图中何处'],sources:[['M08','ARZG73J2'],['PARR9CYSE','ARLHQ597'],'PAR7TQAWF'],
   link:reading('转入鱼眼换轴',64,{tab:0,eye:1})}
}
function turns(s,yi){
 const j=s.stage,r=s.reverse
 if(!j)return {art:()=>figure('从左到右的一条标尺，金色在中间。',122,
   line(34,56,286,56,blue)+[0,1,2,3,4].map(i=>line(34+i*63,39,34+i*63,73,i===2?gold:mint,3)).join('')+
   text(160,98,'指定参照',gold)),given:'在这一次讲解里，极字用来立一个参照。',extra:'改问转折，要再给方向和前后位置。',
   questions:[ask('金色线给了什么？',2,['参照位置','用它作比对基准。'],noTime,noBits),
    ask('能否仅从这一点读出增减？',1,['缺少前后','须观察两边，且约定从哪边来。'],['从中必增','中点只说明位置。'],['从中必减','没有过程可供核对。'])],
   witnesses:['Q23.0 名称与图形'],sources:['PAR2V5E6E','PARRPCX3U'],link:reading('换到消长问题',21,{tab:1,move:0})}
 if(j===2)return {art:()=>six(yi),given:'保持复的六画。甲问只看形，乙问另给消息次序，以复为首。',extra:'这里把次序写在题中。只看六画时，不能补出日期。',
   questions:[ask('甲 · 连画处在哪里？',1,['最底一画','初画在下。'],['最上一画','最上面是两短段。'],['正中两画','中间两画都断开。']),
    ask('乙 · 为什么能放在首位？',1,['给了顺序','题目另给了排序规则。'],['由形得日期','形状不包含日历。'],noArea)],
   witnesses:['R30.0 消息次序'],sources:[['PARHZK9UF','AR7XQZ3T'],['PAR7VXKTV','ARDECWDH'],['PAR7VXKTV','ARAD7MLM']],link:reading('对照复的时位',32,{tab:0,spoke:0,scale:0})}
 const k=partAt(s.slot,s.edge),prev=(k+(r?1:7))%8
 const trace=i=>yi.bits[symbolAt(i,r,yi)][0]==='1'?'连':'断'
 const before=trace(prev),now=trace(k)
 const label=before===now?'保持':before==='连'?'连转断':'断转连'
 const which=x=>[x,x===label?'前格为'+before+'，本格为'+now+'。':'按本次读向，从前格的初画读到本格。']
 return {art:done=>rings({...s,stage:0},yi,done),given:'在序列中从第 '+(ordinal(prev,r)+1)+' 格读到第 '+(ordinal(k,r)+1)+' 格。只核初画。',
   extra:'过分界只说明跨格。画有没有变化，需要把前后两格放在一起。第八格之后接第一格。',
   questions:[ask('沿本次方向，初画怎样变化？',k,which(label),...['保持','连转断','断转连'].filter(x=>x!==label).map(which)),
    ask('初画的转折靠什么确认？',k+1,['相邻格比对','先定方向，再读两个位置。'],['只看一格','单格没有给出前后。'],noArea)],
   witnesses:['Q23.2 分层取法'],sources:[['PAR2V5E6E','ARBQNCMP'],['PARRPCX3U','ARK67PQW'],['PARRPCX3U','AREAPRBH'],'PARHZK9UF'],link:reading('另看一站与前后',141,{span:2})}
}


function problem(s,c){
 const {mode:m,stage:j,slot,edge,reverse:r}=s,yi=c.yi
 const p=[whole,measure,strokes,eyes,turns][m](s,yi)
 const circle=m===2||m===4&&j===1,choose=m===1||circle
 const guide=r?'戊格起，逆时针数':'甲格起，顺时针数'
 const where=places[slot]+' · '+samples[edge]+'。上方甲格起，甲到辛固定顺时针。'
 return {focus:modes[m]+' · '+menus[m][j],subject:'整圆与局部',questions:p.questions,
   controls:row('同一张图另问','mode',modes,m,5)+row('展开到哪一步','stage',menus[m],j)+
    (choose?row('按固定位置选格 · 上方为甲','slot',places,slot,4)+row('相对本格起界','edge',samples,edge,4):'')+
    (circle?row('改动序号和配列','reverse',['甲起顺数','戊起逆数'],r,2):''),
   diagram:done=>p.art(done)+compare('所问',p.given,choose?'取样约定':'另读',choose?where+(circle?guide+'。界线归顺时针侧。':''):p.extra)+
    (m===2?row('按名反查三层 · 移到格中','symbol',yi.early,done&&j===2?yi.early.indexOf(symbolAt(partAt(slot,edge),r,yi)):-1,4):''),
   before:circle?guide+'。取样线碰到边界时，归给纸面顺时针一侧。内层为初画，浅连深断。':choose?'图中取样以正上方为零。转动金线观察两色。':'同一图形可以用来回答不同问题。先看当前给出的约定。',
   instruction:p.given,after:p.extra,
   sources:p.sources,witnesses:p.witnesses,
   links:[p.link,reading('复原到整圆之前',180,{mode:0,stage:0}),reading('同线改读'+(m===1?'三画':'曲分'),180,{slot,edge,reverse:r,mode:m===1?2:1,stage:m===1?2:1})],
   quiz:['同一分区里再移动一点，沿线比例和画数必定一起变吗？',['必定','不必','要数小点'],1,'曲线取样可连续改变，画数按层和格来读。']}
}
export const circleLab=evidenceLesson(180,{mode:0,stage:0,slot:0,edge:3,reverse:0},problem,(s,k,n,c)=>{
 if(k==='nextPair'){s.stage=(s.stage+1)%3;if(!s.stage)s.mode=(s.mode+1)%5;return}
 if(k==='symbol'){
   const slot=places.findIndex((_,i)=>symbolAt(i,s.reverse,c.yi)===c.yi.early[n])
   if(s.mode===2&&s.stage===2&&s.slot===slot&&s.edge===3)return false
   Object.assign(s,{mode:2,stage:2,slot,edge:3});return
 }
 if(!['mode','stage','slot','edge','reverse'].includes(k))return false
 if(k==='mode')s.stage=0
 const last=partAt(s.slot,s.edge)
 s[k]=n
 if(s.mode===1&&k==='edge')return 'first'
 if(s.mode===2&&(k==='edge'||k==='slot')&&partAt(s.slot,s.edge)===last)return false
},'五行时位',[
 '分层模型和曲线是观络的教学约定。三画与复沿用原有画组。',
 '曲分逐圈量长度，分层逐格读画。小点、形状与序位各有一种问法。',
 '分层从内向外，画从下向上。改变起位会重排序号和符号，甲到辛的纸面格不动。',
 '没有分区就不推三画。只见一个转折点，不补前后的方向。'
])
