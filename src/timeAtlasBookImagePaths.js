import {clues} from './timeAtlasBookAnalogy.js'
import {duties} from './timeAtlasStudyDuties.js'
import {body,figure,line,text} from './timeAtlasStudyKit.js'
import {ledger,sources,on,arrow} from './timeAtlasSeminarInquiry.js'
import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'

const organ=id=>duties.find(d=>d.id===id).organ
const sets=[
 ['肝与筋',organ('F01'),'屈曲后又伸直','传统藏象从肝血濡养讲到筋。','枝条分叉','说枝形时看静态，屈伸要另有动作记录。'],
 ['肺的宣发',organ('F10'),'呼出时气向外','把向外布散放在宣发一侧理解。','云气外散','只借向上向外的趋势，不能从云推得肺的作用。'],
 ['肝的疏泄',organ('F01'),'春梢逐渐舒展','这里取调畅气机这一职分。','嫩梢伸展','借舒展来解释条畅，不能把树形当作人体结构。']
]
const names=sets.map(t=>t[0]),tags=clues.map(a=>a[0])
const views=['原来画法','拉长示意','反转读向']
const questions=['有何形态','外面看见什么','前后怎样变','两处时序可比吗','要借哪一性','相对哪一边说','图上只取哪一点','分工怎样比','谁的体察']
const guidance=[
 '只看形态，不能演示具体动作。','先记所见，解释另列。','须有前后的成对记录，单看一刻还不够。',
 '时序比拟要分清两边的主体。','归类依据要具体，不能只认类名。','相对用词要先定参照。',
 '三画可帮助分组。经络如何分层另须经络的分类根据。','官职名能提醒分工，不能代写某脏的职分。','体察有自己的来路，不能代作共同观察。'
]
const entries=['PBRX4HVY8','PBR76A9WB','PBRR3DCEQ','PBR2CPRJ6','PBRYUTBB5','PBRUFJKH6','PBRYZCMJQ','PBR3D3FVN','PBRFLZUUG']
const labels=['对照观察','借一特征','另找材料']
function route(p,j,mask,view){
 if(j===1&&on(mask,0)&&p!==2)return 0
 if(!on(mask,2))return 2
 if(j===0||j===6)return 1
 if(j===3&&p===2&&on(mask,0))return 1
 if(j===4&&p!==0&&view!==2)return 1
 return 2
}
function sketch(p,v){
 const x=v===1?112:72
 const coords=(x,y,a,b)=>v===2?arrow(a,b,x,y,gold):arrow(x,y,a,b,mint)
 const glyph=p===0?line(160,90,160,46,mint,3)+line(160,46,160-x,14,mint,3)+line(160,46,160+x,14,mint,3):
  coords(160,87,160-x,20)+coords(160,87,160+x,20)+(p===1?coords(160,87,160,8):'')
 const hint=p===0?'静态轮廓没有动作箭头':v===2?'箭头改向，原先的方向还在吗？':'只取向外伸展的趋势'
 return figure(sets[p][4]+'的关系示意。'+hint,143,glyph+text(160,119,hint,blue,14))
}
function problem(s){
 const {target:t,packet:p,mask:m,view:v,way:j}=s
 const [name,,seen,role,shape,why]=sets[p],active=p===t,keep=on(m,2)
 const given=active&&on(m,1),record=active&&on(m,0)
 const direct=given?0:record?1:2,reply=active?route(p,j,m,v):2
 const first=decide('basis'+p+t+(m&3),'就当前目标，观察和职分两栏能支持到哪里？',direct,[
   ['有本项说明','主题和手中职分相合。观察、比喻各自核对。'],['只留所见','可保留这条观察，但还缺本项职分的独立说明。'],['两栏不够','检查材料是否针对当前目标，不能移用旧对象的说明。']],p)
 const key='route'+p+t+j+reply
 return {focus:names[t]+' · '+tags[j],subject:'取象从哪里来',
  controls:options(s,['target','这次要问',names],['packet','手里保留哪一组',names],
   ['way','选一种来路倒查',tags,3],...(keep?[['view','只改图示',views]]:[]))+
   sources('材料可分别收起',m,['观察','职分','图形比拟']),
  diagram:done=>ledger([['当前目标',names[t],'三维标出所问位置。换读图方向，不挪动人体。'],
   ['手上材料',name],['观察',on(m,0)?seen:'未列',null,on(m,0)],['职分',on(m,1)?role:'未列',null,on(m,1)],
   ['图形比拟',keep?shape:'未列',keep&&why,keep]])+(keep?sketch(p,v):'')+
   detail(tags[j]+' · '+questions[j]+'？'+guidance[j])+
   (done?detail(active?'本组材料可分几路查，不能把几路解释当成几次独立观察。':'方法可以再用。换目标后，请换成对应材料再核。'):''),
  questions:[first,decide(key,'只按选中的来路，手中材料可以怎样参加这一问？',reply,[
    [labels[0],'外在动作可以单独登记。'],[labels[1],'形态或方向只用作比拟，不独证功能。'],[labels[2],'题设未给所需材料，或换目标后原来的线索不能直接沿用。']],j)],
  before:'先定这次问什么，换目标时保留原来三栏。登记观察时只记可见动作，做比拟时只借说得清的特征。',
  instruction:'收起职分，再只留图形。切到肺的宣发，先不换材料。重新选肺的一组，对照反转箭头的结果。',
  after:'指向变了，原先的方向比拟要重核。静态形状不说明动作。九类是不同提问角度，可以交叉。',
  sources:['PBRCSMQCZ',entries[j],...(j===6?['PARZHTHSX',...(p!==1?[['PBRXG44NX','BRL4Z4SB']]:[])]:[]),
    ...(p===0?['PBRM88BXR','PBR8Y62ZL']:p===1?['PBRLBAML2',...(keep?['PBRUGM98N']:[])]:['PBRSPMHRZ'])],
  witnesses:[...(p===0?['pair.5 筋与肝']:p===1?['F10.0 宣降分读',...(keep?['F10.1 云与雨']:[])]:
   ['F01.0 疏泄',...(keep?['F01.2 伸展']:[])]),...(j===6&&p!==1?['variants.9 肝的图说']:[])],
  scene:body(sets[t][1]),
  links:[reading('回看这一路的边界',26,{tab:0,clue:j,stage:4}),reading('另核职分和复述',151,{caseNo:Number(t===1),image:1})],
  quiz:['把示意图拉长，能多算一份职分说明吗？',['多算一份','不能','换作人体观察'],1,'变形仅用于检查所借特征。']}
}
export const imagePaths=caseLesson(245,{target:0,packet:0,mask:7,way:0,view:0},problem,
 s=>({target:(s.target+1)%3,way:(s.way+1)%9,mask:s.mask^2}),
 '读图与比较',['传统藏象的观察与解释分别核实。','九类取自已有课堂，示意按本题重绘。','比拟限于所取特征，跨目标须重查。','图形与三维指示都不能替代依据。'])
