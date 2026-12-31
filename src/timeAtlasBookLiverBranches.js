import {options,caseLesson} from './timeAtlasSeminarCase.js'
import {compare,body,partner} from './timeAtlasStudyKit.js'
import {ledger,on} from './timeAtlasSeminarInquiry.js'
import {decide,detail,rails} from './timeAtlasBookSteps.js'
import {reading} from './timeAtlasSeminarKit.js'

const names=['情志','脾胃','胆','藏泄']
const relations=['情志的调畅与气机的舒展合看。','从肝的升发看它怎样帮助脾升、胃降。','肝的疏泄也联系胆汁的排出，此处还要读降。','讨论生殖时，把肝的疏泄与肾的封藏放在一起。']
const roles=['职官说','只看贮排','两栏并看','春升说']
const rows=[['PBRCSVDH7','BR3J3Q7G'],['PBRJTDAZ4','BRFBHT73'],'PBR7ACFJE','PBR74KV82']
function problem({focus:f,mask:m,role:r,time:t}){
 const branch=on(m,f),work=r===1||r===2,office=r===0||r===2
 const stem=on(t,0),hour=on(t,1)
 const scene=body(0)
 if(f===1&&branch)scene.lights.push(...body(2).lights,partner(2))
 if(f===2&&(branch||work))scene.lights.push(partner(0))
 if(f===3&&branch)scene.lights.push(...body(4).lights)
 const kind=branch?0:f===2&&work?1:2
 const graph=rails('点各行增减本题中的联系',names.map((name,i)=>[i===f?'肝 · 在问':'肝 · 疏泄',
   on(m,i)?'收起联系':'补回联系',name,on(m,i),['mask',m^(1<<i),on(m,i)]]))
 return {focus:'从一职向外分读',subject:'肝的疏泄与胆的两类叙述',
  controls:options({focus:f,role:r,time:t},['focus','核哪一支',names,4],['role','关于胆的材料',roles,2],['time','另核两种记号',['都缺','只给甲','只给子','两项都有'],2]),
  diagram:done=>graph+ledger([[names[f],branch?relations[f]:'这条联系已收起。','仅核当前题面',branch]])+
   compare('胆的职分',work?'贮存胆汁，按需排出。':'未给贮排记录。','另一种说法',office?'借职官分说肝谋划、胆决断。':r===3?'借春天生发来讲开端。另以木的舒展解释疏泄。':'未给比拟。')+
   compare('甲',stem?'在天干中借阳木配胆。':'缺分类材料。','子',hour?'在地支配时中查胆经。':'缺配时材料。')+
   detail(done?'借职官谈分工，借春升谈开端。都不能据此评价一个人的性情。':'点图上的每一行都能单独增减那条联系。'),
  questions:[decide('link'+f+Number(branch)+Number(work&&f===2),'就'+names[f]+'这一支，还能读出什么？',kind,[
    ['核到联系','有直接说明，把疏泄与所问对象连起来。'],['单见贮排','当前只核到胆的这项职分，和疏泄的联系已收起。'],['关系待查','缺少选中支路的说明。比拟、记号和别支都补不上。']]),
   decide('marks'+t,'甲和子能分别依据什么来读？',t===3?0:t?1:2,[
    ['各有来路','甲看分类，子看配时。都排在开头也要各查所据。'],['只据一项',stem?'甲的分类还在，子时另核。':'保留子时一项，甲的分类另核。'],['两项待查','叙述职分或比拟没有提供这两种记录。']],1)],
  before:'疏泄先从气的条畅来理解。拿同一职分分问四条联系。',instruction:'先定所问，点图收起该支。只给谋断，再补贮排，看看能否把线接回。',
  after:'单讲胆的工作与交代肝胆怎样协作，所需说明不同。甲与子可比较次序，不能用来推出个人作息。',
  sources:['PBRSPMHRZ',...rows.filter((x,i)=>on(m,i)),work?'PBRRZY9M9':null,office?['PBRRZY9M9','BR6428QH']:null,r===3?'PBR5C4FSA':null,r===3?['PBR37S26Z','BRUPEA8D']:null,
   stem?['PBRQSQR8R','BRF4CNCE']:null,hour?['PBRQSQR8R','BRFAYSKE']:null,t?['PBRQSQR8R','BR2SVBU5']:null,hour?'PBR3TD6WA':null,hour?['PBRUYCRVD','BRBYANVK']:null].filter(Boolean),
  witnesses:['F01.0 疏泄所指',m===15&&'Z1.0 肝的多项职分',on(m,1)&&'Q13.1 脾胃升降',r===3&&'R22.1 春生说',r===3&&'F01.2 疏泄取象',
   stem&&'R31.0 天干',hour&&'R31.1 地支配时',t===3&&'R31.2 合读次序'].filter(Boolean),
  links:[reading('回看谋与断',189),reading('另看配时',49)],scene,
  quiz:['已知胆能贮排胆汁，还缺什么才能说明肝胆协作？',['职官称谓','疏泄怎样影响排出','时段名'],1,'需要把两者连接起来的说明。']}
}
export const liverBranches=caseLesson(229,{focus:2,mask:15,role:2,time:3},problem,
 s=>({focus:(s.focus+1)%4,mask:s.mask^(1<<((s.focus+1)%4)),role:(s.role+1)%4,time:(s.time+1)%4}),
 '脏腑协作与形神',['按传统脏腑分工来读，另列比拟和配时。','四条材料只负责各自一支。','看协作须有直接的联系说明。','收起联系表示本题未给，三维只提示相关脏腑。'])
