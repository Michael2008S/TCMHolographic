import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger,sources,on} from './timeAtlasSeminarInquiry.js'

const names=['白术','苍术']
const dimensions=['生境','性味侧重','解释角色']
const facts=[['土层较深','土层较深'],['温 · 兼甘','温 · 见辛'],['从脾与湿谈扶助','从湿困谈疏散']]
function same({mask:b,question:q}){
 const a=on(b,q),answer=a?q?1:0:2
 const art=names.map((name,i)=>{
  const x=79+i*162,t=i?mint:gold
  return tag(x,26,name,t,125)+facts.map((r,k)=>text(x,77+54*k,on(b,k)?r[i]:'未列',q===k?t:blue,14)).join('')
 }).join('')+line(160,55,160,210,ink)
 return {title:'两术 · '+dimensions[q]+' · '+['可比共同点','可分读','待核'][answer],
  controls:row('固定所问','question',dimensions,q)+sources('选择两卡都展开的材料',b,dimensions),
  plot:figure('按生境、性味和所作解释分三行，亮色为当前所问',224,art)+
   compare('当前提问',dimensions[q],'能说明',a?q?'举例的着眼点不同':'两边都提到土层':'缺了这一行'),
  caption:'只摘取本题讨论的特征。性味栏没有列全，第三行是对比中的解释。',bodyText:'两种材料各有记录，收起一行不影响另外两行。',
  contrast:'生长条件相近不能推出效用相同。不得按图选药或替换。',
  bids:'BRVZ6XZP '+(on(b,0)?'BR7YYTXN BRNN62QL BR4BQQ66 ':'')+(on(b,1)?'BR6BND7X BR3EZKKX ':'')+(on(b,2)?'BREZM6QN BRC9EWBK ':''),
  quiz:['所选这一行给了什么？',['一项共同点','有不同侧重','这一行未列'],answer,a?q?'比较每张卡强调的内容，不作效果排序。':'相似只限所列环境特征。':'重新展开所问的一行。'],
  links:[reading('另查气与味',91,{tab:2,sense:1}),reading('回看地候条件',93,{tab:1,topic:1})]}
}
const kinds=['转述','异读','物象解释']
const pair=['茵陈','青蒿']
const notes=[
 ['所述方中列出茵陈，并另讲麦芽。','有解者提出另一个读名。','把新苗和萌芽并看，借春生解释这一位。'],
 ['关于另一个名称也有独立材料。','另有解者主张在此读作青蒿。','另从应春而发的形象，讨论它与前说何以相近。']
]
function disputed({member:i,kind:j,tagNo:k}){
 const desc=notes[i][j]
 return {title:pair[i]+' · 称谓待核',controls:row('两处记名分列','member',pair,i,2)+row('选一句说明','kind',['甲','乙','丙'],j)+row('先标材料层次','tagNo',kinds,k),
  plot:ledger(pair.map((name,n)=>[name,notes[n][j],n===i?'当前选项':'并读',n===i]).concat([['判读',k===3?'等待标记':k===j?'相合 · '+kinds[j]:'还要分清谁作解释'],['能否合名','身份尚待核实']])),
  caption:'两栏并列阅读。异读栏讲的是同一处分歧。',bodyText:desc,contrast:'两说借用相近的物象，不能据此合并名称或改动原有条目。',
  bids:j===2?'BRCQ4G8Y BRCNRZ4L BRDMLTUQ':'BRCAQ56U BR487733 BRZC87BE BRCNRZ4L BRBVXYN6',
  quiz:['当前这一句放在哪栏？',kinds,j,desc+'属于'+kinds[j]+'。'],
  links:[reading('另查说法的来源',93,{tab:1}),reading('回看解释的证据',92,{tab:2,caseNo:1})]}
}
function limit({degree:i}){
 const cases=['只问所喜','加入湿困','推到过燥']
 const answers=['先补上相对哪种状态来谈。','从湿困这一端谈喜燥。','走到另一端还须问燥是否太过。']
 return {title:'脾喜燥 · '+cases[i],controls:row('改动参照条件','degree',cases,i),
  plot:figure('三种提问各自成立，不能按轻重打分',115,cases.map((a,j)=>tag(54+j*106,48,a,j===i?gold:mint,98)).join(''))+
   compare('按本问',answers[i],'两术对读','不由喜燥决定取舍'),
  caption:'每格换的是讨论前提。',bodyText:answers[i],contrast:'生境描述、脾的传统取象和选择药物是不同问题。',bids:'BRFWDZ65 BREZM6QN',
  quiz:['能由喜燥推出越燥越好吗？',['能','不能'],1,'离开相对条件就丢失了原先的限制。'],
  links:[reading('回到脾的本性与所喜',75,{organ:2,ask:0}),reading('中焦的另一个问题',97,{})]}
}
export const sharedHabitat=studio(129,{mask:3,question:1,member:0,kind:0,tagNo:3,degree:0},'PBRVZ6XZP PBRCAQ56U PBRZC87BE PBRFWDZ65 PBR3EZKKX PBRC9EWBK PBR4BQQ66 PBRBVXYN6',
 'R35.0 R35.2 R18.1 R32.2 R33.2 Q12.1',[
 ['两术双卡',same],['称谓异读',disputed],['喜燥的条件',limit]
],(s,k,n)=>{
 if(k==='kind'||k==='member')s.tagNo=3
 s[k]=n
})
