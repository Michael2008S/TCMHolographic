import {figure,text,line} from './timeAtlasStudyKit.js'
import {maps} from './timeAtlasBookFigurePractice.js'
import {mapLabels} from './timeAtlasBookFormulaEditions.js'
import {sharedFormulaNode,comparisonNames,commonNames} from './timeAtlasBookSharedIngredient.js'
import {tag,arrow,ledger,on,sources} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const tasks=['同名两图','同名合读','潜与敛','给时点','加异议','格位与旁注']
const times=['明说有邪','另论未感','时点未给']
const extra=['收起','配伍用语','整方问题']
const note=['','相须、相使在说关系，君、臣等在问本方中的角色。不能用前一组词替换后一组。',
 '比较整方需另列整体资料。单个材料的归类或一条解释不能代作验证。']
const titles=['甲','乙']
function slip(name,member,issue,word,reason,position,hold=false){
 return {name,member,issue,word,reason,position,hold}
}
function byName(j,f){
 const {label,link}=sharedFormulaNode(j,f)
 const role=link.split(' · ').at(-1)
 return slip(comparisonNames[j],label,j===2?'合图所借':'这幅图的分工',role,
   j===2?'在合读图中重新讲联系，不是把前两次分工相加。':'只核对这个名称在所选图中的栏位。','本图标记 · '+role)
}
function pair(s){
 const {mode:i,material:f,chart:v,spot:j,challenge:d,moment:k}=s
 if(i<2)return [byName(0,f),byName(i+1,f)]
 if(i===2)return [
   slip('潜的比方','重物','读方向','趋下','从重物的比方取趋下，不代表可以量出重量。','取重而落的方向'),
   slip('敛的词义','收束','读动作','向内收','只讲收束，没有指定身体部位。','说的是往内合拢')]
 if(i===3)return [
   slip('原图角色','防风','只核格位','佐栏','原图的角色由图内登记给出。改时点不重排。','题中这一处标在佐栏'),
   slip('时点解释','防风',times[k],['从疏散读','从卫外读','先补时点'][k],
     k===2?'没有给讨论的时点，暂缓选择。':'这是特定时点下的方解，换时点要另核。',
     ['有外邪这个前提，方解从散来谈。','另一说先设未感，再论升散与护表。','没有交代所论的时点。'][k],k===2)]
 if(i===4)return [
   slip('黄土汤','主旨','温脾与统血','主旨仍在','对制约之说的疑问，没有否定这一题的主旨。','这一栏只列温脾与统血'),
   slip('反向解释','另一向','制约的理由',d?'理由待核':'有此解释',
     d?'提出异议还不足以裁定哪一种解释正确。':'眼下只有一说，不能判理由已证实。',
     d?'反问两向若相抵，还怎样说明温养？':'借另一向解释如何牵制偏失。',!!d)]
 const m=maps[v],pin=m.pins[j]
 return [slip(mapLabels[v],pin[2],'图中作用',pin[3],'这一格有位置和关系说明。',m.view),
   slip(mapLabels[v],'附在图旁','另有一说','只属旁注','旁注要向独立说明核查，格位不替它作答。',m.claim[1])]
}
function lineQuestion(s,row,j){
 const show=on(s.mask,j)
 const prompt=titles[j]+' · '+row.name+'，现在能保留哪一步？'
 const words=show?row.word:'本线待查'
 const bad=show?'删掉成员':'照搬另图'
 const why=show?row.reason:'只有这条说明缺席，不会给另一条多添根据。'
 const key=[j,row.name,row.member,row.issue,show,show?row.word:''].join('/')
 return question(key,prompt,j+row.name.length+Number(show),
   [words,why],[bad,'名称与解释分开放，不能由另一幅图替它决定。'],
   [row.hold&&show?'另说已定':'已证整方','单条关系或一处质疑，不能用来作出这个判断。'])
}
function diagram(s,rows,done){
 let art=''
 const order=s.swap?[1,0]:[0,1],labels=[]
 for(const [at,i]of order.entries()){
   const x=81+158*at,tone=i?mint:gold,show=on(s.mask,i),ok=show&&!rows[i].hold
   const label=done&&show?rows[i].word:ok?rows[i].issue:'待查'
   labels.push(titles[i]+' · '+rows[i].name+'，'+rows[i].member+(ok?'，实线至':'，虚线至')+label)
   art+=text(x,16,titles[i]+' · '+rows[i].name,tone,13)+tag(x,51,rows[i].member,tone,131)+
     (ok?arrow(x,69,x,110,tone):line(x,69,x,110,blue,1.5,'stroke-dasharray="3 4"'))+
     tag(x,131,label,ok?tone:blue,138,13)
 }
 return figure('甲乙独立。从左到右，'+labels.join('。'),161,art)+
   ledger(order.map(i=>[titles[i]+'据',on(s.mask,i)?rows[i].position:'说明收起',null,on(s.mask,i)]).concat(s.other?[['另读',note[s.other]]]:[]))
}
function problem(s){
 const {mode:i,material:f,chart:v,spot:j,challenge:d,moment:k,other:r,swap}=s
 const rows=pair(s)
 const inputs=i<2?[['material','同名材料',commonNames]]:i===3?[['moment','只改乙的时点',times]]:
   i===4?[['challenge','只问制约理由',['原说','展开质疑']]]:i===5?[['chart','回看原图',mapLabels,4],['spot','固定本格',maps[v].pins.map(p=>p[2]),2]]:[]
 const first=i<2?reading('回查同名材料',106,{tab:0,formula:i+1,material:f,uncover:1}):
   i===2?reading('潜敛原问',173,{pair:4,task:1,swap}):i===3?reading('按时点回看',132,{tab:0,moment:k,note:0}):
   i===4?reading('查原来的异议',131,{tab:1,pin:2,challenge:d}):
     reading('回本格查旁注',214,{chart:v,spot:j,mask:(s.mask<<1)+1})
 return {focus:tasks[i]+' · '+(swap?'乙左':'甲左'),subject:'撤一条解释，哪一边改变',
   controls:options(s,['mode','两图对读',tasks],...inputs,['swap','只换图位',['甲在左','乙在左']],
     ['other','另查问题',extra])+sources('逐条收回说明',s.mask,['甲的理由','乙的理由']),
   diagram:done=>diagram(s,rows,done),
   questions:rows.map((b,j)=>lineQuestion(s,b,j)),
   before:'节点是题中的对象，箭头表示有说明可以查，虚线表示这一条尚待核。金色始终是甲，绿色始终是乙。',
   instruction:'每次撤一张理由。看同名的角色、方向和时点是否会一起改变。交换图的位置再核对。',
   after:'一张签改变，只退回依赖它的解释。对乙的质疑不能变成甲的证据。比较格位本身也不构成用药理由。',
   witnesses:['R32.0 已给资料',...(s.mask<3?['R32.3 条件限制']:[]),
     ...(i===1?['R33.0 相似处']:i===2?['R23.0 本性另问','R23.2 同气另问']:i===4&&d?['R33.2 重查理由']:[])],
   sources:[['PBRTYN568','BRRH54LG'],...(i<2?[f?['PBREPREK9','BR22L5SK']:'PBREPREK9',i?['PBR7V9R8Z','BRWZ7BYK']:f?['PBR2YM7EK','BR7CWQ4C']:['PBR2YM7EK','BR2MPNXP']]:
     i===2?[['PAR7AB2S4','ARFLLMH7'],['PAR7AB2S4','ARLZWP6Z']]:i===3?['PBRBB8K3T','PBR3CHRM4']:i===4?['PBRLNNEJH',['PBR5HNC9T','BR5DH3E4'],...(d?[['PBRL28DPL','BR8W9ZPN']]:[])]:[maps[v].refs[2]]),
     ...(r===1?['PBRVJ87CM','PBRXNCLH3']:r===2?['PBRJSC8HK']:[])],
   links:[first,reading('再查角色依据',94,{tab:2,proof:0}),reading('分开两种说法',191,{board:1,swap})],
   quiz:['甲的理由受质疑，乙有没有因此得到新材料？',['多一条','没有增加','两边抵消'],1,'分别核查两边，不按胜负记证据。']
 }
}
const base={mode:0,material:0,chart:0,spot:0,moment:2,challenge:0,mask:3,swap:0,other:0}
export const edgeObjections=caseLesson(215,base,problem,
 s=>({...base,mode:(s.mode+1)%6,swap:s.swap}),'药方比较',[
 '这里核对传统方论与独立的教学示意。','角色、比拟方向和时间前提各有专门的一张签。',
 '材料给到哪条关系，就只保留该关系可核的部分。','异议不等于独立反证。没有依据的两边可同时暂缓。'
],(s,k,n)=>{
 if(k==='mode')return {...base,mode:n,material:s.mode<2&&n<2?s.material:0,mask:s.mask,swap:s.swap,other:s.other}
 if(k==='chart')return {chart:n,spot:0}
})
