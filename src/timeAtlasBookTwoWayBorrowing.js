import {figure,text,path,group,pick} from './timeAtlasStudyKit.js'
import {tag,arrow,ledger,on} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const targets=['整体分层','脏职','材料取象']
const questions=['图说医理','医理说图']
const given=['从一个整体分说形与用。','从肝的疏泄举出舒展和通达两面。','同一教学样片有另记的质地与气味。']
const lines=[
 [['借分层','一总两分，借来说明由整体分看形用。'],['回读层次','从形用分说，回看上下一层的关系。']],
 [['借展开','两臂向外张开，比拟职分中的舒展。'],['回读张势','从疏泄的说法，另选线条向外展开的一面。']],
 [['借并列','两格分别容纳两类材料描述。'],['回读双栏','从质地和气味分列，提示两格可以并排查。']]
]
const titles=['收起','结构和年代','转述和补解','曾用与最早','相通与同源','材料类型','从何起问']
const notes=['','分支结构可核，发生年代待查。哪些材料能分别支持这两问？',
 '甲复述题签，乙补了一种理解。另问谁先提出，需要什么独立记录？',
 '设有匿名用例。它之前有没有更早的例子，需要到哪里查？',
 '甲只说可互相说明。乙另说来自同一源头。请分别列出所需依据。',
 '图形负责展示一分为二，位置数可清点。讨论这对医理有何意义，还要另列解释。',
 '把想追问的起点、可能的解释和已核对的材料分栏，哪一项可以回答年代？']
const records=['正读再反读','附匿名例','往返回读']
const itinerary=[['图到医','医到图'],['图到医','图到医'],['图到医','医到图','图到医']]
function panels(t,s,d){
 const yes=on(s.mask,2*t+d),other=on(s.mask,2*t+1-d)
 const note=yes?lines[t][d][1]:'没有本向解释，另一张签不能移用'
 const rows=[['题内描述',given[t]],['解释方向',questions[d],note,yes],['相反一向',other?'另有一张':'收起',null,other]]
 return ledger(s.layer?rows:rows.slice(0,1))
}
function decide(t,s,d){
 if(!s.layer)return question('keep'+t,'收起借象层后还能查什么？',t,
   ['题内描述','下掉附加的图义，仍有本题自己的材料。'],['借义已定','解释签另查。'],['没有材料','读描述那一行。'])
 const seen=on(s.mask,2*t+d),[label,hint]=lines[t][d]
 return question('borrow'+t+d+Number(seen),'此刻沿金箭头，可以读到哪一层？',t+d+Number(seen),
   [seen?label:'本向待补',seen?hint:'即便反向有据，也不能替当前目标和方向填一张。'],
   [seen?'本向缺签':label,'要有当前这一张说明，不能照搬其他目标。'],
   [lines[t][1-d][0],'这要换到相反方向，再核那一向独有的说明。'])
}
function origin(k){
 const words=['一次，来路待查','未换，例内曾用','两次，来路待查']
 const why=['改变解释方向一次，不能因此说有共同来源。','假定有一张匿名使用记录，至多能说用过。方向没变，也不能判谁最早。','去再回，换了两次。解释可往返，历史材料并未增加。']
 return question('trace'+k,'另读回放，换向几次？能核到哪一步？',k+2,
   [words[k],why[k]],[words[(k+1)%3],'相邻两次方向不同才计一次，例子须另给。'],
   [k===1?'未换，可定首创':'有来回即同源','讨论年代与历史来源需要另查材料。'])
}
function frame(d){
 const x1=d?206:114,x2=d?114:206
 return figure('一格向两边分出两格。金色箭头只指出要解释谁 · '+questions[d],162,
   path('M160 27L71 68M160 27L249 68',mint,2.6)+tag(160,22,'总',mint,59)+tag(69,67,'分甲',blue,78)+tag(251,67,'分乙',blue,78)+
   tag(59,132,'图框',gold,94)+tag(261,132,'题内描述',gold,94)+text(160,109,'解释',blue,12)+arrow(x1,132,x2,132,gold))
}
function story(k){
 const entries=itinerary[k]
 const art=entries.map((w,i)=>tag(160+(i-(entries.length-1)/2)*104,31,w,k===2&&i===1?gold:blue,94)).join('')
 return figure('独立回放，按次序读 · '+entries.join('，'),58,art)+
   ledger([['史料假设',k===1?'题中另给匿名使用记录一份':'只有图义的讨论']])
}
function problem(s){
 const {target:t,direction:d,mask:m,layer:l,record:k,note:n}=s
 const marks=questions.map((w,j)=>{
   const i=2*t+j,show=on(m,i)
   return pick('mask',m^(1<<i),w+' · '+(show?'撤下':'补签'),show)
 }).join('')
 return {focus:targets[t]+' · '+(l?questions[d]:'只看描述'),subject:'换向之前先找另一张签',
   controls:options(s,['target','图框不动，换目标',targets],['layer','借象层',['收起','展开']],
     ...(l?[['direction','谁用来解释谁',questions]]:[]))+(l?group('本目标单独保存的两张签',marks):'')+
     options(s,['record','下栏独立回放',records],['note','另开讨论',titles]),
   diagram:()=>(l?frame(d):'')+panels(t,s,d)+story(k)+(n?ledger([['讨论',notes[n],'不改变匿名例的条件']]):''),
   questions:[decide(t,s,d),origin(k)],
   before:'上栏的问题每次只用一张方向签。下栏是独立的回放，从左到右逐次读。匿名材料均为虚构课堂设定。',
   instruction:'给当前方向补签。反向再问一次，或固定图形换目标。回放只数相邻两次的方向变化。',
   after:'来回解释是两次不同的任务。比较主张不能折算成历史证据，个别使用记录也不足以认定最早。',
   sources:[['PARED8F4T','AR59GNAW'],'PAR6HXMFK','PARXA27VU','PAR4VMM3G',['PARPEAF8D','ARAAG243'],...(n===4?['PARVYJHV5','PARVC6A2B']:n===5?['PARBS9RVS']:[])],
   witnesses:[!t?'methods.6 核构形':t===1?'methods.1 取木的哪面':'methods.5 何时放下',
     ...(t===1?['R09.2 疏通与伸展']:[]),...(!t?['R33.0 相似点']:[]),
     ...(n===1?['methods.4 观察和设想']:n===5?['R33.2 再问证据']:[])],
   links:[!t?reading('从整体到分工',84,{tab:0,scheme:d}):t===1?reading('固定肝再看木',26,{tab:2,trait:2}):
     reading('质地和气味各查',169,{focus:d,side:0}),
     reading('方法与来源分问',31,{tab:3,essay:0}),
     reading('换读法再核一遍',185,{topic:t,reverse:d,supply:l?0:3})],
   quiz:['同一幅分支图借给三个问题，至少还需要什么？',['一张通用的理由','各题的独立说明','共同的历史来源'],1,'图形可以沿用，针对不同对象选取的特征各有依据。']
 }
}
export const twoWayBorrowing=caseLesson(210,{target:0,direction:0,layer:1,mask:1,record:0,note:0},problem,
 s=>({target:(s.target+1)%3,direction:1-s.direction,record:(s.record+1)%3,layer:1}),'条件取象',[
 '借图说明和由医理读图是两种课堂解释，史实另查。','三项描述各自保留，两向解释各有签。下栏仅作论证练习。','箭头只指本次解释目标，不代表先后与传播。','讨论意见不补事实，未查的年代和首创保持开放。'
])
