import {row,pick,group,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {inquiry,tag,ledger,arrow} from './timeAtlasSeminarInquiry.js'
import {gold,mint,reading} from './timeAtlasSeminarKit.js'

import {roundTables} from './timeAtlasBookRoundTables.js'

// 每条关系都可以回到课堂原有的分组，
// 只在选中后说明这一条。数字为课堂顺序，不代表药味数或服用顺序。
const groups=[
 {base:'BRQA9Z5F',sign:'从升降相兼说整体通达。另一些方论还从分工立说。',reason:'BRSGLLX4',
  edges:[
   [0,'一支向上','蝉蜕、僵蚕在原课同列，合读向上这一组。'],
   [1,'另一支下行','姜黄一侧与向上的一组相对，取降的方向。'],
   [2,'两向相合','作者把两个方向并置，归结到上下、内外互相沟通。']],
  words:[['引说 · 角色','先分主次和引导的任务，再看分工如何相接。','BRY9J89L'],
    ['作者 · 配合','换用布阵的角度，把成组的升与降合起来读。','BRSGLLX4']]},
 {base:'BRSXPHKU',sign:'另用光照驱散阴霾的意象解释方名。',reason:'BREYKNCH',
  edges:[
   [0,'里面的起点','从精与髓的层次起读。'],[0,'内侧另一步','血的一层与前一层并在里面讨论。'],
   [1,'由内过渡','阳和血的关系用来解释内外衔接。'],[2,'向外一层','皮与膜之间另列一层。'],
   [2,'最外一层','腠理和卫的一层收在外端。'],
   ...['精髓','阴血','阳血','皮膜之间','腠理'].map((t,i)=>[3,'旁支连第'+(i+1)+'处','图中另有协调的一支连到'+t+'，不能把它读成第六层。'])],
  words:[['引说甲 · 主辅','先确定内层重点，再说明另一项为何辅助。','BR6ZWGBR'],
   ['引说乙 · 局部','所引解释集中在其中三项，没有逐层覆盖全图。','BR6BRP8E'],
   ['引说丙 · 配合','从内层的温养讲到温通，按分工解释各项。','BR8YF6UW'],
   ['作者 · 层次','里外有序展开，另列一支贯穿协调。','BRACA839 BREYKNCH']]},
 {base:'BRWNZJZM',sign:'滚石的比拟强调顺势向下，不能改画成外散。',reason:'BRYK9MZ3',
  edges:[
   [0,'上端起读','上端把清上与痰的来由连在一起。'],
   [1,'上段至中段','接到中段的第一层，转问积痰。'],
   [1,'中段再下','中段另一项以沉降顺气来解释。'],
   [2,'下段与出口','下端收在为下行开路这一层。']],
  words:[['引说 · 分工','分别看中段与下端承担什么作用。','BRB8HE5T'],['作者 · 取势','连续几层同向，作者借向下的势来统合。','BRYK9MZ3']]},
 {base:'BRXZWC5H',sign:'一说从秋、金、白与凉降的联系解释方名。',reason:'BRV4KTXB',
  edges:[
   [0,'主线平列','主线上一项着眼于清，另一项兼说润。'],[0,'主辅互参','主线上下有相应的支撑，两边要合读。'],
   [1,'第一条旁支','甘味的缓和作用被用来说明为何让主线有所停留。'],
   [2,'第二条旁支','另一支解释怎样兼顾胃，并不等于主线反转。']],
  words:[['引说甲 · 胃','从胃与津的角度解释共同方向。','BRV4KTXB'],['引说乙 · 材质','从质重与颜色等线索再作推论。','BR6XE24N'],
   ['引说丙 · 内外','将质与气分说，另有从内向表的解释，不能把它补画成图内箭头。','BR8LMLLN']]},
 {base:'BRGX2CJK',sign:'所引诸说把北方与水联系起来，其中一说再借坎的中爻释名。',reason:'BR6K6LYG BRBPHUQA',
  edges:[
   [0,'先定共同端','图中把温与水的关系放在主位。'],[1,'第一对互参','一支从土来理解制水，与主位相参。'],
   [1,'第二对互参','另一支说渗水与土的关系，和上一支的起点不同。'],
   [2,'向外一支','旁支取散的意思，与共同端相连。'],[3,'收回一支','又从收的一面讲配合。收与散各有侧重。']],
  words:[['引说甲 · 分支','分别从燥、淡、酸等角度理解各支。','BRUGBGAK BRJMUR95'],
   ['引说乙 · 卦象','从水中有阳的解释出发，谈动与静。','BR6K6LYG'],
   ['引说丙 · 方名','借北方与水的象征来谈全方。','BRBPHUQA']]}
]
const questions=['从何处起','向哪边读','借什么象']
const lens=[
 ['升降的两侧','上下相通','相反方向合读'],
 ['最里面一层','由里及外','多层相接'],
 ['上端','逐层往下','滚石的势'],
 ['两项主线','主线与旁支相参','名取秋金'],
 ['共用的主位','多支分别协同','北方与水'],
 ['中轴','两侧升降','以中带两轮'],
 ['中间的一组','上方与下行分别看','轴轮都在动'],
 ['中央','旁侧分升降，降另分两路','从中读两侧']
]
const letters='甲乙丙丁戊己庚辛'
const switcher=(s,c)=>row('选一幅关系图','chart',groups.map((_,i)=>s.named?c.layouts[i][0]:'图'+letters[i]),s.chart,3)
function graph(n,selected){
 const list=groups[n].edges
 const pins=list.map(([,label],k)=>[79+(k%2)*162,34+Math.floor(k/2)*64,'branchNo',k,(k+1)+' · '+label,k===selected,146])
 return figure('各项单独核查，顺序只供选读',Math.ceil(list.length/2)*64+4,'',pins)
}
// 所见方向只代表本题的读法。配合关系用无箭头的连线，
// 选中项也在标题和列表中标出，辨认时无须仅凭颜色。
function overview(i,k){
 const tone=j=>k===j?gold:mint
 const title='读图 · '+groups[i].edges[k][1]
 if(i===0){
  const left=k===1?mint:gold,right=k===0?mint:gold
  return figure(title,174,
   tag(75,29,'高侧',left,96)+tag(75,145,'低侧',left,96)+arrow(75,122,75,52,left)+
   tag(245,29,'高侧',right,96)+tag(245,145,'低侧',right,96)+arrow(245,52,245,122,right)+
   text(160,87,['向上读','向下读','两向合读'][k],gold))
 }
 if(i===1){
  const x=j=>32+j*64
  let art=text(32,16,'里侧')+text(160,16,k<5?'向外':'另接一处',gold)+text(288,16,'外侧')
  for(let j=0;j<5;j++){
   if(j)art+=arrow(x(j)-41,57,x(j)-23,57,tone(j))
   art+=tag(x(j),57,j+1,k===j+5?gold:tone(j),38)
   art+=line(x(j),74,x(j),121,tone(j+5),k===j+5?3:1.4)
  }
  return figure(title,176,art+line(32,121,288,121,k>=5?gold:mint)+
   line(160,121,160,131,k>=5?gold:mint)+tag(160,148,'协调支',k>=5?gold:mint))
 }
 if(i===2){
  let art=''
  for(const [j,name] of ['上端','上段','中段','下段','出口'].entries()){
   const y=26+62*j
   art+=tag(140,y,name,j===k||j===k+1?gold:mint,106)
   if(j<4)art+=arrow(140,y+21,140,y+41,tone(j))
   if(j===k)art+=text(222,y+31,'向下读',gold)
  }
  return figure(title,300,art)
 }
 if(i===3){
  return figure(title,161,
   tag(69,30,'主线甲',tone(0),108)+tag(251,30,'主线乙',tone(0),108)+line(123,30,197,30,tone(0))+
   line(160,30,160,80,tone(1))+text(209,57,'互参',tone(1))+
   [0,1].map(j=>{
    const x=69+182*j,t=tone(2+j)
    return line(160,80,x,80,t)+line(x,80,x,113,t)+tag(x,130,j?'旁支二':'旁支一',t,108)
   }).join(''))
 }
 return figure(title,224,tag(53,112,'共同端',tone(0),90)+
  ['互参一','互参二','向外','收回'].map((label,j)=>{
   const y=28+j*56,t=tone(1+j)
   const link=j<2?line(98,112,194,y,t):j===2?arrow(98,112,190,y,t):arrow(194,y,103,116,t)
   return link+tag(250,y,label,t,112)
  }).join(''))
}
function blind(s,c){
 const {chart:i,branchNo:k,named:a,showText:t,sourceNo:j,explain:e}=s
 const {edges,words,base,sign,reason}=groups[i],[spot,label,why]=edges[k]
 const [name,,,,nodes]=c.layouts[i],id=a?name:'图'+letters[i]
 const [heading,what,ids]=words[j]
 const current=nodes[spot]
 const external=t&&e
 return {title:id+' · '+label,controls:switcher(s,c)+
   group('互相独立的提示',pick('named',1-a,a?'遮住方名':'揭开方名',!!a)+pick('showText',1-t,t?'收起关系说明':'显示关系说明',!!t)+
     (t?pick('explain',1-e,e?'收起旁读':'打开不同解说',!!e):''))+
   (external?row('逐份查看论述','sourceNo',words.map(r=>r[0]),j,2):''),
  plot:overview(i,k)+graph(i,k)+ledger([
    ['本次选中',label,t?why:'只读方向与位置。'],
    t&&['课堂分组',current[2]+' · '+current[3],'按原有分组回看，不能用同组概括替代逐条解释。'],
    a&&t&&['方名另释',sign],external&&[heading,what]
  ]),caption:'选一条关系，看金色标记。箭头指示读图方向，平线或折线表示联系。',
  bodyText:t?why:'先复述两端的位置或方向。作者为何这样解释，暂不揭示。',contrast:external?'当前旁读只说明一份方论的侧重。它不能自动改变图内的关系。':'课堂图只记录文献的说理方向，没有把它投射为体内路线。',
  bids:base+(a&&t?' '+reason:'')+(external?' '+ids:''),rows:[0,2,1],more:'methods',
  links:[a&&reading('同处回节选',42,{tab:2,chart:i,spot}),a&&reading('回到八图中本处',24,{tab:3,chart:i,spot}),reading('再查一味与整方',65,{tab:0})],
  quiz:i===0?['能把这组关系直接解释成运轴行轮吗？',['不能','可以'],0,'还缺专门承担中轴的证据和两侧围绕它运转的方论。']:
   ['可以把图外的一份说法添加成图内的线吗？',['还须单独核对','可以直接加'],0,'图内配合与图外论述须分层。']}
}
function peerBids(c,i){
 if(i<5)return groups[i].base
 // 只保留当前参照图。另一侧的提问不应平白多出两个来源。
 return roundTables.render({...roundTables.initial,chart:i,mask:1<<(i-5)},c).bids.join(' ')
}
const placing=(x,y,label,side)=>tag(x,y,label,side?mint:gold,138)
function two(s,c){
 const {leftDiagram:a,rightDiagram:b,focusLine:f}=s
 const titles=c.layouts.map(r=>r[0])
 const start=lens[a][f],end=lens[b][f]
 const both=a>=5&&b>=5,neither=a<5&&b<5
 const selected=both?'两侧都有轴轮的文字依据。':neither?'两侧都须按各图所论来读。':'只有'+(a>=5?'左':'右')+'边有专门的轴轮解说。'
 const diagram=(n,side)=>n<5?reading('重读'+side+'边的分支',96,{chart:n,named:1}):reading(side+'边回圆转课',66,{chart:n,spot:0})
 const relief=n=>n<5?['上下两向','内外相接','逐层向下','主旁分读','一主多支'][n]:'轴轮分工'
 const note=(n,t)=>'当前问题是“'+questions[f]+'”。'+t+'应读作'+lens[n][f]+'。'
 return {title:'对照 · '+questions[f],controls:row('左边','leftDiagram',titles,a,2)+row('右边 · 选同一幅时两边对调','rightDiagram',titles,b,2)+
   row('两幅保持同一个问题','focusLine',questions,f,3),
  plot:figure('两边并列，概括各自的结构',108,
    placing(82,28,titles[a],0)+placing(238,28,titles[b],1)+placing(82,80,relief(a),0)+placing(238,80,relief(b),1))+
    compare('左 · '+questions[f],start,'右 · '+questions[f],end)+ledger(questions.map((q,i)=>[q,lens[a][i]+' ｜ '+lens[b][i],f===i?'当前问题':'',f===i])),
  bodyText:selected+note(a,titles[a])+note(b,titles[b]),
  caption:'换图时保留当前问题。两边逐项对读，名称取象和图内方向分别核对。',contrast:'取象相近，仍要分别交代分组与配合。不能据此认定两方能相互替代。',
  bids:peerBids(c,a)+' '+peerBids(c,b)+' BRNXDUE5 BRSSXUG9 BRWWQYMX',rows:[2,1],
  links:[diagram(a,'左'),diagram(b,'右'),reading('对比整方与一味',65)],
  quiz:['哪侧已给出中轴带动两轮的专门解说？',['只在左侧','只在右侧','两侧都有','两侧都缺'],both?2:neither?3:a>=5?0:1,selected+'起点在中央这一项还不够。']}
}
const notes=[
 ['课堂另拟 · 同一处有两组方向相对，读完仍需合起来解释。','分别向上和向下','到此为止','两向合读','有升降两端，未交代中轴与两轮。',0,0],
 ['课堂另拟 · 中间一组承担带动作用，两旁分别承担上行与下行。','中间先动','两旁分工','轴轮分工','有带动关系和两侧分工，较接近圆转课。',5,1],
 ['课堂另拟 · 几组之间彼此配合，另有一组协调。','起点未说','方向未说','信息不足','只讲协调，不足以决定里外、上下或中轴。',1,2]
]
function debate({noteNo:i,criterion:j},c){
 const [material,first,other,judgment,why,example,correct]=notes[i]
 const right=5+Number(i===2)
 const x=example<5?example:0
 const cards=['五图中的两向结构','圆转课的中轴结构','两类都先保留']
 const detail=['要知道谁从哪里起读。','只看到方向不同，不能据此补出带动关系。','互相配合是共同点，特有的分工要另找依据。'][j]
 return {title:'新材料 · '+letters[i],controls:row('换一段课堂材料','noteNo',['相对','带动','协调'],i,3)+
   row('只追问这一项','criterion',questions,j,3),
  plot:ledger([['课堂材料',material],['当前线索',[first,other,'没有指定取象'][j],detail]])+
    compare(c.layouts[x][0],lens[x][j],c.layouts[right][0],lens[right][j]),
  caption:'练习由观络另拟。先找当前材料真正交代的一项，再到两组图中试着反驳。',bodyText:'依据只用于说明对照图。练习文字不算引证。'+detail,
  contrast:'比较方论如何组织关系，不据此判断药物去向、适用对象或实际效果。',bids:peerBids(c,x)+' '+peerBids(c,right)+' BRNXDUE5 BRU28BUW',rows:[1,0,2],more:'methods',
  links:[reading('保留这两幅与问题',96,{tab:1,leftDiagram:x,rightDiagram:right,focusLine:j}),reading('另做一则四问',66,{tab:3})],
  quiz:['单凭这段课堂材料，先选哪一类作对照？',cards,correct,judgment+'。'+why],
  wrong:{0:'两向相反须有各自的方向。'+why,1:'还要核对承担带动的那一组。'+why,2:'检查材料有没有交代特有的分工。'+why}}
}
export const formulaDebates=inquiry(96,{chart:1,branchNo:0,named:0,showText:0,sourceNo:0,explain:0,
 leftDiagram:1,rightDiagram:2,focusLine:1,noteNo:0,criterion:0},'PBRSSXUG9 PBRLM3ER8 PBRANC6LA PBR3RSXMJ PBRU9WBE2 PBRMHW9ZA',
 'R32.3 R33.2 R38.1',
 [['逐线盲读',blind],['两图三问',two],['换段答辩',debate]],(s,k,n)=>{
  if(k==='chart'&&s.chart!==n)Object.assign(s,{branchNo:0,sourceNo:0,explain:0})
  if(k==='showText'&&!n)s.explain=0
  if(k==='leftDiagram'&&s.rightDiagram===n)s.rightDiagram=s.leftDiagram
  if(k==='rightDiagram'&&s.leftDiagram===n)s.leftDiagram=s.rightDiagram
  s[k]=n
 })
