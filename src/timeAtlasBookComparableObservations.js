import {row,compare,figure,text} from './timeAtlasStudyKit.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {studio,ledger,sources,on,tag,arrow} from './timeAtlasSeminarInquiry.js'
import {observationTime} from './timeAtlasBookObservationTime.js'

const checks=['分组口径','兼项','观察与取材']
const values=[['沿用原标准','另换标准','标准未记'],['仍列乙项','改列丙项','兼项未记'],['同步记录','错开时点','时点未记']]
const keys=['rule','also','clock']
function revisit(s){
 const list=keys.map(key=>s[key]),missing=list.includes(2),different=list.includes(1)
 const review=list.flatMap((n,i)=>n?[checks[i]]:[]).join('、')||'三栏相合'
 return {title:'名称不变 · '+(review==='三栏相合'?review:'须复核'),
  controls:checks.map((head,i)=>row('只改复核记录 · '+head,keys[i],values[i],list[i])).join(''),
  plot:ledger([['甲 · 首次','甲组 · 原标准 · 有乙项','观察与取材同步'],['乙 · 复核','仍沿用甲组这一名称'],
   ...checks.map((h,i)=>[h,values[i][list[i]],['可核对','条件已变','待核'][list[i]],list[i]===0])])+
   compare('需要复核',review,'实测数值','两份均未提供'),
  caption:'甲和乙只代表两个时点的课堂记录。',bodyText:'按相同名称存档不意味着条件一直相同。尚无材料时不假定没有兼项。',
  contrast:'即使三栏相合，也只说明本题列明的几个前提满足。',bids:'AR92C4UQ ARSEVC4L BRUJLBLY BRTXWN6V',
  quiz:['按已记载的条件，应该保留哪句？',['三栏相合','有条件改变','有缺项待查','改变和缺项并存'],Number(different)+2*Number(missing),review],
  links:[reading('返回两次记录',43,{tab:2}),reading('拆开兼夹与时间',118,{moment:[0,1,2][s.clock]})]}
}
function timestamps(s,c){
 const {sample,report,observe}=s
 const v=observationTime.render({...observationTime.initial,sample,report,observe},c)
 return {title:'取材复查 · '+v.title,controls:row('沿用甲乙两份报告','sample',['引用同一份','乙另有取材'],sample,2)+
    row('只改收报时刻','report',['二日晚','三日晚'],report,2),
  plot:v.plot,caption:v.caption,bodyText:v.bodyText,contrast:'两次收到报告不保证有两次独立观察。另记的新表现不代替取材记录。',
  bids:'BRTXWN6V BRXPH4UR BRX2J3PX',quiz:['两份报告引了几次采集？',['同一次','两次','看收报早晚'],sample,'查两条线的采集点，不数报告数。'],
  links:[reading('回原时间线',60,{sample,report,observe})]}
}
const hypotheses=['背景不同','多项共现','时点不同']
function research({mask:b}){
 const included=hypotheses.filter((_,i)=>on(b,i))
 return {title:included.length?'多因微效 · 提出设想':'先留问题',controls:sources('哪些线索值得继续问',b,hypotheses),
  plot:figure('问题可以汇合，右边验证栏尚无材料',192,
   hypotheses.map((n,i)=>{
    const y=33+i*62,active=on(b,i)
    return tag(69,y,n,active?mint:blue,125)+(active?arrow(143,y,171,94,gold):'')
   }).join('')+tag(235,94,included.length?'待检假说':'待提问',gold,112)+text(235,151,'验证 · 空',blue))+
    ledger([['已提出',included.join('、')||'暂无线索'],['验证所缺','比较条件、独立观察与复核']]),
  caption:'箭头表示提交一个问题，没有效应大小或显著性。',bodyText:'多个因素各自的影响可能很小，这是要检验的设想。增加线索不会自动证明原因。',
  contrast:'图中没有疗效结果。',bids:'BRXBLNJ2 BRBXJ6EW ARCJ4Q4X ARGCLJD7',quiz:['这一步最多做到哪里？',['留下问题','提出候选假说','因果已验证'],Number(!!b),'验证栏始终没有数据。'],
  links:[reading('比较提问和支持材料',84,{tab:2}),reading('研究对象如何选',60,{tab:2,method:1})]}
}
export const comparableObservations=studio(120,{rule:0,also:0,clock:0,sample:0,report:0,observe:0,mask:7},'PAR92C4UQ PBRXBLNJ2 PBRTXWN6V PARSEVC4L PARCJ4Q4X PARGCLJD7 PARBFZ3KC PBR8WHFX6 PBRUJLBLY PBRX2J3PX PBRWURH88',
 'R32.0 R32.1 R32.3 R38.1 R38.2 Q11.5',[
 ['初次与复核',revisit],['两次取材吗',timestamps],['假说与验证',research]
])
