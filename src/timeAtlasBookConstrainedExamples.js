import {row,figure,text,line,group,pick,compare} from './timeAtlasStudyKit.js'
import {inquiry,arrow,tag,ledger} from './timeAtlasSeminarInquiry.js'
import {gold,mint,ink,rose,blue,reading} from './timeAtlasSeminarKit.js'

function meeting(a,b,condition,result,allow=true){
 return figure(a+'和'+b+'之间隔着一项条件',164,
  tag(45,51,a,gold,72)+tag(275,51,b,mint,72)+tag(160,51,condition,allow?mint:rose,113)+
  line(82,51,103,51,ink)+(allow?arrow(216,51,236,51):line(228,32,228,70,rose,3))+
  line(160,74,160,91,ink)+tag(160,117,result,allow?gold:blue,251))
}
function fire({metal:i}){
 const [state,verdict,note,id,extension]=[
  ['尚未成器','可借锻炼成器','从顽金读起，问题是能否炼成有用之器。克可以起到成全作用，作者称为喜克。','ARM4CA8R AR3EZRQD','作者随后借暖与寒另作比拟。物象不能直接移给人体。'],
  ['器已制成','再遇火可能反坏','现在要保住器物已有的形状，原来的成器理由失效。作者还提醒，器物的名字和这里泛说的金要分开。','ARSE9RSX','接到法时时，作者另提时令和所据的证，需回到三例逐一核对。'],
  ['隔水','先问火还能否起作用','这次换的是中间条件。水使火势受制，不能再沿锻炼这一条线推下去。','ARZY2Y54 ARY8S7HD ARKNQKS3','后文另以一方受制影响下一方来说明连环关系。']
 ][i]
 return {title:'火与金 · '+state,controls:row('前两项只换阶段，末项另问介质','metal',['顽金','已成器','另例 · 隔水'],i),
  plot:meeting('火','金',state,verdict,i!==2)+ledger([['赋意转述',verdict],['作者解说',note],['跨层旁读',extension]]),
  caption:'火和金不换。先辨目标，再找改变关系的条件。三项为不同设例，不是一件器物的加工过程。',
  bodyText:note,contrast:'这组取象是作者提出的读法，不能据比喻、季节或干支预测疾病。',bids:id+' ARZ352NX ARFYFGLR AR734T5T',rows:[],more:'mutual R12',
  links:[reading('火金原课 · 再换材料',33,{tab:2,trial:2,sample:0}),reading('同季节换肝例',27,{tab:1,season:1}),reading('另问春与肝',55,{tab:1})],
  quiz:['当前换了什么条件？',['需要成器','已经成器','火受阻隔'],i,note]}
}
function wood({wood:i,water}){
 const verdict=i?'本组未说':water?'金与木不在一处':'可借修削求成材'
 const detail=i?'养护活树是编者新设的目标。现有两例没有给这组条件下的结果。':water?
  '这一步是把两个场景并排设问。金已沉在水里，不能接触地上的木。只读位置这一重阻隔。':
  '原例取修削枝条有助于成材这一点。不要用刚才的阻隔理由。'
 return {title:'金与木 · '+verdict,controls:row('选定目的','wood',['制成梁材','试换 · 护活树'],i,2)+
    row('只换金的位置','water',['可接触木','沉在水中'],water,2),
  plot:meeting('金','木',water?'水中与地上':'可相接',verdict,!i&&!water)+
    compare('赋意转述','制作梁材，以修削为例。','编者试换',detail),
  caption:'沉水另有例子，改成养护活树后，不凭克字作肯定或否定结论。',
  bodyText:detail,contrast:'作者还把金与木的配合作人体类比。这里既不模拟伤害，也不从位置推导个人病机。',
  bids:'ARJ3M9KR ARQFLBFZ'+(water?' AR9HASA3':''),rows:[],more:'R33',
  links:[reading('原课 · 再看金木',33,{tab:2,trial:3}),reading('分辨克与制',20,{tab:1})],
  quiz:['当前材料允许哪句话？',['修削有目标','此例先遇阻隔','换了目的，暂不能说'],i?2:water?1:0,detail]}
}
const examples=[
 [['水','木','火'],['常例','水势过大','受者已朽'],[
  ['先看水如何滋养草木。','还没有木的下一步条件。','AR88AZV3'],
  ['水势太大，木被冲浮。','木已湿，作者再问它还能否供火。','ARTNMUNQ ARTUDTXU AR88AZV3'],
  ['水仍如常，接受的一方已朽。','教师另例到此为止，不续写火的结果。','ARTNMUNQ']]],
 [['火','土','金'],['只给前两项','火势过盛','另换土薄'],[
  ['先立火与土的通常联系。','先不引出金的结论。','ARZ352NX'],
  ['火势太过，土的湿润条件被破坏。','土失去原来的条件，作者才谈金失所依。','ARTNMUNQ ARTUDTXU'],
  ['另例从土薄谈木难生、难疏土。','这组没有续接金的条件。','ARZ4EWWT ARUXMYCZ']]],
 [['木','火','土'],['木势太强','火未起','遇寒'],[
  ['另有木太强反使金受损的例子。','更换了双方，不能拿它来续写木、火、土。','AR2JGYKY'],
  ['烟先显，是作者谈先兆的比方。','见到先兆不能把后续当成既成事实。','ARBKPU73'],
  ['作者用寒下的不同物象说明条件的重要。','未给连续三步的结论。','ARWTYG69']]]
]
function join({chain:i,extra:j},c){
 const [units,names,items]=examples[i],[cause,result,ref]=items[j],ok=i<2&&j===1
 const t=c.bookLessons.get('R14'),prior=i===0?t.rows[j]:null
 const art=units.map((p,k)=>tag(42+118*k,77,p,k===2&&!ok?blue:mint,68)).join('')+
  (i===2||i===1&&j===2?text(101,77,'待核',blue):arrow(79,77,121,77))+
  (ok?arrow(197,77,239,77):text(219,77,'暂止',blue,13))+text(160,22,names[j],gold)
 return {title:units.join('、')+' · '+(ok?'可续问':'条件有限'),controls:row('编者排出三项，逐线求证','chain',examples.map(([a])=>a.join('')),i)+row('换一项前提','extra',names,j),
  plot:figure('实箭头表示此例能接到下一项，暂止表示缺依据',125,art)+ledger([['当前例子',cause],['第三项',result,'',ok],prior&&['教师旁读',prior.from+' · '+prior.to]]),
  caption:'只能选列出的材料。停止连线表示论证到此为止，不能把它当成相反结论。',
  bodyText:result,contrast:'不把物象转成生理仿真或个人推算。作者也把这项工作看成尝试。',bids:ref+' ARQFLBFZ AR734T5T'+(prior?' '+prior.bids.join(' '):''),
  rows:i?[]:j===1?[1,3]:[j],more:i===1?'Q22':'R14',
  links:[reading('回到原课 · 水与木',33,{tab:2,trial:0,sample:j}),reading('另辨失运与湿困',46,{tab:2}),reading('关系逐项读',20,{tab:1})],
  quiz:['当前条件能把第二项接到第三项吗？',['现有材料不够','可接作者引申'],Number(ok),result]}
}
export const constrainedExamples=inquiry(83,{metal:0,wood:0,water:0,chain:0,extra:0},'PARZ352NX PAR78UA5E PARKNQKS3 PARUXMYCZ PARRY4E8B PAR734T5T',
 'R14.0 R14.1 R14.2 R14.3',
 [['火金换阶段',fire],['金木换位置',wood],['多方联动',join]],(s,k,n)=>{
  if(k==='chain')s.extra=0
  s[k]=n
 })
