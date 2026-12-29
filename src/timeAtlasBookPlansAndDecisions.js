import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,mint,ink,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger} from './timeAtlasSeminarInquiry.js'
import {relations,stroke} from './timeAtlasBookLines.js'

const indices=[2,3,0]
const jobs=['拟方案','定取舍','统筹']
const actions=['为班展列两套可行的讲解顺序。','选定本轮采用哪一套。','协调各组，让安排彼此照应。']
const titles=['谋虑','决断','统摄']
function office({person:i,display:h},c){
 const roles=indices.map(k=>c.officers[k])
 const [name,who]=roles[i]
 return {title:'筹备班展 · '+jobs[i],controls:row('谁在做这件事','person',jobs,i)+row('职官对照','display',['先想','核对'],h,2),
  plot:figure('展览中的三个问题，按所选任务把相应职分排在前面',185,
   [i,...[0,1,2].filter(j=>j!==i)].map((j,k)=>{
    const y=31+61*k,t=k?mint:gold
    return tag(57,y,jobs[j],t)+line(111,y,140,y,ink)+text(174,y,titles[j],t)+tag(261,y,h?roles[j][1]:'待配',h?t:blue,94)
   }).join(''))+compare('这一次',actions[i],'按职官取象',h?name+' · '+who:'先想职责'),
  bodyText:actions[i],caption:'置顶表示换了所问任务。三行没有规定生理先后。',contrast:'用课堂小事说明分工。人体判断无法从这个比方推出。',
  bids:['BRND893Y BRCC55FU','BR9VDLEC BRCC55FU BRKKT37W','BRXVQQQA BRL5EQSY'][i],quiz:['按这一项任务找职官，主语换成谁？',roles.map(x=>x[0]),i,who+'在这一步取'+titles[i]+'之义。'],
  links:[reading('十二官中的这一项',17,{tab:2,officer:indices[i]}),reading('对读取决与和',49,{person:i})]}
}
const positions=['初','二','三','四','五','上']
const marks=['两项皆无','只居中','只当位','中正']
function places({pattern:p,at:i,test:t},c){
 const v=relations(p,i,0,c),result=Number(v.middle)+2*Number(v.correct)
 const bit=v.seq[i],next=1-Number(bit)
 const drawing=[...v.seq].map((b,j)=>{
  const y=229-40*j,col=j===i?gold:mint
  return text(29,y,positions[j],col)+stroke(56,y,102,b,col)+text(220,y,j%3===1?'中位':'·',blue,13)+text(280,y,j%2?'偶位':'奇位',col,13)
 }).join('')
 return {title:v.info.name+' · '+positions[i]+'位 · '+(bit==='1'?'阳画':'阴画'),controls:row('从下往上选一画','at',positions,i,3)+
   row('只改所选一画','bit',['阴','阳'],Number(bit),2)+row('分两项标记','test',marks,t,2),
  plot:figure('中位只看第二与第五，奇位配阳，偶位配阴。金色为当前爻。',262,drawing)+
    compare('核对标记',t===4?'请先标记':t===result?'两项都判断正确':'拆开再看','分看两项',t===4?'位置和爻性分开核':v.center),
  caption:'只换爻性时，中位不移动，当位要重算。',bodyText:'中看上下两组三爻的中央。正看这画的阴阳是否与位置相配。',
  contrast:'借中正谈职分是延伸解释，得出的爻位不能证明胆的生理活动。',bids:'ARSWP5WC AR4W8L5S BR9VDLEC',
  quiz:['若改成'+(next?'阳':'阴')+'画，所选位置会怎样？',marks,result^2,'位置未动，爻性反转，只有当位的判断会翻转。'],
  links:[reading('在六位旧课复核',31,{pattern:p,at:i,rule:1}),reading('查胆的职分',17,{tab:2,officer:3})]}
}
const sides=['贮排胆汁','勇怯','少阳春生','中正']
const angles=['功能论述','生活意象','时序类比','借位释职']
const limits=['按传统分类看胆所藏和所排。','日常用语可用来理解比喻，不能从胆的形态判断人的胆量。','以春天的生发作比，借起始来谈作用。','既居中又当位，是用来解释职官称谓的一种读法。']
function distinct({account:i}){
 return {title:'胆 · '+sides[i],controls:row('把四种问题分开','account',sides,i,2),
  plot:ledger(sides.map((v,j)=>[v,j===i?limits[j]:'另题',j===i?'当前':'',j===i])),
  bodyText:limits[i],caption:'一次展开一条解释。',contrast:'职官、时序和生活意象不能互相替代，也不用于判断人的性格。',
  bids:['BRRZY9M9 BRMYX7EV','BR8CDLS8 BRRZY9M9','BR5C4FSA BRKKT37W','BR9VDLEC ARSWP5WC'][i],quiz:['当前讲法按什么理解？',angles,i,limits[i]],
  links:[reading('对照胆的两种分类',17,{tab:1,item:4}),reading('时序说法',49,{tab:1,period:3})]}
}
export const plansAndDecisions=studio(111,{person:0,display:0,pattern:42,at:4,test:4,account:0},'PBR9VDLEC PBRXVQQQA PARSWP5WC PBRND893Y PBRRZY9M9 PBRMYX7EV PBR8CDLS8 PBRCC55FU PBRKKT37W PBR5C4FSA PBRL5EQSY PAR4W8L5S',
 'pair.0 R22.0 R22.1 R22.2 F05.0 Q27.1',[
 ['班展分工',office],['两项中正',places],['另分四问',distinct]
],(s,k,n)=>{
 if(k==='bit'){
   const mask=1<<(5-s.at)
   s.pattern=n?s.pattern|mask:s.pattern&~mask
 }else s[k]=n
 if(k==='at'||k==='bit')s.test=4
})
