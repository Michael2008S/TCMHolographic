import {row,figure,text,compare,body} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,sources,on,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'

const names=['元气','宗气','营气','卫气']
const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
const kinds=['水谷精气','自然清气','先天之精']
export const relation=[['后续充养','','根本'],['参与','参与',''],['直接取资','',''],['直接取资','','']]
const base=s=>sources('可用的来路材料',s.mask,kinds)
const note=s=>['ARANS5LQ',...['BRREBG3J','BR6AYMUS','BRGJUEVV'].filter((_,i)=>on(s.mask,i))].join(' ')
const detail=['元气谈根本时要另问先天。','宗气例中还需问吸入的清气。','这里讲营气从水谷取资。','卫气也从水谷取资，和营气的职分各有侧重。']
const old=i=>reading('查看'+names[i]+'的分布',28,{tab:2,kind:i,ask:1})

function two(s){
 const {pair:p,focus:k,mask:m}=s
 const who=pairs[p]
 const gaps=who.map(i=>kinds.filter((_,j)=>relation[i][j]&&!on(m,j)))
 const answer=(gaps[0].length?1:0)+(gaps[1].length?2:0)
 const columns=who.map((i,col)=>{
  const x=col?255:65,sign=col?1:-1
  return tag(x,25,names[i],k===col?gold:mint,94)+kinds.map((v,j)=>{
   const y=82+j*58,label=relation[i][j],ok=on(m,j)
   return text(x,y,label?(ok?label:'待补'):'—',label&&ok?mint:blue,13)+
    (label&&ok?arrow(160+sign*36,y,160+sign*57,y,k===col?gold:mint):'')
  }).join('')
 }).join('')
 const legend=gaps.map((list,i)=>names[who[i]]+(list.length?'缺'+list.join('、'):'材料已列')).join('。')
 return {title:who.map(i=>names[i]).join('与'),controls:row('选两种气并读','pair',pairs.map(a=>a.map(j=>names[j][0]).join('与')),p,3)+
   row('强调一栏','focus',who.map(i=>names[i]),k,2)+base(s),
  plot:figure('从中间的来路分别读左右两列。'+legend,227,columns+kinds.map((t,j)=>text(160,82+j*58,t,on(m,j)?gold:blue,13)).join('')),
  caption:'待补表示这项材料被收起。横杠表示这栏没有选用这种关系。',bids:note(s),
  bodyText:detail[who[k]]+' 箭头旁的字说明这条关系怎样读。',contrast:'撤下的是课堂材料，不能据此推断人的功能停止。图中没有比例。',
  quiz:['哪一栏缺了所需的来路材料？',['都未缺','左栏','右栏','两栏都缺'],answer,legend+'。'],
  wrong:{3:'有共同来路，不代表每一项都共同依赖。'+legend+'。',0:'查看两列的待补标记。'+legend+'。'},
  links:who.map(old)}
}

function input(s){
 const {source:j,mask:b}=s,ok=on(b,j)
 const values=relation.map(row=>row[j])
 const n=values.filter(Boolean).length
 return {title:kinds[j]+' · '+(ok?'逐项辨关系':'依据暂缺'),controls:row('固定一种来路','source',kinds,j,3)+base(s),
  plot:ledger(names.map((name,i)=>[name,values[i]?(ok?values[i]:'待补'):'本栏未列',values[i]?'':'不据此断定无关',ok&&!!values[i]])),
  bids:note(s),caption:'同一来路可以承担不同作用。',
  bodyText:['元气得到后续充养，宗气要和清气合看，另两项直接取资。','本组用清气来讲宗气的形成。','用先天之精说明元气的根本。'][j],
  contrast:'精和气在这些句子里的角色有别。不能把先天所禀和后续充养互换。',
  quiz:['现在有几栏能读到这条来路的依据？',['未列','一栏','两栏','四栏'],ok?(n===1?1:3):0,ok?'逐栏数关系，共'+n+'栏。':'请把所选来路的材料补回再数。'],
  links:[reading('到基础课核对来源',14,{qi:j===0?1:j===1?0:2})]}
}

function work({job:j,together:t},c){
 const r=c.bookLessons.get('qi').rows
 const lines=[['卫气','卫外','肌表'],['宗气','参与推动','行血'],['营气','会合津液','成血']]
 const [from,verb,to]=lines[j],extra=j===0&&t
 return {title:to+' · '+from,controls:row('从职分回查','job',['卫外','行血','成血'],j,3)+
    (j===0?row('元卫协作','together',['只看卫气','并看元气'],t,2):''),
  plot:figure('由职分找到相应角色。'+(extra?'另有元卫协作。':''),extra?143:80,
   tag(51,39,from,gold,84)+text(151,39,verb,mint)+arrow(190,39,210,39)+tag(265,39,to,mint,90)+
   (extra?tag(51,110,'元气',blue,84)+text(151,110,'协作',blue)+arrow(189,106,233,63,blue):''))+
   compare('这次查的',j?'职分':'卫外'+(extra?'及协作':''),'还需另查','生成和来源'),
  scene:j===1?body(3,1):undefined,bids:[r[[12,10,11][j]].bids[0],extra?r[13].bids[0]:'',j===1?'BR6AYMUS':j===0?'BR3DGPAU':'BRREBG3J'].join(' '),
  bodyText:['卫气联系肌表与开合。'+(extra?'再加元气，是说协作。':'先保留单一角色。'),'宗气例把呼吸与行血放在一起讲。','从营气和津液的配合讨论成血。'][j],
  caption:'协作线与来路线分开读。',contrast:'同一职分可以涉及多个角色，不能倒推生成材料完全相同。',
  quiz:['图上点了哪几种气的名字？',['卫气','宗气','营气','元气与卫气'],extra?3:j,'只按本图点名。'+(extra?'两者协作，各有自己的来路。':'还需别的依据才能加同伴。')],
  links:[old([3,1,2][j]),j===0?reading('核对卫外与开合',69,{tab:1}):reading('化生与推动另读',101,{predicate:j===1?2:1})]}
}

export const qiBranches=studio(102,{pair:0,focus:0,mask:7,source:0,job:0,together:1},'PBRREBG3J PBR6AYMUS PBRGJUEVV PARPQVEN2 PARE8NQYP PAR6HCXGR PARANS5LQ PAR4LUKZL PBRZKGJUG PBR3DGPAU PBRRXWLM7',
 'qi.6 qi.7 qi.8 qi.9 qi.10 qi.11 qi.12 qi.13 F09.3',[
 ['两气并读',two],['反查来路',input],['由用回查',work]
])
