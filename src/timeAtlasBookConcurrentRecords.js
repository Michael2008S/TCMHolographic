import {row,figure,text,compare} from './timeAtlasStudyKit.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger,sources,on,arrow} from './timeAtlasSeminarInquiry.js'

const times=['同次','乙在后次','时间未记']
const roles=['未标主次','甲是本题重点','乙是本题重点']
const notes=['甲乙同次并见，可分别提出解释。','能谈记录的先后，不能自动认定前一项造成后一项。','两条描述都在，时间关系仍缺材料。']
const controls=(m,p)=>row('甲不动，只换乙的时点','moment',times,m)+row('单独标明本题所问','priority',roles,p)
function sequence({moment:m,priority:p,copy:r}){
 const x=m?236:82
 return {title:times[m]+' · '+roles[p],controls:controls(m,p)+row('只增加一次抄录','copy',['原记录','重抄甲'],r,2),
  plot:figure('甲和乙是课堂描述。'+notes[m],211,
    text(82,23,'本次',mint)+text(236,23,m===2?'未定时':'后次',blue)+tag(82,70,'甲 · 怕冷',p===1?gold:mint,141)+
    (m===1?arrow(160,70,223,103,gold):'')+tag(x,132,'乙 · 口干',p===2?gold:mint,141)+text(160,184,r?'甲又抄了一遍，内容未变':'甲乙各记一条',blue,14))+
   compare('时间关系',times[m],'题目标记',roles[p]),
  caption:'横向分栏记录时点。金框只表示课堂关注哪一项。',bodyText:notes[m],
  contrast:'并见、先后、病位或性质的改变各要单独记录。不能根据本题推定传变。',bids:'ARE2LNHD ARF6QRZY ARSEVC4L ARLV7WSX',
  quiz:['单按时点可以确认什么？',['同次记录','乙在甲后','先后未知','甲导致乙'],m,notes[m]],
  wrong:{3:'先后只能说明时间关系。'},links:[reading('回看两次记录',43,{tab:2}),reading('仅加时序',90,{tab:3,meaning:1,time:Number(m===1)}),
   reading('两件事另加时点',88,{mask:3,order:m===1?1:0})]}
}
const aims=['病','证','症','机']
const prompts=['这一过程怎样贯穿前后','当前一组表现怎样概括','只描述其中一项','为什么出现']
function question({ask:i,priority:p,analogy:a,scope:s}){
 const why=i===3?s?'按本课所说的狭义病机，追问贯穿一场病的共同特点。':'一项表现怎样形成，与整组表现怎样形成还要分问。':prompts[i]+'。'
 const limit=a?'作者从动爻借来比较主次的问法，不能从爻数认定主症。':'增加同一条记录的次数，不能代替选取主项的理由。'
 return {title:'本题问'+aims[i]+' · '+roles[p],controls:row('先选提问的对象','ask',aims,i,4)+row('重点单独标','priority',roles,p)+
  (i===3?row('机的提问范围','scope',['一项或一组','贯穿全程'],s,2):'')+row('动爻的比方','analogy',['收起','列出'],a,2),
  plot:ledger([['所问',prompts[i],why],['题目焦点',roles[p]],['按数量来选',limit]]),
  bodyText:why,caption:'重点标记随题目而设。',contrast:limit,bids:'AR38ZCFY ARLV7WSX '+(a?'AR45Z37T ':'')+(i===3?s?'AR2FS29K':'AR9QHXBP ARR3T3ME':'ARDRMRDP'),
  quiz:['依这次的明确标注，重点落在哪项？',roles,p,limit],links:[reading('回看前景与背景',43,{tab:1}),reading('核对所问对象',90,{tab:2,scope:[0,1,2,1][i]})]}
}
const via=['望','闻','问','切']
const records=['看见的形态','在场听到的声音','提问后的回答','手下所触']
function missing({mask:b,keyNo:k}){
 const absent=records.filter((_,i)=>!on(b,i))
 return {title:via[k]+' · '+(on(b,k)?'保留':'缺项'),controls:sources('分开收放教师课堂的四路资料',b,via)+row('指定一项核查','keyNo',records,k,2),
  plot:ledger(via.map((h,i)=>[h,records[i],on(b,i)?'已列':'缺这一项',on(b,i)]))+
   compare('尚缺哪些',absent.join('、')||'四栏已列','能否据此定证','仍无充分依据'),
  caption:'四个标签表示取得材料的方式。',bodyText:'这次核对'+records[k]+'，单看其余几栏不能代填。',contrast:'课堂材料不用于判断个人。',
  bids:'ARSEVC4L ARDRMRDP AR92C4UQ',quiz:['指定这一项的来源还在吗？',['缺项','保留'],Number(on(b,k)),records[k]+'来自'+via[k]+'诊。'],
  links:[reading('把缺项带回合参页',89,{tab:2,mask:b,depend:k})]}
}
export const concurrentRecords=studio(118,{moment:0,priority:0,copy:0,ask:2,analogy:0,scope:0,mask:15,keyNo:2},'PARE2LNHD PARF6QRZY PARSEVC4L PARDRMRDP PARLV7WSX PARRHGSHZ PAR8F97XX PAR9QHXBP PARR3T3ME PAR92C4UQ PAR38ZCFY PAR45Z37T PAR2FS29K',
 'R15.1 R16.3 R28.1 Q11.3 Q11.5 R38.1',[
 ['按时间排',sequence],['换所问',question],['逐项查缺',missing]
])
