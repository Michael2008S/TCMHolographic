import {row,figure,text,line,circle,path,compare,body} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'
import {route,pathways} from './timeAtlasBookWater.js'

const breathRows=[
 ['吸清','清气','吸入','F09',1,'从入的方向读。表 383 把吸入清气放在肃降一栏。','BRLEKMQ3 BRL5T67C BREH6EAK'],
 ['呼浊','浊气','呼出','F09',1,'换到出的方向。表 383 在宣发一栏写呼出浊气。','BRLEKMQ3 BRBYK6JL BREH6EAK'],
 ['形成','水谷精气','宗气','F09',3,'清气与水谷精气合说，所问的是宗气的两个来源。呼与吸本身没有被画成两种新气。','BR6AYMUS BR9CR65A BRNPTLEK BRZ3MDSG'],
 ['摄纳','肺气','纳','F17',0,'“纳”侧重摄纳、使呼吸有深度。作者进一步讨论肺气、宗气与诸脏之气的根。','BRXM99S5 BRSUSQ7D BRGRHKX8']
]
const senses=[
 ['摄纳','肺气','强调摄纳肺气，作者特意区分了直接下纳外界清气的说法。'],
 ['气之根','封藏','从肾藏精与封藏的意义说“根”。空间上在下，只是另一个参照。'],
 ['再问所资','宗气','作者联系宗气与元气，另论诸脏之气所资。这属于书中的引申。']
]
function breath({breath:i,root:r},c){
 const [action,obj,op,id,j,note,ids]=breathRows[i],t=c.bookLessons.get(id)
 const [term,what,why]=senses[r]
 let art
 if(i<2)art=text(56,70,obj,blue,17)+text(257,70,'肺',gold,21)+text(155,24,op,mint,15)+
  path(i?'M214 70 H96 l10 -7 M96 70 l10 7':'M96 70 H214 l-10 -7 M214 70 l-10 7',mint,3)
 if(i===2)art=text(60,26,'自然清气',blue)+text(60,112,obj,blue)+
   path('M103 26 H145 V112 H103 M145 69 H194',ink,2)+circle(243,69,44,gold)+text(243,69,op,gold,18)
 if(i===3)art=text(70,38,'肺 · 司呼吸',blue,16)+text(248,38,'肾 · 主纳气',mint,16)+
   text(160,90,term+' · '+what,gold,18)+text(160,122,'并列分工',blue,13)
 const index=i===3?[0,2,3][r]:j
 return {title:'肺肾 · '+(i===3?term:action),controls:row('呼吸与气 · 比较所问','breath',breathRows.map(t=>t[0]),i,4)+
   (i===3?row('纳的三层解释','root',senses.map(t=>t[0]),r):''),
  plot:figure('出入、来源、摄纳分别读。两脏之间不画管道',142,art)+
   compare('肺 · 司呼吸',i===2?'清气的来源':'出入与宣肃','肾 · 纳气',i===3?what:'摄纳以助呼吸')+evidence(t,index),
  scene:body(3,4),caption:'肺、肾只作位置参照。清浊的出入与宗气的形成各自作图。',bodyText:note+(i===3?why:''),
  contrast:'两脏的配合属于传统功能解释。不能据“根”推断空气进入肾。',bids:'BR2TMAYE '+ids,
  teachers:[original('Q25',i===3?1:0),original(id,index),i<2?original('lungs',i?1:5):original('qi',10)],
  links:[reading('查表 383 · 呼吸',29,{tab:1,object:0,direction:i===1?0:1}),reading('肾的纳气 · 主职',13,{organ:4,role:2}),
    i===2&&reading('宗气 · 另一分工',48,{tab:2})],
  quiz:i===2?['与清气合说宗气来源的是？',['水谷精气','呼出浊气'],0,'核对 F09 的形成一行。']:
   ['肾纳气可以用从肺到肾的气管来画吗？',['可以','不能'],1,'原文讲摄纳的功能。“根”的比喻不提供空气的管路。']}
}
function water(s,c){
 const v=route(s,c,''),teacher=v.teachers[0],item=c.bookLessons.get(teacher.id)
 const focus={route:s.route,at:s.at,notes:s.notes,outlet:s.outlet}
 return {...v,title:'水液 · '+v.title,
   bids:'BRNZQBZT BRL53LV9 BRLQRANP '+item.rows[teacher.index].bids.join(' '),
   bodyText:'肺的宣肃布散与肾的气化分清在这一问同读。'+v.bodyText,
   teachers:[...v.teachers,original('Q25',3),original('waterRoles',Number(s.route===2)),original('F16',s.route===4?3:1)],
   links:[reading('原水路 · 同一节点',29,focus),reading('另问呼吸 · 记住水路',48,{...focus,tab:0}),...v.links],
   quiz:['由分清浊能直接说明摄纳肺气吗？',['可以','要换问题'],1,'这条图线随水液而读。切到呼吸，三焦和膀胱分路撤下。']}
}
function help({support:i},c){
 return {title:'助心行血 · '+(i?'会聚':'宗气'),controls:row('同一段的两问','support',['宗气的作用','“朝”的含义'],i,2),
  plot:figure('宗气保留，关系词换为贯通心脉',156,
    text(160,22,i?'肺朝百脉':'宗气与血行',gold,17)+text(56,95,i?'百脉':'宗气',mint,19)+
    text(264,95,i?'肺':'心脉',blue,19)+line(92,95,228,95,ink)+text(160,72,i?'会聚':'贯通',gold,15))+
    evidence(c.bookLessons.get('F12'),i?0:2),scene:body(3,1),
  caption:'此处转问肺如何助心，保留肺的参照，换下肾的位置。',bodyText:i?'“朝”解释为上奉、会聚。另读宗气贯通心脉，才谈助行。':'清气与水谷精气合说宗气。此处继续读到贯通心脉以及助行，关系由来源换成作用。',
  contrast:'两幅图讲不同问题，不拼成一条流体路线。',bids:'BRNPTLEK BRAHHGNB BRNFJRGT BRGRHKX8',teachers:[original('F12',i?0:2),original('qi',10)],
  links:[reading('五分工 · 肺助',47,{job:3,lung:i?0:1}),reading('清气与宗气',14,{qi:11})],
  quiz:['“宗气”两次出现，关系词相同吗？',['不同','相同'],0,'一处问所从来，一处问所参与的作用。']}
}
export const receivingNames=['神阙','气海','关元','石门']
export const receivingCard=(word,i)=>'甲乙丙丁戊己'[i]+'签 · '+word
function names({source:i}){
 const labels=receivingNames
 return {title:'图 332 · '+labels[i],controls:row('四张词签 · 只看名称','source',labels.map(receivingCard),i,2),plot:compare('图题选词',labels[i]+' · BRAL5RU7','另读段意','封藏、摄纳 · BRSUSQ7D')+
   compare('读图限制','图题列四名。','作者的说法','从藏精谈纳气。'),
  caption:'此处不作穴位定位，只检查“图题给了什么”。',bodyText:'相邻页的名称与肾纳气的解释分层保留。作者还讨论观念的由来，须与功能定义区分。',
  contrast:'名称不能给摄纳的解释作证。这里不演示操作。',bids:'BRAL5RU7 BRXM99S5 BRSUSQ7D BRGRHKX8',teachers:[original('F17',2)],
  links:[reading('藏精与封藏',35,{tab:2,branch:0})],
  quiz:['图题能直接证明纳气的作用吗？',['能','只能核名字'],1,'图题和正文的证据范围不同。']}
}
export const receiving={...workshop(48,{breath:0,root:0,support:0,source:0,route:2,at:6,notes:0,outlet:0},
 'PBR2TMAYE PBRSQ3YS6 PBRSUSQ7D PBRZHRV9S',[['呼吸',breath],['水液',water],['助心行血',help],['图 332',names]],pathways.change),
 independentTabs:true}
