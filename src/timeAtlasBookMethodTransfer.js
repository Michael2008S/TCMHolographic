import {directions,fromQuestion} from './timeAtlasTransferMenu.js'
import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {reading} from './timeAtlasSeminarKit.js'
import {decide,rails,detail} from './timeAtlasBookSteps.js'
import {on,ledger,sources} from './timeAtlasSeminarInquiry.js'

function boards(c){
 const [a,b,v]=c.waterEdges[5],med=c.sweet[0]
 return [
  [c.network.main[0],'外合',c.shuRows[0].river,'整经的对应','液体的去处','沿箭头寻找去向','经水配合不是输送路线。',
    198,{channel:0,shu:1,topic:0,given:1,atlas:0},['PBR5LP56V','PBRDN85XR'],['LU10.5 本经外合','Q08.0 另看列序']],
  [c.waterNodes[a][0],v,c.waterNodes[b][0],'脾输向肺','脾外合肺','仍按整经配水名','这里问去处，与整经水名分开。',
    233,{branch:0,mask:0,note:1},['PBRL53LV9','PBRRVJMTN'],['R24.1 图与补充']],
  [med[0],'归经一栏',med[1],'表内列肺','肺的职分','直接替肺解释职分','表中列肺，不会增加一条肺的生理功能。',
    247,{target:0,mask:1,field:0},[['PBRJL8A3N','BR6FXVGU']],['R18.1 归经分组']],
  ['肺','在血行上','助心','助心的作用','药物的归类','仍从归经栏找名称','此处独立给出一项传统职分。',
    228,{lane:1,index:5},[['PBRC633AE','BR2NN8BU']],['blood.3 肺助心']],
  ['这一阶段','同时记有','冷感和倦感','这阶段有记录','贯穿全过程','把记录次数当作持续时间','多次记在同一阶段，也没有补到前后阶段。',
    240,{scope:1,a1:0,b1:1},['PARE2LNHD','PBRCXUXAP'],['Q11.5 多路信息','Q11.3 所问范围']],
  ['早场的甲','同一场内','初测和复测','两次测量','两次病程','把测次当病程阶段','单凭这两次登记只能数测次，不能分病程。',
    205,{unit:2,ask:0,sample:0,copy:0},['PARBFZ3KC',['PBRUJLBLY','BRRDCMUX']],['R38.2 次数口径']]
 ]
}
const judgments=[['方法可用','可以沿用逐项核对的方法。两项依据都要在新题上找到。'],['关系得重查','对象或所问变了，原图中的关系不能直接沿用。'],['新据不足','没有给够本图的两项材料，原题不能填空。']]
const supported=[['有此依据','这项陈述没有超过新题的记录范围。'],['超出本图','把一个层次的说明借给另一层，或换了关系。'],['本图缺项','在本图补条件之前，两种陈述都先留疑。']]
function problem(s,c){
 const {way:i,via:k,place:p,rule:r,mask:m,claim:n}=s
 const [subject,link,object,yes,no,proposal,boundary,version,selection,refs,witnesses]=boards(c)[i]
 const aim=r?proposal:'先对齐所问对象，再核本图记录'
 const speaker=k?fromQuestion(k)+' · 上题选了第'+p+'项':'从一则课堂设例起步'
 const target=directions[i].split('到')[1],ok=m===3
 return {focus:directions[i],subject:'前图仅留问题和选择位置',
  controls:options(s,['way','从哪一侧开始',directions,2],['rule','想沿用的办法',['再核对象','沿用旧关系']],
   ['claim','新图待审的说法',[yes,no]]),
  diagram:done=>ledger([['来时',speaker,'上题的对错和依据均不带入。'],['试用',aim]])+
   sources('只撤新图材料',m,['对象签','关系签'])+
   rails('新图 · '+target,[[on(m,0)?subject:'对象缺席',on(m,1)?link:'待核',on(m,1)?object:'未给',ok]])+
   detail('要核对的说法 · '+(n?no:yes)+(done&&ok?'。'+boundary:'')),
  questions:[decide('method'+i+m+r,'先核新图材料，再判这一做法能否用。',ok?r:2,judgments,i),
    decide('support'+i+m+n,'仅凭这张图，待审的说法如何？',ok?n:2,supported,i+1)],
  before:'两个问题都留空。上题选在第几格与本题的答案无关。',
  instruction:'先看想沿用的是方法还是关系。再从新图收起一项，看看还能判断多少。',
  after:ok?boundary:'请先在新图补回所缺材料。前题即便答对，也不产生本题的新依据。',
  witnesses,sources:refs,
  links:[reading('单看新题 · '+target,version,selection),reading('换一则旧课设例',221,{topic:0})],
  quiz:['换图后，前题的正确选项还能算一条支持吗？',['不能','同名就算','在同一格就算'],0,'可再用的是核对方法，材料要另找。']}
}
export const methodTransfer=caseLesson(256,{way:0,via:0,place:0,rule:0,mask:3,claim:0},problem,
 s=>({rule:1-s.rule,claim:1-s.claim,mask:s.mask===3?1:3}),'重讲与迁移',
 ['六个方向各用新图自己的记录。','只从合适的已核题目带一个选择位置和问题类别。','保留的是方法，关系要逐图核对。','任一必要项缺少时，不从原题补入。'],
 (s,k,n)=>k==='way'?{way:n,place:0,via:0,rule:0,mask:3,claim:0}:undefined)
