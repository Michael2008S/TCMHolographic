import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,rose,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'

const theme='温脾与统血',common='一种方解把反向的一面说成对温燥偏失的牵制。'
const doubt='另一种意见追问，若这两边互相抵消，原来想说明的温养如何成立？'
function purpose({basis:k}){
 const bases=['固摄','升举与土水之喻']
 const reason=k?'另从向上举和土制水的比方理解约束。':'传统讲解以气的固摄说明血在脉中的运行。'
 return {title:'黄土汤 · 先读主旨',controls:row('统字的两种解释','basis',bases,k,2),
  plot:figure('脾统血的讲法与这一例的方意分列',165,
   tag(160,32,'共读 · '+theme,gold,194)+line(160,53,160,86,blue)+tag(160,112,bases[k],mint,182)),
  caption:'这个问题只查主旨里的统字。',bodyText:reason,contrast:'可以解释为何关注脾，尚未说明方中每个角色。',bids:(k?'BRCNUDL2 BRN9B5Z4':'BRE6DEZP BRV6V5WH')+' BR5HNC9T BRDX3HGQ',
  quiz:['能从这里认定另一种方向一定是反佐吗？',['可以','还不能'],1,'还要核具体的方解和语境。'],
  links:[reading('回查脾的职分',47,{job:2}),reading('另查两种脾统',101,{tab:1,extra:k})]}
}
const questions=['主旨本身','存在另一向','为何作制约解']
function edge({challenge:b,pin:i}){
 const t=b?rose:mint
 const status=i===3?'请先点一项':i===2?'选中具体理由':'还要缩小范围'
 const top=tag(160,28,theme,gold,157)+line(160,49,160,84,blue)+text(218,66,'并置',blue)+tag(160,106,'兼有反向',blue,157)
 return {title:'黄土汤 · '+(b?'质疑这一条':'常见说明'),controls:row('先选质疑针对哪里','pin',questions,i)+
   row('再看两层解释','challenge',['常见说明','加上质疑'],b,2),
  plot:figure('上半保留主旨及另一向。下半的制约理由可以被质疑。',255,top+
    arrow(160,127,160,183,t)+text(230,155,b?'理由待核':'方解推论',t)+tag(160,211,'制约偏失',t,157))+
   compare('先接说明',common,'再查理由',b?doubt:'尚未展开质疑'),
  bodyText:b?doubt:common,caption:status+'。箭头仅标解释如何接上。',contrast:'异议并不直接否定主旨，也没有证明反向成分必定相抵。',
  bids:'BR5DH3E4 BRX29D3J BRSSXUG9 '+(b?'BRPUSSZW BRFL6FD8 BR8W9ZPN':''),
  quiz:['争点该标在哪一项？',questions,2,'问的是怎样解释同一方中的这两面。'],wrong:{0:'仍能复述原有主旨。',1:'异议针对解释，双方都看到了相反方向。'},
  links:[reading('辨反佐的用字',64,{tab:3,term:2}),reading('另看角色争议',95,{dispute:1})]}
}
const verdicts=['有人提出异议','出现独立反证','争议已裁定']
function decide({ask:i,challenge:b}){
 const facts=[b,false,false],labels=['提出质疑','核对反证','能否裁定']
 const result=b?'有异议 · 未裁定':'保留常见说明'
 return {title:labels[i]+' · '+result,controls:row('核对哪种判断','ask',labels,i)+row('质疑层','challenge',['收起','展开'],b,2),
  plot:ledger([['主旨',theme],['质疑',b?'已列':'未列'],['独立反证','本题未提供'],['裁定','材料不足']]),
  bodyText:'一条理由可再讨论，主旨和另外的依据分别保留。',caption:'先给判断指定层次，再看手中的材料。',contrast:'不列组成、用量或替换方法，不代入个人情况。',
  bids:'BR5HNC9T BRZN324Y BRLNNEJH '+(b?'BRL28DPL BR8W9ZPN BRPRQNQK':''),
  quiz:['可以说“'+verdicts[i]+'”吗？',['本题可见','所据不足'],facts[i]?0:1,i===0?result:'提问本身没有补入独立证据。'],
  links:[reading('另问沿革与评价',95,{tab:1,question:3}),reading('再看一条依据',96,{tab:2})]}
}
export const questionOneReason=studio(131,{basis:0,challenge:0,pin:3,ask:0},'PBRCNUDL2 PBR5HNC9T PBRL28DPL PBRE6DEZP PBRZN324Y PBRSSXUG9 PBRLNNEJH',
 'F07.0 F07.1 blood.2 R10.1 R32.2 R33.2',[
 ['先读主旨',purpose],['质疑落点',edge],['能否裁定',decide]
])
