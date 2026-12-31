import {figure,line,text,compare,names} from './timeAtlasStudyKit.js'
import {factFor} from './timeAtlasBookConditions.js'
import {tag,arrow} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'

const elements=[...'木火土金水']
const peers=[0,1,2,4]
const tasks=['宣发','宣发','治节','肃降','行水']
const analogies=['向上舒展','向外发散','承接变化','向内收敛','通调水道']
const ways=['没有外证','来向有据','只给合述','缺一端']
const help=['以肝的升与肺的降相配','从心的血脉职分来读充养','从脾的运化来读生养','从金水之间的联系谈相互滋养']
function inside({cell:i,record:n,test:k}){
 const has=n<2,idea=n===0||n===2
 if(k)return question('task'+i+has,tasks[i]+'还有独立的职分说明吗？',i+1,
   [has?'可以查到':'缺职分签',has?'职分签独立存在，撤去比方不影响它。':'单凭特点或名称不能补出职分。'],
   [has?'随比方撤下':'用比方补上','取象与职分分列，各有材料。'],['看外脏决定','本题只问肺的一项职分。'])
 const ok=has&&idea
 return question('cell'+i+n,'只看例子，所选格能核到哪一步？',n+i,
   [ok?(i===3?'本行特点':'可读兼性'):'本例待补',!ok?'要同时拿到职分和这次选取的特点。':
     i===3?'此处重看金本身的收敛特点。':tasks[i]+'取'+analogies[i]+'，在金行里再读'+elements[i]+'。'],
   [ok?'本例待补':i===3?'本行特点':'可读兼性',ok?'上边两张签都在，可以核同一脏内的分法。':'格子是题目指定的位置，不能代替例子。'],
   ['另立一脏','肺仍是这整行的主语。'])
}
function outside({edge:j,peer:l,term,ask}){
 const name=names[peers[l]]
 if(ask===1)return question('date','能据此认定这个说法最早何时出现吗？',2,
   ['另查沿革','需要核对不同阶段的记载及其先后。'],['有词就能','使用一个词没有交代谁先使用。'],['有例就能','例子不会自动给出命名的时间。'])
 if(ask===2)return question('word'+term,'这份材料明写了互藏这个名称吗？',term+1,
   [term?'名称已见':'未给名称',term?'术语签上明写了这个词。':'可读的格例也不能代替明文。'],
   [term?'未给名称':'名称已见',term?'再查术语签。':'不要拿题目里的词作证。'],['知道首创','历史先后还需另外核对。'])
 const answer=['不添外线',name+'至肺','只留合述','暂缺一端'][j]
 return question('edge'+j+l,'只凭外证，能怎样标'+name+'与肺？',j+l+2,
   [answer,['尚无脏间材料，兼性也不能补足施受。',help[l]+'。本题只读指向肺的这一端。','表中把四脏作为一组，没有分别说四条作用。','另一端未明，不能拿当前选中的脏填空。'][j]],
   [j===1?'肺至'+name:name+'至肺',j===1?'回看箭头的起点。':'按钮选谁，只表示想查谁。'],
   [j===2?'拆成四线':'凭同色添线','一条作用需要有明确的两端和关系。'])
}
function chart(s,c){
 const {cell:i,record:n,peer:l,edge:j,term}=s,b=peers[l]
 const range=j===2?'其余四脏':names[b],subject=names[3]
 const inner=i===3?null:factFor(c,3,i,0)
 const incoming=j===1||j===2?factFor(c,3,b,j):null
 const branch=j===1?arrow(106,142,212,142,gold):j===2?arrow(212,142,106,142,gold):text(160,142,j?'缺端':'无外证',blue)
 const head='肺 · 金行，选'+elements[i]+'格。'+ways[j]+'。'+(j===2?'肺与四脏合述':j===1?names[b]+'到肺':j?'未知一端到肺':'不连线')
 const svg='<rect x="3" y="5" width="314" height="90" rx="12" stroke="'+ink+'" fill="none"/>'+
   text(72,25,'肺内 · 金行',mint)+text(235,25,term?'术语 · 互藏':'术语签收起',blue,13)+
   line(15,106,305,106,ink)+tag(55,142,j===3?'？':range,blue,96)+branch+tag(265,142,subject,gold,96)
 const pins=elements.map((v,k)=>[38+k*61,64,'cell',k,v,i===k,53,k===3?gold:mint])
 return {plot:figure(head,170,svg,pins)+
   compare('职分签',n<2?tasks[i]:'收起','比方签',n===0||n===2?analogies[i]:'收起'),
   inner,incoming}
}
function problem(s,c){
 const {cell:i,edge:j,peer:l,term,record:n}=s
 const {plot,inner,incoming}=chart(s,c)
 const outer=j===1?help[l]:j===2?'肺对其余四脏只合起来说':j===3?'有人提到肺得到帮助，没说来自哪一脏。':'没有另给两脏间的说明。'
 const one=i===3?'R19.0 金的主配':'M4.'+inner.index+' 核本格'
 return {focus:'金行 · '+elements[i]+'格',subject:'肺的兼性',
   controls:options(s,['record','两签收放',['职分与比方','仅职分','仅比方','全收起'],2],
     ['test','先查',['例中分类','职分说明']],['term','术语签',['收起','列出']],
     ['peer','另选一脏',peers.map(k=>names[k]),4],['edge','外证',ways,2],['ask','再查',['施受','沿革','命名']]),
   diagram:done=>plot+compare('另给材料',outer,'内框与外线',done?'换内格不替换外脏。':'内框只容一脏。箭头只随外证改变。'),
   questions:[inside(s),outside(s)],before:'点金行中的一个格，再查外证。两问可单独换，框里的颜色不承担方向。',
   instruction:'先分清有职分说明、借了一个特点、写出一个术语这三件事。框外的箭头只表示传统论述的方向。',
   after:'本格属于肺。'+outer+' 另问互藏一词的使用先后，要另外查证。',
   sources:['PARFHMKDF','PARQKTZYE',...(n===3?[]:[i===3?'PARUEWAH2':i<2?'PARJRFM2H':'PARBMETYY',...(n<2?['PBRSXLRKD']:[])]),
     ...(term||s.ask?['PAR3VM4C2','PAR9L7DU9']:[]),...(incoming?['PAREAF4MH']:[])],
   witnesses:['mutual.3 肺行总览',one,...(i<2?['R19.2 宣发的两面']:[]),
     ...(incoming?['M4.'+incoming.index+(j===1?' 从另一脏来看肺':' 只看合述')]:[]),
     ...(s.ask===1?['R40.0 原表范围']:s.ask===2?['R40.1 再分的比方']:j===3?['R40.2 缺项与限定']:[])],
   links:[reading('还原选中的格',176,{mode:0,organ:3,inner:i}),reading('回看整行',20,{tab:0,organ:3,inner:i}),
     reading('辨兼性与方向',134,{organ:3,clue:j===2?9:j===1?5+l:i}),
     reading('矩阵里的两脏',33,{tab:1,organ:3,inner:peers[l],lens:j===2?2:j===1?1:0})],
   quiz:['内框选到火，能说明心在影响肺吗？',['都能','需另查关系','看颜色'],1,'一脏之内的兼性与两脏关系分开核。']
 }
}
export const lungMatrix=caseLesson(190,{cell:1,record:0,test:0,term:1,peer:1,edge:0,ask:0},problem,
 s=>({cell:(s.cell+1)%5,edge:(s.edge+1)%4,peer:(s.peer+1)%4,ask:0}),'脏腑辨线',s=>[
 '按金行看肺，兼性指在原行另取的一面。此处不更换配属体系。',
 '问所选格要核职分和比方。问方向只看框外的另一组说明。',
 s.term?'术语签能说明本例有明称。':'没有明称仍可单查例子。',
 s.edge===2?'一条合述保留整组，逐脏细节待查。':'方向缺一端先留空，命名的先后另外考证。'
])
