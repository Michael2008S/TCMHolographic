import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {figure,text,path} from './timeAtlasStudyKit.js'
import {tag,ledger,on,arrow,sources} from './timeAtlasSeminarInquiry.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {reading} from './timeAtlasSeminarKit.js'

const terms=['痰饮','悬饮','支饮','溢饮']
const groups=['只有两字','合称','分名并列','明确一项','两说相冲']
const dates=['另签无日期','只是抄件','明记有后续']
const rows=[
 ['可保留','核到名称所处层级，仍不能据此给人归类。'],
 ['还缺材料','缺少范围说明或能将此项选出的条件。'],
 ['与题签冲突','这一签在本例的范围之外，或两份材料明确相冲。']
]
function basket(k,h){
 const clue=['只有痰饮二字，旁边没有分类。','这里把痰和饮合起来谈。','本题限定在饮的分名中，未再细分。','登记栏明确写了分名中的'+terms[h]+'。','同一签既说只作合称，又说只指一个分名。'][k]
 const items=terms.map(t=>t==='痰饮'?'痰饮（分名）':t)
 const sets=[[],[],[]]
 items.forEach((t,i)=>sets[[1,2,0,i===h?0:2,2][k]].push(t))
 const listing=sets.map((list,i)=>[rows[i][0],list.length?list.join('、'):'—',null,!!list.length])
 return detail(clue)+ledger(listing)
}
function loop(m,d,thing){
 const seen=on(m,0),early=on(m,1),late=on(m,2)
 const linked=seen&&d===2,ink='#85dac8',dim='#788f94'
 const tail=linked&&late&&early
 const sketch=tag(56,74,'条件',ink,84)+tag(161,74,thing+'的解释',ink,94)+tag(268,74,'后续',ink,84)+
   (early?arrow(99,74,112,74):text(106,74,'·',dim))+
   (linked?arrow(210,74,225,74):text(218,74,'·',dim))+
   (tail?path('M269 97V125H56V100',ink)+arrow(56,117,56,98):'')+
   text(159,22,seen?'甲 · 有一条见闻':'无见闻，只有概念',seen?ink:dim)+text(160,149,tail?'有条件可回读':'未接回',tail?ink:dim)
 return figure('课堂解释的先后关系，缺线只表示材料不足。',169,sketch)
}
function problem(s){
 const {scope:k,which:h,mask:m,dates:d,panel:p}=s,thing=p?'瘀':'痰'
 const present=on(m,0),dated=present&&d===2,closed=dated&&m===7
 const what=['还未指定层级','合用两个名称','只说明一类中的分名','点名一项','用词冲突'][k]
 return {focus:'分类范围与证据',subject:'从分名到形成条件',
  controls:options(s,['scope','先查名称范围',groups],...(k===3?[['which','点名哪一项',terms,4]]:[]),
   ['panel','另看解释记录',['痰','瘀']],['dates','第二签怎样来的',dates]),
  diagram:done=>basket(k,h)+sources('课堂例子 · 逐项收放',m,['甲有见闻','有形成说明','有反馈说明'])+
    ledger([['见闻',present?'甲只记见到一处变化。':'甲的观察已收起。',dates[d],present],
     ['解释',p?'可从形成条件问，也可追问原有结果的影响。':'可分别问能否观察、是否停聚和是否随气变化。','同一条记录，不重复计数。']])+
    loop(m,d,thing)+(done?detail(what+'。名称、先后和反馈分开判断。'):''),
  questions:[decide('terms'+k+(k===3?h:''),'只核饮的分名，当前可直接保留几项？',k===2?2:k===3?1:0,[
    ['尚不能留','只有合称、缺范围或互相冲突时，均不能据此点定一个分名。'],['明确一项','只接受签上明确写的一项，其他分名不在本次范围。'],['多项并列','只认分类范围，不替材料从四种说法里挑一个。']],1),
   decide('cycle'+p+m+d,'就这次材料，能把前后解释连回去吗？',!present?0:closed?2:1,[
    ['先补见闻','只留名称、抄件或解释时不能说已核到一次独立观察。'],['有记录未闭合',!dated?'抄件或无日期的材料不能交代先后。':'有先后，还须分别查明形成和反馈。'],['可回读关系','条件、前后和反馈都有说明。只核这种解释能否成立。']],p)],
  before:'这里只读传统命名的范围。把回环作为解释次序，水路上的一段不能代替形成条件。',
  instruction:'保持分类签，先撤观察。再补回观察，改给一张抄件，看哪些说明还在。',
  after:'有形与从解释得名要分开读。水液职分的图不能证明痰或瘀的先后，更不能据名认定具体病情。',
  sources:[['PBRKPLH4T','BR5EPFC9'],['PBRKPLH4T','BRQPAGAN'],'PBRET4XLZ',...(p?['PBRD5F3X4',['PBRE2GLBG','BRT52ZUA']]:[['PBR5QBCVQ','BRUKN54V'],'PBRD4YCHJ','PBR37MZLP'])],
  witnesses:['Q09.1 命名范围','Q11.5 分清来路',p&&'Q09.0 瘀的解释',k===1&&'fluids.0 津另问',k===2&&'fluids.1 液另问'].filter(Boolean),
  links:[reading('回看形成关系',202,{topic:p?2:1,seen:Number(present),edge:2,mask:m,dates:[0,2,1][d]}),reading('另看水液支路',233)],
  quiz:['给原签添两张抄件，独立观察增加几次？',['没有增加','两次','三次'],0,'抄写增加了纸面记录，观察本身仍来自同一次。']}
}
export const productSets=caseLesson(238,{scope:2,which:0,panel:0,dates:0,mask:7},problem,
 s=>({scope:(s.scope+1)%5,panel:1-s.panel,dates:(s.dates+1)%3}),'经络与辨察',[
 '用名目说明分类，不按真实症状匹配。','见闻和概念解释分栏。','要连回去，还须有先后和反馈条件。','只见名称时不补观察。明确冲突与暂缺分开标。'])
