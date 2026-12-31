import {figure,text,compare} from './timeAtlasStudyKit.js'
import {lists,subjects} from './timeAtlasStudyLists.js'
import {tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'

const targets=['女子胞','精室','胆','脑']
const counts=['查成员','逐项计','合并同名']
const kinds=['形体说','命门丹田','并看两说']
const roles=['功能与形体的说法','从封藏引申同源','保留形体说与引申']
const rosters=lists.slice(1,3)
const repeats=rosters[0].filter(name=>rosters[1].includes(name))
const all=rosters.flat()
const sizes=[0,all.length,new Set(all).size]

function classified(target,method){
 if(method){
   const n=sizes[method]
   return question('count'+method,'按“'+counts[method]+'”，两份名单共多少项？',method,
     [n+' 项',method===1?'重名仍分两次计入。':'只有'+repeats.join('、')+'重复，要少计一次。'],
     [sizes[3-method]+' 项','记得先读本次怎样处理重名。'],[n+2+' 项','另说和比方没有加进名单。'])
 }
 const hits=rosters.map(a=>a.includes(target))
 const answer=hits[0]&&hits[1]?0:hits[1]?1:2
 const choices=[['两表都有','两表的交集有'+repeats.join('、')+'。'],['仅在奇恒','六腑未列此项，请核对奇恒一栏。'],['两表未列','另说没有改动名单。']]
 return question('list'+target,'只按两份名单，'+target+'列在哪里？',answer+1,
   choices[answer],choices[(answer+1)%3],choices[(answer+2)%3])
}
function relation({subject:i,vessel:j,kind:k,given}){
 if(!given)return ['联系说明已收起','待补联系','没有把所选的两项联系起来，不能从分类补上。']
 if(!i&&j!==1)return ['从天癸与冲任谈起','有功能联系','传统分期可供对读，这一段没有指定准确起点。']
 if(i===1&&k)return [roles[k],'仅是引申','共同起源在此是一种推想。不能扩为三条完整路线。']
 if(i===3&&j===1)return ['循行文字涉及脑','有文字联系','传统表述提到这一处，和脑的职分是两问。']
 return [[ '只给冲任一段',roles[0],'只给两表交集','只谈督与脑'][i],'当前未说明','这一条没有说明所选脉与对象的联系，暂不连。']
}
function inspect(s,c){
 const {subject:i,vessel:j,basis,paint}=s
 const [name,term,,,id]=c.vessels[j]
 const [proof,choice,why]=relation(s)
 const scene=basis&&paint&&id?c.vesselScene(j):undefined
 const position=!paint?'参照关闭':!id?'未配此脉体表线':'另有体表参照'
 const place=!paint?'关闭参照':id?'限体表线':'只查文字'
 const q=basis?
   question('map'+j+paint,'按目前的图谱开关，'+name+'能读到哪里？',j+paint,
     [place,!paint?'图谱关闭，分类和文字照常。':id?'可核对既有体表线，不能向内延长。':'这条脉只有文字参照，不能借旁边的金线。'],
     [paint&&id?'图上无此脉':'可画体表线','查的是本次打开的资料。'],['定内行起点','体表线和海的比喻都不能标出起点。']):
   question('join'+i+j+proof,'中栏对'+targets[i]+'和'+name+'说到哪一步？',i+j,
     [choice,why],[choice==='待补联系'?'已给联系':'可定完整路线','须有相应段落，不能拿名称或图谱补成说明。'],
     ['可定个人时点','传统分期不能拿来推算个人情况。'])
 const linked=s.given&&choice!=='当前未说明'
 return {proof,position,scene,q,term,linked}
}

function chart(s,c,part,done){
 const {subject:i,vessel:j,count}=s
 const item=targets[i],name=c.vessels[j][0]
 const list=rosters.map((a,n)=>[n?'奇恒':'六腑',a.filter(x=>!repeats.includes(x)).map(x=>x===item?'本项（'+x+'）':x).join('、')])
 const pins=targets.map((label,k)=>[42+79*k,27,'subject',k,label,i===k,73])
 const edge=part.linked?arrow(104,89,216,89,gold):text(160,89,'暂不连',blue,13)
 return figure(item+'与'+name+'的说明 · '+part.proof,121,tag(52,89,item,mint,95)+
   tag(268,89,name,mint,95)+edge,pins)+
   ledger([['名单','共列 · '+repeats.join('、'),list.map(([name,rest])=>name+'另列'+rest).join('。')],
     ['联系',part.proof,i===1?'精室另说 · '+kinds[s.kind]:'仅核对中间这条线',!!s.given],
     ['位置',part.position,part.term+'是比喻，不能定位',!!s.paint]])+
   (done&&count?compare('两表交集',repeats.join('、'),'本次规则',counts[count]):'')
}

function problem(s,c){
 const {subject:i,vessel:j,basis,paint,kind:k,given,count}=s,target=targets[i],part=inspect(s,c)
 const subjectSources=[['PBRCQGKF4','PBRCDCY4P'],['PBRB7DD9W','PBRSVVAQV',...(k?['PBRMMZXSF',...(given?['PBR59W3UJ']:[])]:[])],['PBRHCXDLM'],['PBRNSJ4PX',...(j===1&&given?['PBR4CKXHX']:[])]][i]
 const peer=i===1?['F15.0 藏精','F18.3 封藏',...(k===2?['variants.5 另看原分类','variants.8 另看解释']:[])]:['F15.2 分期旁读']
 return {focus:target+' · '+c.vessels[j][0],subject:'分类、联系与位置',
   controls:options(s,['count','第一问 · 名单怎样读',counts],['vessel','联系哪一脉',c.vessels.slice(0,3).map(v=>v[0])],
     ...(i===1?[['kind','精室另说',kinds]]:[]),['given','中栏材料',['收起','列出']],
     ['paint','图谱开关',['关闭','打开']],['basis','第二问 · 查哪一栏',['联系','位置']]),
   diagram:done=>chart(s,c,part,done),
   questions:[classified(target,count),part.q],
   before:'图上点名称，分类和计数只查名单。联系与位置分栏，核对位置后才显示已有体表参照。',
   instruction:'先定用哪个计数办法。再查中栏有无明确说明，或者改查图谱范围。另说不自动加入名单。',
   after:i===1?'形体与职分可涉及多处，命门与丹田另有解释。像肾的配属异说一样，要先分清问题，不能彼此补成坐标。':
     '胆可两表同见。女子胞与冲任、脑与督脉各有表述。分类、功能说明和体表线各有自己的范围。',
   scene:part.scene,
   witnesses:peer,sources:['PBR73HB6M','PBRHE6WKB',...subjectSources],
   links:[reading('两份名单查同名',145,{subjectNo:subjects.indexOf(target),left:1,right:2,unique:Number(count!==1)}),
     i<2&&reading('四层原课',85,{tab:0,vessel:j,subject:i,focus:basis?3:2,paint,extend:Number(!!(given&&k))}),
     i===1?reading('精室两说对照',107,{tab:1,kind:k}):i===0?reading('分期另读',108,{tab:0,sequence:0,passage:1}):
       reading('只查六项',17,{tab:1,item:lists[2].indexOf(target),addendum:0})],
   quiz:['只记录三脉同源的说法，可以怎样标示？',['画完整深部线','列为解释','生成起点坐标'],1,'共同起源的解释没有给出可绘制的路线。']
 }
}
export const vesselRegisters=caseLesson(196,{subject:0,vessel:0,kind:0,count:0,given:1,paint:1,basis:0},problem,
 s=>({subject:(s.subject+1)%4,vessel:(s.vessel+1)%3,kind:0,basis:1-s.basis}),'形神经脉',[
 '分期、藏精及起源的说法用于比较。不能作为个人判断。','分别查名单、关系文字与本机图谱。',
 '另说不增名额。只有另备体表数据时，才在已给范围内参看。','没有位置资料时回到文字，不从名称、海的比喻或同源补画路线。'
],(s,k,n)=>k==='subject'?{subject:n,kind:0}:undefined)
