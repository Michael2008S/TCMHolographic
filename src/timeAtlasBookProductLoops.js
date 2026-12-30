import {row,group,pick,figure,text,line,path,compare} from './timeAtlasStudyKit.js'
import {inquiry,ledger,tag,arrow,on,sources,present} from './timeAtlasSeminarInquiry.js'
import {mint,blue,gold,ink,reading} from './timeAtlasSeminarKit.js'

export const observations=[
 ['疼痛','问痛感是否尖锐，所指处是否固定。','BRV6SDFN'],
 ['肿块','区分局部肿胀与可以触到的积块。','BR7SSUW3'],
 ['出血','单列有关颜色、是否成块的叙述。','BRKG6ZXR'],
 ['外观','将唇、甲、舌等部位的颜色和斑点单列。','BR6E9FL6'],
 ['脉象','这里举脉的涩感和节律变化。','BRUES58B']
]
function stasis({look:i,mask:m,forward:f,order:t},c){
 const pair=on(m,0)&&on(m,1)
 const known=pair&&t
 const order=['未记先后','先有冷感','外伤在前']
 const [name,cue,bid]=observations[i],read=c.bookLessons.get('Q09').rows[0]
 const selected=['冷感与寒凝说','外伤经过','胀感与气滞说'].filter((_,k)=>on(m,k))
 const why=known?'另有时间记录 · '+order[t]+'。只限这两项，不推断原因。':selected.length>1?'材料并列，允许讨论兼夹，没有时间证据来排先后。':selected.length?'可沿所选材料对读，未排除其他条件。':'形成条件仍待补充。'
 const art=[0,1,2].map(k=>{
  const x=56+104*k
  return tag(x,36,['冷感','外伤','胀感'][k],on(m,k)?gold:blue,91)+
   (on(m,k)?arrow(x,59,160+(k-1)*32,110,mint):'')
 }).join('')+tag(160,134,'瘀血 · 产物',gold,132)+
  (f?arrow(160,157,160,190)+tag(160,214,'下一问 · 影响',mint,168):text(160,210,'先停在产物',blue))
 return {title:'瘀血 · '+name+' · '+(f?'下一问':'形成条件'),
  controls:row('先选一组观察','look',observations.map(t=>t[0]),i,3)+sources('另外给出的兼象或经过',m,['局部冷感','外伤史','局部胀感'])+
   (pair?row('只给冷感与外伤加一条时间记录','order',order,t):'')+
   group('改问法',pick('forward',1-f,f?'退回产物':'把瘀血带到下一问',!!f)),
  plot:ledger([['观察',name,cue],['定义',read.to],['作者举例',selected.join('、')||'条件待查',why,!!m]])+
    figure('上排为可并列的条件。此图表示提问方向，不排病程',248,art),
  caption:'箭头只标提问方向。先后另查时间记录。',bodyText:why+(f?' 现在反过来问，它在作者的讨论中又怎样影响气的运行或脏腑职分？':''),
  contrast:'不能由一组表现诊断瘀血，也不能直接替换为血栓。',
  bids:bid+' BRJC6AQX BRE2GLBG BRT52ZUA '+present(m,['BRKVPW8S','BRT53VTE','BR3T536P'])+(f?' BRKH9JLR':''),
  rows:[0],more:'R16',links:[reading('原例 · 同一结果反查',57,{clue:m&3}),reading('另辨不畅',45,{tab:1}),reading('原课 · 瘀的线索',22,{tab:3,trace:0})],
  quiz:['现在能说冷感与外伤的先后吗？',['还不能','冷感在前','外伤在前'],known||0,pair?why:'两项没有同时列出。']}
}
const clues=[
 ['腻苔','水、湿、痰、饮的说法都可能谈到这类苔象，单凭一条不能排他。','BRTWNWLF'],
 ['滑脉','编者反例。这里的材料讲舌苔，不能把同一个滑字挪到脉象上确定为痰。','BRTWNWLF'],
 ['可感知','看得见、听得到或摸得着，须先交代用哪一种感受作依据。','BRV8NBL3 BR7H99F8'],
 ['按效命名','有些用法按所描述的影响立名。不能画成实物，也不能用服药后的反应倒推病因。','BR34AQJH BR7H99F8 BR3Y443G']
]
const effects=[
 ['阻滞','借运行受阻解释气机不畅，也涉及血的运行。','BRGYNPRT'],
 ['多变','作者借随气而行说明所涉职分可以变化。','BR8JM4E7'],
 ['蒙蔽','用浑浊与清明的对比讨论心神。','BRLN5CNG']
]
function phlegm({sight:i,impact:k,next:j,loop:g},c){
 const [name,obs,id]=clues[i],[what,note,ref]=effects[k]
 const show=!!(g&&j)
 const arc=show?path('M230 157H279V34H222',gold,2,'stroke-dasharray="5 4"')+arrow(222,34,211,34,gold):''
 const art=tag(130,34,'水液停聚',blue,150)+arrow(130,57,130,75)+tag(130,98,'痰 · 产物',mint,150)+
   (j?arrow(130,120,130,132)+tag(130,157,'气血运行受阻',mint,192):text(130,157,'下一问暂未展开',blue,14))+arc
 const comment=show?'作者又把气与血的阻滞作为水液继续停聚的条件，用相互影响说明缠绵。':'未列反馈材料，保留产物一层。'
 return {title:'痰 · '+name+' · '+(show?'回环可读':j?'单向提问':'先看产物'),
  controls:row('一项材料能说明什么','sight',clues.map(x=>x[0]),i,2)+
    group('改变提问方向',pick('next',1-j,j?'收回下一问':'把痰带入下一问',!!j)+(j?pick('loop',1-g,g?'收起回环段':'加入回环段',!!g):''))+
    (j?row('另查三种作用的解释','impact',effects.map(x=>x[0]),k):''),
  plot:ledger([['观察与命名',name,obs],['定义',c.traces[1][1],'传统框架中的产物，不由上栏自动判定。']])+
   figure('金色虚线另有依据。只表示作者把前后两个问题相连',193,art)+
   ledger([j&&['下一问',what,note],j&&['另查反馈',comment,'',show]]),
  caption:'实线按产生与影响分问。回环只在另加解释时显示，不表示进展速度或严重程度。',
  bodyText:obs+(j?' '+note+' '+comment:''),contrast:'气血联系为传统说法。不把概念画成可见堵塞，也不把相互作用当作实测机制。',
  bids:id+' BRUMMXV7 BRV8NBL3 BR34AQJH BR7H99F8 '+(j?'BRGYNPRT '+ref:'')+(show?' BR2HDZ8X':''),
  rows:[1],more:'Q22',links:[reading('见闻触与命名',57,{tab:1,sense:i===2?1:0,effect:Number(i===3)}),reading('原课 · 来路与去向',39,{tab:3,causeMode:2,product:1}),reading('再问水液',67,{tab:0})],
  quiz:['单凭所列的观察，能否认定为痰？',['不能','可以'],0,obs]}
}
export const areas=['肺','肝','心','脾','肾']
const variants=['从肺与外界的联系着眼，作者按风、寒、湿、燥、热分说。','此处从疏泄和水行讨论凝聚。','要分开阻碍心脉、蒙蔽心神以及兼火的解释。']
function variable({part:i}){
 const note=variants[i]||'这段未另列此处的变化，留空。'
 return {title:'痰的本与变 · '+areas[i]+' · '+(variants[i]?'本段有说':'本段留空'),
  controls:row('固定变的材料，换所问部位','part',areas,i,3),
  plot:compare('本 · 生成条件','作者从水的转化与输运讨论脾肾，并引入阳气的解释。','变 · '+areas[i],note)+
   ledger(areas.map((name,k)=>[name,variants[k]||'—',i===k?'当前所问':'',!!variants[k]])),
  caption:'横线仅代表这一段未列。不能把本栏提及的脾肾自动搬到变栏。',bodyText:note,
  contrast:'这里仅比较作者的提问方向，没有个体判断、处方或用药验证。',bids:'BRY397MG BR5JDYAL BRW9WHTL BRUMMXV7',
  rows:[2],more:'F11',links:[reading('从水液课换问',57,{tab:2,comparison:1}),reading('肺的传统职分',72,{})],
  quiz:['本段在变的层次另列'+areas[i]+'的解释吗？',['未列','另有说法'],Number(!!variants[i]),note]}
}
export const productLoops=inquiry(88,{order:0,look:0,mask:0,forward:0,sight:0,impact:0,next:0,loop:0,part:0},'PBRD5F3X4 PBRE2GLBG PBR5QBCVQ PBRD4YCHJ PBR37MZLP PBR5JDYAL',
 'Q09.0 Q09.1 R25.2',
 [['瘀的五类观察',stasis],['痰的反馈',phlegm],['本与变',variable]],(s,k,n)=>{
 if(k==='mask'&&(n&3)!==3)s.order=0
 if(k==='next'&&!n)s.loop=0
 s[k]=n
})
