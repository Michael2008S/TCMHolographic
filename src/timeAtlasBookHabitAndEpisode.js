import {figure,text,line,compare} from './timeAtlasStudyKit.js'
import {tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'
import {mint,blue,gold,ink,reading} from './timeAtlasSeminarKit.js'

const last=['甲一的抄件','乙另记一次','甲另记一次']
const windows=['看全段','只留当次','当次抄三份']
const show=['另有趋势说明','未登记','注明未显']
const branches=['同向相参','仍偏病势','两路待核','可并存','强弱待补']
const notes=['两条材料给出的方向相同。','在这个强弱前提下，原病势仍可能延续。',
 '质势较强的一例保留减缓和从化两个可能，实际变化须另记。','两者有差异，但没有给出正相反的关系。','只见相反的方向，不能替它们排强弱。']
const frame=s=>!s.window&&s.prior
function tally({third:k,count}){
 const people=k===1?2:1,events=k?3:2,n=count?events:people
 const countName=count?'次':'人'
 const answer=n=>n+countName+(count?'观察':'，范围有限')
 const reason=count?'从三张卡里剔除转抄的副本。':'按实际观察对象归并，分开人数和书写份数。'
 const alt=n=>[answer(n),'甲一和甲二是同一人的两次。第三张还要辨认是另察还是抄件。']
 return question('records'+n+count,count?'上面三张卡有几次独立观察？':'三张卡涉及几个人，能代表整个群组吗？',n+count,
   [answer(n),reason+'共涉及'+people+'人。取样范围不足以代表一个群组。'],
   alt(n%3+1),count?alt((n+1)%3+1):['可以代表','增加登记者也不表示有群组依据。'])
}
function assess(s){
 const {person,trend:k,today:d}=s
 const missing=d===1?'当次缺记':d===2?'已记未显':!frame(s)?'平素待补':''
 const key=missing||'branch'+k
 const why=d===1?'没有这次的观察，不能写成未显。':d===2?'这次的说明是未显，并未记为朝相反方向。':
   !frame(s)?'缺少本人的平素材料，当次仍可单独看。':''
 return question(person+key,'只看下方所选人，两势能比较到哪一步？',d+person+(missing?0:k),
   [missing||branches[k],why||notes[k]],
   [missing?(d===1?'已记未显':'当次缺记'):branches[(k+2)%5],
     missing?'先分别核对平素带和今天的记录。':'要同时查看方向和有没有写明轻重。'],
   ['已定个人体质','这里只谈给出的比较条件，不给人定类。'])
}
function trends(s,c,done){
 const {person,trend:k,today:d,window:w}=s,prior=frame(s)
 const name=person?'乙':'甲'
 const seen=prior&&!d
 const chosen=k===4?'相反，未给强弱':c.bookLessons.get('R16').rows[k].from
 const first=d?text(201,99,show[d],blue,13):arrow(105,99,seen&&k===2?187:285,99,gold)
 const second=!prior?text(199,137,'没有可用的平素带',blue,13):
   d?text(199,137,'另有平素，不比较',mint,13):k===0?arrow(105,137,285,137,mint):
   k===3?arrow(118,149,244,123,mint):arrow(285,137,k===1?182:105,137,mint)
 const split=done&&seen&&k===2
 return figure(name+' · '+windows[w]+'。'+(seen?chosen:'暂不能合读'),split?233:170,
   text(55,26,'人 · '+name,mint,14)+tag(205,26,windows[w],blue,140)+
   line(13,62,307,62,ink)+text(53,99,'当次',gold)+text(53,137,'平素',mint)+first+second+
   (split?tag(48,203,'再查',gold,76)+arrow(86,203,181,184)+arrow(86,203,181,220)+
     text(226,183,'减缓',blue,13)+text(226,219,'从化',blue,13):''))+
   compare('共同背景','同一换季情境','两势说明',seen?chosen:d?show[d]:'仅能读当次')
}
function problem(s,c){
 const {third:k,count,person,window:w,prior,trend:t,today}=s
 const both=frame(s)&&!today
 const proof=both?(t===4?['R16.1 一种强弱','R16.2 另一种强弱']:['R16.'+t+' 两势分支']):[]
 return {focus:'三张登记 · 另查'+(person?'乙':'甲'),subject:'样本和平素带',
   controls:options(s,['third','第三张换成',last],['count','三张一起数',['人数','独立次数']],
     ...(k===1?[['person','下图选择',['甲','乙']]]:[]),['window','下图观察范围',windows],
     ...(!w?[['prior','所选人另附平素带',['暂缺','另给']]]:[]),
     ['today','当次签',show],...(both?[['trend','另给一组比较条件',['同向','病势较强','质势较强','另向','反向未比强弱'],2]]:[])),
   diagram:done=>ledger([['总登记','甲一 · 甲二 · '+last[k],'上面计数，下方只换查阅范围']])+trends(s,c,done),
   questions:[tally(s),assess(s)],before:'三个登记号对应课堂片段。下方平素另给，不能靠两三个时点推成长期特征。图上的长短只表示题签明说的强弱。',
   instruction:'先把抄件放回原来那一次。再核对下方有没有本人的平素资料、当次方向和强弱条件。',
   after:'换人后须单独调取平素带。反向但没有强弱说明时保留多种可能。箭头没有个人刻度，不能预测下一步。',
   witnesses:['R15.0 基准另读','R15.1 阶段','R15.2 平素','Q11.5 信息合参',...proof],
   sources:['PAR5CB28Z','PBRRDQERK','PARH65R8E','PBRSDZZLF','PBRRXE6WA',...(both?['PBRLH3U4J','PBRYCT2WK',...(t===2?['PBRRLND5H']:[])]:[])],
   links:[reading('窗口与群组',167,{window:w===1?0:w===2?1:both?(t===0?5:t===3?7:6):2}),
     reading('所选人的平素和当次',116,{tab:0,person,prior:Number(!w&&!!prior),current:[1,0,2][today]}),
     both&&t!==4&&reading('两势比较',116,{tab:1,tendency:t})],
   quiz:['把一个人的一条记录另抄三遍，再统计人数，结果呢？',['四人','仍是一人','三人'],1,'抄件不增加被观察者。']
 }
}
export const habitAndEpisode=caseLesson(200,{third:0,count:0,person:0,window:0,prior:1,today:0,trend:0},problem,
 s=>({third:(s.third+1)%3,person:0,prior:Number(!s.person),trend:(s.trend+1)%5,window:0,today:0}),'四诊辨机',[
 '虚构登记用来练习取样。两势是传统推演，不替人判断状态。','人数看对象，次数看独立登记，平素与当次要分别给。','只有给出方向及相对强弱，才按相应分支讨论。','不拿复制补时间，不拿他人的平素带补当前对象。'
],(s,k,n)=>{
 if(k==='person')return {person:n,prior:0}
 if(k==='third'&&n!==1&&s.person)return {third:n,person:0,prior:0}
})
