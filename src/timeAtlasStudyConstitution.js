import {qi,qBase} from './timeAtlasCycles.js'
import {row,group,linked,figure,line,path,text,circle,compare} from './timeAtlasStudyKit.js'

const tabs=['体质与证','同邪异应','六气六淫','痰与瘀血']
const periods=[
 ['平素','体质象','从形与神看平日倾向','作者从先天与后天共同形成的倾向谈体质。倾向有个体差异，能相兼，随时间变化，又有相对稳定的一面。','平时不显也可能在某些条件下显现。“易有”不代表“正在发生”。'],
 ['一次','诱因与表现','换季那一天','故事里只知道换季后某天怕冷。“换季”给出背景与时间，“怕冷”是一条描述。前后相接，仍不能断定因果。','缺了平素情况、当时其他表现和后续变化。不能从一条描述反推体质。'],
 ['阶段','证候','合看一段材料','证候概括疾病特定阶段的表现及其联系。图 339 把证与偏向放在一起，提醒留意程度和显隐，但没有给出个人分界值。','证质相参，要分别查当下与平素的材料。书中由此引出的治未病是传统思想史话题。']
]
export const stories=[
 ['同一场降温','甲乙都在户外遇上降温。','甲说当晚怕冷。','乙说当晚如常。','同一背景，反应可以有别。作者用病势和质势说明条件可能相合或相逆。','还不知道两人的平素差异、停留时长和后续变化。'],
 ['同一句怕冷','两人都说“昨晚怕冷”。','甲说仅昨晚如此。','乙说几年来冬日常有。','相同描述可以有不同的时间线。单凭这一句不知道是长期倾向，还是某一时点的感受。','还缺其他同时表现，不能凭重复次数作出体质或证候判断。']
]
export const evils=[
 ['风','轻扬多变','借气流易动、方向多变，理解开泄、善行数变和主动。书中还提到风可与其他邪合说。'],
 ['寒','收引凝滞','借遇冷收缩、凝结的意象，书中还用伤阳来描述。'],
 ['暑','炎热升散','从夏日炎热与升散来读，书中兼提耗气伤津、多夹湿。'],
 ['湿','重浊黏滞','从沉重、黏着、趋下读，书中又讲阻碍气机、损伤阳气。'],
 ['燥','干涩伤津','以干燥少润作比，书中着眼于伤津和易伤肺。'],
 ['火','炎上扰动','这里用热与向上的趋势解释火。谈到影响时，可分开读气的耗损、津液的减少，再看动血、生风、扰神和疮疡这些传统说法。']
]
export const traces=[
 ['瘀血','形态线索','书中按痛的性质与位置、肿块、出血、望诊和脉象分别列举，借这些描述说明“瘀”的取象。','把“固定”或“色暗”单独抽出来，都不能判定瘀血。书中术语不能直接换成现代血栓或影像结论。','BKX3A99K、BKNTTRNT、BKKUZGM2'],
 ['痰饮','水液成象','作者从水液输布失常讲痰饮的由来，取较稠浊者为痰、较清稀者为饮。这里先分术语的宽窄。','水液运行课讲传统功能关系。不能从模型中某一处发亮推断痰或饮。','BKKUZGM2、BKAJ5Q7M、BK538EQZ、BKGEZPBR'],
 ['狭义痰','日常语义','可见咳吐之物或可闻喉间痰声，是作者列举的狭义用法。','广义痰包括有形与无形，范围比日常所说的痰宽。','BKNMCSRW'],
 ['有形痰','广义的一支','作者把所见、所闻和触之有形并列。广义的有形痰与日常说法有交集，书中还收入某些触按所见。','这里讲命名沿革，不能从可触的包块反推其性质或病因。','BKNMCSRW、BKVSEBWA、BKZWLYZR'],
 ['无形痰','效应命名','作者介绍古人怎样把某些表现与所观察的应答联系起来，借“痰”作概括性符号。','从解释回推名称有循环论证的风险。传统命名不能证明病因、实体存在或疗效。','BKNMCSRW、BKVSEBWA、BKZWLYZR、BKDENMYP、BKAJ5Q7M、BK538EQZ']
]
const tests=[
 ['“每到换季容易如此”说的是哪一层？',['长期倾向','已定证候'],0,'“容易”讲倾向。还要区分这一次究竟发生了什么。'],
 ['同一次天气变化能确定同一个证吗？',['能','不能'],1,'共同的背景不能代替两份各自的观察。'],
 ['能否把暑直接放到运气的相火一格？',['能','不能'],1,'一边按病邪特性分类，另一边是主气次序。'],
 ['广义的痰是否只指咳出的东西？',['是','否'],1,'书中还列出无形痰，讲到效应命名的由来。']
]
const gold='#f5cf86',mint='#97e3ce'
function storyGraphic(sample,phase){
 const x=sample?['怕冷','怕冷']:['怕冷','如常']
 const svg=path('M160 43V86M75 118V86H245V118M75 179V211H245V179M160 211V254')+
  [0,1].map(n=>circle(75+170*n,145,46,mint)+text(75+170*n,129,'甲乙'[n],mint,17)+
   text(75+170*n,160,phase===0?'待揭示':x[n],gold,18)).join('')
 return figure('分步展开两份课堂记录',280,svg,
  [[160,30,'phase',0,stories[sample][0],phase===0,182],[160,86,'phase',1,'两份叙述',phase===1,108],
   [160,246,'phase',2,phase===2?'还差哪些材料？':'追问',phase===2,170]])
}
function render({tab,period,sample,phase,evil,trace}){
 const controls=row('辨清词义','tab',tabs,tab,2)
 const base={controls,quiz:tests[tab],subject:tabs[tab]}
 if(tab===0){
  const [,label,what,bodyText,contrast]=periods[period]
  const marks=periods.map(([k,v],i)=>[55+105*i,134,'period',i,k+'<strong>'+v+'</strong>',i===period,96,gold])
  return {...base,title:label+' · '+what,bodyText,contrast,
   plot:figure('三个观察尺度，彼此不能替代',188,
    text(160,18,'平素倾向　／　相对稳定',mint,16)+line(22,52,298,52)+
    Array.from({length:9},(_,i)=>circle(24+i*34,52,5,mint,i===4?gold:'#123334')).join('')+
    text(160,83,'某一次',gold)+line(185,83,251,83,gold,2)+text(271,83,'阶段',gold),marks)+
    compare('长期看','渐成、可能隐而未显','阶段看','收集当前多项表现'),
   caption:'点三个尺度换读法。图上没有诊断阈值，也不表示必经阶段。',refs:'BK7US3YA、BK93TBF6、BKL6NJJX、BK97GREM、BK87Z6TK、BKYSDBK5、BK3YW5Z3、BKBD47MP · 图 339，换季为课程示例'}
 }
 if(tab===1){
  const [name,background,a,b,summary,gaps]=stories[sample]
  return {...base,controls:controls+row('虚构课堂故事','sample',['同景异应','同感异时'],sample,2),
   plot:storyGraphic(sample,phase)+(phase?compare('甲的叙述',a,'乙的叙述',b):''),
   caption:'先看共同信息，再读两人各自的叙述，最后点追问。',title:name+' · '+['背景','展开','还缺什么'][phase],
   bodyText:background+(phase?' '+a+b:' 只有这句话，两人的情形一定相同吗？'),
   contrast:[ '点“两份叙述”揭开各自的材料。',summary,summary+gaps][phase],
   refs:'BKL6NJJX、BK97GREM、BK87Z6TK、BKYSDBK5、BK3YW5Z3、BK3PLXH3、BKYUEB4K、BKTFF3JH · 两则叙述为课程编写'}
 }
 if(tab===2){
  const [name,image,bodyText]=evils[evil]
  const spots=[[61,31],[259,31],[61,106],[259,106],[61,181],[259,181]]
  const pins=spots.map(([x,y],i)=>[x,y,'evil',i,evils[i][0]+'邪<strong>'+evils[i][1]+'</strong>',evil===i,112])
  return {...base,title:name+'邪 · '+image,bodyText:'气候里的风寒暑湿燥火，在这里被借来形容病邪的特性。'+bodyText,
   plot:figure('六淫取象',211,spots.map(([x,y],i)=>line(x,y,160,106,i===evil?gold:'#456b69',i===evil?3:1)).join('')+
    circle(160,106,32,mint)+text(160,106,'六淫',gold,17),pins)+compare('时序 · 主气六步',qBase.map(i=>qi[i]).join('、'),'取象 · 六淫',evils.map(([k])=>k).join('、')),
   caption:'两组各有六项，用途不同。时序中的君火、相火分列。',
   contrast:'传统解释会问是否失时、太过、不及或骤变，也会从表现反推病因。不能凭天气判病，六淫的暑也不能直接替换运气的相火。',
   links:[{version:20,selection:{tab:2,axis:5}}],related:group('另一种归类',linked(0,'看五气中的暑')),refs:'BKBD47MP、BK8P4Z9D、BKPRW8J6、BKRQKD9N、BKDJJ2F2、BKUULJYB、BK3PLXH3 · 图 423。主气次序参观络时序藏象'}
 }
 const [name,category,bodyText,contrast,pages]=traces[trace]
 const spots=[[64,30],[222,30],[106,129],[86,230],[234,230]]
 const pins=spots.map(([x,y],i)=>[x,y,'trace',i,traces[i][0]+'<strong>'+traces[i][1]+'</strong>',i===trace,122])
 return {...base,title:name+' · '+category,bodyText,contrast,
  plot:figure('两组病因词，痰再分狭义和广义',268,
   path('M222 52V74H106V106M222 74V105M222 146V178H86V205M222 178H234V205')+text(222,126,'广义痰',mint,16),pins),
  caption:'瘀血单列。痰饮中取痰再分，狭义与广义的内容有重合。',
  refs:'Ⅱ '+pages,links:[{version:trace?15:14,selection:trace?{}:{tab:2}}],
  related:group('回看传统功能',linked(0,trace?'水液运行':'气血协作'))}
}
const words={'体质':{},'体质象':{},'体质与证候':{period:2},'体质与证':{period:2},'同邪异应':{tab:1},'证质相参':{period:2},'六淫':{tab:2},'六气与六淫':{tab:2},'痰瘀':{tab:3},'痰':{tab:3,trace:2},'广义痰':{tab:3,trace:3}}
traces.forEach(([k],trace)=>words[k]={tab:3,trace})
evils.forEach(([k],evil)=>words[k+'邪']={tab:2,evil})
export const constitution={name:'体质与病邪',version:22,initial:{tab:0,period:0,sample:0,phase:0,evil:0,trace:0},words,render,
 change(s,key,n){if(key==='sample')s.phase=0;s[key]=n}}
