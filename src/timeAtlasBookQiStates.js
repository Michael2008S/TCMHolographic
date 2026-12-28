import {figure,row,text,line,circle,path,pick,group,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,mint,blue,gold,rose,ink} from './timeAtlasSeminarKit.js'

const levels=[
 ['本态','风云','元、卫、宗、营','怎样讲流行','作者把自然与人体的举例并陈。此处用气名讲本态，不能把它同哲学上的一气直接互换。'],
 ['聚态','有形万物','脏腑、精血津液','从何种形质说','同一解释框架下，书中说到有形时换用聚态。转化两端是另一个分类问题。'],
 ['功能态','此段未另举','由作用来描述','怎样表现','在人体，作者还从功能看气的表现。功能可以和前两种说法合读，不据此另立第三种互斥的物质。']
]
function states({aspect:i},c){
 const [name,a,b,ask,bodyText]=levels[i]
 const j=[0,1,2][i]
 return {title:'同一气 · '+name,plot:figure('上方是两种说法，下方独立标出功能表现',210,
   path('M78 75 V96 H242 V75 M160 96 V113',ink)+text(160,126,'一气 · 总说',gold,17)+text(160,21,'从何种状态读',blue)+
   text(60,172,'另问表现',mint,13)+text(263,172,'可合读',mint,13),
   [[78,54,'aspect',0,'本态',i===0,108],[242,54,'aspect',1,'聚态',i===1,108],[160,172,'aspect',2,'功能态',i===2,98]])+
   compare('自然 · '+a,i===2?'功能表现段仅谈人体。':'第一册与第二册同举','人体 · '+b,ask)+evidence(c.bookLessons.get('qi'),j),
  caption:'AKTA5PFK 与BKKLFHPY 前后互读。下排另问功能，横线表示并列。',bodyText,
  contrast:'图示本书的概念模型。线条不模拟粒子或生理运动。',bids:i===2?'ARBTBG23 BRLE3V27 BRR8CPVY':'ARBWRZFR BRR8CPVY BR2FDBQR',
  teachers:[original('qi',j),original('qix5',4)],
  links:[reading('气化四格',28,{tab:1}),reading('气的不同层次',28,{term:Math.min(j,4)})],
  quiz:['功能态和本态、聚态只能三选一吗？',['只能','还可合读'],1,'功能描述所见作用，并没有另分一种实体。']}
}
const phrases=[
 [['血','不畅','血瘀','从“滞”转说血，作者用“瘀”来命名。'],['津液','内停','水湿痰饮','这一组按形质再分。只给内停还不能单选其中一个词。']],
 [['血','不足','血虚','原段从血少说虚。'],['津液','不足','津液亏','原段从津液少说亏。']]
]
function objectWords({object:i,amount:m,present},c){
 const [obj,verb,name,why]=phrases[m][i],id=i?'fluids':'blood'
 return {title:'留下“'+verb+'” · '+(present?obj:'对象缺记'),
  controls:row('固定所指，改读哪一类词','amount',['运行','多少'],m,2)+row('比较两种材料','object',['血','津液'],i,2)+
   group('只撤所指',pick('present',1-present,(present?'撤去':'补回')+obj+'的材料',!!present)),
  plot:figure('所指、描述和作者用词。缺第一项时保留中间的描述',158,
   text(53,24,'所指',blue)+text(160,24,'描述',blue)+text(267,24,'文中命名',blue)+
   (present?line(54,89,267,89,mint,2,'class="studyTrace"'):'')+
   [present?obj:'？',verb,present?name:'缺据'].map((t,j)=>{
    const x=53+107*j,tone=j===1?gold:present?mint:rose
    return circle(x,89,43,tone)+text(x,89,t,tone,15)
   }).join(''))+compare('本态 · 气',m?'此处不据多少作同义替代。':'原段以行迟说明滞。','聚态 · '+(present?obj:'未知'),present?why:'对象未给，停止命名。'),
  caption:'把所指遮去，动作词留下。两册谈论的是同一组概念。',bodyText:present?why:'只知“'+verb+'”，不能补出对象。即使知道气行不畅，也没有足够材料把血瘀补上。',
  contrast:'留意作者区分的“血滞为瘀”与瘀血的其他成因。不能把一个词直接换成现代检测结果。',
  bids:'ARZETA2R ARVNELFQ BR9EQQ5D BR6YYNH3'+(!i&&present?' BRZ97TB9 BRJC6AQX':''),
  teachers:[original(id,i?0:7),original('Q09',0)],links:[reading('精血津液 · 同一对象',14,{tab:1,fluid:i?3:2}),reading('形成与命名',39,{tab:3,causeMode:2,product:i})],
  quiz:present?[i?'内停已能单定为痰吗？':'已说血的运行不畅，本段对应哪个字？',i?['能','还缺形质']:['亏','瘀'],1,why]:
   ['只剩描述，能推出血瘀吗？',['能','对象缺记'],1,'先复原所指，再看所述是运行还是多少。']}
}
const terms=[
 ['滞','行迟','通达','M42 98 H88 M110 98 H145 M176 98 H199'],
 ['逆','上行太过','方向','M160 149 V37 M151 47 L160 37 L169 47'],
 ['陷','上行不及','方向','M160 151 V114 M151 123 L160 114 L169 123'],
 ['陷','下行太过','方向','M160 42 V151 M151 142 L160 151 L169 142'],
 ['脱','散','聚散','M139 94 H66 L77 86 M181 94 H254 L243 86 M160 73 V36 M160 115 V149'],
 ['闭','不达于外','内外','M59 96 H174 M164 89 L174 96 L164 103 M219 47 V146']
]
function direction({word:i,volume:v},c){
 const [name,meaning,facet,d]=terms[i],same=i===2||i===3
 const readings=['Ⅰ · 原段','Ⅱ · 复述','两册叠读']
 return {title:name+' · '+meaning,controls:row('先选描述','word',terms.map(t=>t[1]),i,3)+row('出处','volume',readings,v),
  plot:figure('动作词示意，没有刻度。先辨上行与下行，再读命名',195,
   (same||i===1?line(67,93,253,93,ink,1.5,'stroke-dasharray="3 4"'):'')+path(d,gold,3)+text(160,175,facet+' · '+meaning+' → '+name,mint,15))+
   compare('第一册',v===1?'暂隐':meaning+' · '+name,'第二册',!v?'暂隐':meaning+' · '+name+(i===1?'（校读）':'')),
  caption:'虚线辅助比较方向。断续示迟，竖线示未达。长度没有计量意义。',
  bodyText:same?'这两句都用“陷”。一处上行未及，另一处下行太过，保留各自的方向。':'本段用“'+meaning+'”解释“'+name+'”。换一个动词，重新查所指。',
  contrast:i===1&&v?'经内部校读，两处都读作“逆”。可对看 BR9EQQ5D 与 ARZETA2R。':'读两册的措辞，图上所选用词没有病程先后关系。',
  bids:['ARZETA2R','BR9EQQ5D','ARZETA2R BR9EQQ5D'][v],teachers:[original('qix4',3)],
  links:[reading('升降出入 · 气机',28,{term:3}),reading('另问病位病性',40)],
  quiz:[same?'这里两句同名，方向也相同吗？':'行迟与散在本段同名吗？',['同','不同'],1,same?'上行不及和下行太过都从“陷”解释。':'一为滞，一为脱。']}
}
function example({pass},c){
 const names=['初段 · 郁','续述 · 痰','又述 · 瘀']
 return {title:'按句补材料 · '+names[pass],controls:row('读至哪一句','pass',names,pass),
  plot:figure('肝郁例的行文顺序，未给的段落不推论',180,names.map((name,k)=>{
   const y=30+k*58,on=k<=pass
   return text(79,y,on?['胀闷等叙述','又举梅核气等','再举积块'][k]:'尚未读到',on?mint:ink)+
    (on?line(139,y,190,y,gold):'')+text(247,y,on?['气机的解释','兼及痰凝','又及血瘀'][k]:'待原段',on?gold:blue)
  }).join('')),
  caption:'教师转述原书成例。点回上一句即可撤去后来补入的解释。',bodyText:['作者从多项材料开始，用肝郁说明气机。','作者在前一层补入别的叙述，引进关于痰的解释。','作者再提积块，把血的层面也列入合称。'][pass],
  contrast:'这是作者写作时逐层增补的次序。此例不表示从郁到痰到瘀是必经病程，也不提供个人判断。',bids:'AR24LYKC AR2HLQQ4 ARZFCYU5 BRFJS3GL',
  teachers:[original('Q09',1)],links:[reading('辨机回放 · 另例',40,{tab:2,passage:1})],
  quiz:['把最后一句撤去，还能自动接上瘀的解释吗？',['不能','可以'],0,'书中是在新增材料后才加入这一层解释。']}
}
export const qiStates=workshop(45,{aspect:0,object:0,amount:0,present:1,word:0,volume:2,pass:0},
 'PARBTBG23 PARZFCYU5 PBRR8CPVY PBRFJS3GL',[['三面合看',states],['拆词问对象',objectWords],['一名两路',direction],['肝郁例',example]])
