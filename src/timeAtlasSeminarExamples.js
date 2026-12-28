import {row,compare} from './timeAtlasStudyKit.js'
import {reading} from './timeAtlasSeminarKit.js'

// Each exercise is an editorial example. Its anticipated conclusions are
// written separately from the lesson renderer. Repetition adds no source.
const cases={
 67:['两张索引都写“主液”','小肠专段单独说主液。','并称一段把大肠与津也放进来。','BR4PGSR7','BRZ8XZ6P',
     ['只见小肠主液','并见大肠主津','大肠专司津液'],
     '两张相同的卡仍然只来自小肠专段。','并称段加了一层关系，未取消小肠专段。','把并称改成专属，多加了限定。',0,{claim:1}],
 68:['把布散画成两个站点','一张水液图说上归于肺。','另段对精微列出中央布散与上输心肺。','BRZ8XZ6P','BRZKGJUG',
     ['仅见这条水路','另有两种说明','两站必定依次经过'],
     '水液段不能独证水谷精微的两种讲法。','补入后两种说明可以并读。','并列解释之间没有先后箭头。',2,{mask:3}],
 69:['把孔名当成分工','只给了汗孔的别称。','再给一条有关卫气开合的解释。','BR2KM4CE','BR98JMUM',
     ['可认别名','可再读开合','孔名已能说明元卫分工'],
     '增加同一别名的抄件，仍只到名词。','新段允许另问开合。','名词没有指明作用，不能替代分工段。',0,{tab:1,job:1}],
 70:['同一个口字写了两次','一段把涎称为口津。','另一段也称口津，并说较稠厚。','BREEHMX7','BR5GVLML',
     ['只见涎段','两段共有口津','凡口津都只指涎'],
     '当前材料只有一个例子，不能据此排他。','要区分两段须再看润食或稠厚。','未列另一项和排除另一项不同。',3,{tab:1}],
 71:['词典和观察清单','先记下脉词所说的和缓。','补入另一段列举的四项表现。','BRV3HWXD','BRCS7LLL',
     ['可解释脉词','可列四项示例','已记录某人四项'],
     '脉词的释义不涵盖全部观察项目。','脉象之外，还可分别查胃口、舌苔与神色。','这份清单没有记录任何人的实际情况。',2,{tab:1}],
 72:['同有呼吸的两段','材料按呼吸举了一组例子。','讨论治节的一组解释，先从呼吸谈起。','BR2LJZRX','BR3JTEF7',
     ['只见分组举例','两段同词异问','两份清单逐项相等'],
     '只见前段，不能替后段编号。','一个解释纸条分组，另一个说治节常解。','共用一个词不能保证整份清单相等。',2,{tab:2,align:1}],
 73:["用一条骨齿关系改表","原段讲肾的外候，提及发。","齿段另作骨齿质近之比。","BR5SNRME","BRGTK4C9",
     ["只见原分类","另有形质比较","齿可以替换发"],
     "当前可分所充与所华，补不出骨齿比较。","两问可以并存。","“余”不提供替换所华的理由。",4,{"tab":1,"site":3}],
 74:["两个面部线索","已经看到整面与分区是两个问题。","又给出一条关于光泽的阅读提示。","BRPLDZAK","BR8N4JT2",
     ["只可分清范围","还可追问光泽","已知鼻部是什么颜色"],
     "讨论区域并没有提供观察。","这次增加的是观察角度。","没有出现任何人的观察记录。",2,{"tab":0,"sector":2}],
 75:["只给方向，能定曲直吗","材料提到肝的生机与升势。","再给出作者用弧线作比较的说明。","BRMTZ69S","BRDWGK9J",
     ["只知向上","可讨论两种走法","能判某人有病"],
     "方向不能规定路径。","这次可以讨论比拟中强调的差别。","没有个人观察资料，不能作个体判断。",4,{"tab":1,"curve":0}],
 76:["听到一句牢骚","课堂只记下说话人用了“发脾气”这个表达。","另给五志的分类，说明怒在表中的位置。","BR2MQG7Z","BR2P3X6W",
     ["先认日常表达","另能说明怒的配属","可以判断说话人的脏腑状况"],
     "词语的用法不能代替分类材料。","补上分类才能查所应。","这两份材料都没有对说话人作观察或评估。",2,{"tab":0,"emotion":0,"mask":2}],
 77:["同一梦境有两个问题","一条材料从魂的侧重解释梦中场景的变化。","另一条从睡时的活动讨论识神。","BRFKPHEL","BRFNU67T",
     ["可以问情景如何变化","两种提问可以并列","可排出魂与识神的先后"],
     "只对上了第一问。","两条都能读，各自说明一个问题。","两条都没有提供精确时序。",1,{"tab":0,"where":2,"ways":3}]
}
export function transfer(version){
 const [name,a,b,source,extra,options,one,two,over,index,selection]=cases[version]
 return ['换例辨据',({proofStep:i})=>{
   const added=i===1,correct=Number(added)
   const order=[0,1,2].map(k=>(k+version)%3)
   const why=added?two:one
   const detail=i===2?'重复的摘记没有新增出处。'+why:why
   const wrong=Object.fromEntries(order.map((k,j)=>[j,k===2?over:detail]))
   return {title:'换例 · '+name,controls:row('同一则札记 · 只改第二张','proofStep',['先不放','另加一段','再抄第一张'],i,3),
    plot:compare('第一张 · '+source,a,added?'另段 · '+extra:i?'同段 · '+source:'第二张',added?b:i?a:'未提供'),
    caption:'两张是编者按段改写的课堂材料。可用研读编号回查。',
    bodyText:'只凭眼前的卡片，选一句范围合适的说明。试着收起第二张，再把第一张抄一遍。',
    contrast:'暂时不能确定的部分留待核查。',rows:[index],bids:source+(added?' '+extra:''),
    links:[reading('带问题回课堂图',version,selection)],wrong,
    quiz:[name+'，现在能说到哪一步？',order.map(k=>options[k]),order.indexOf(correct),detail]}
 }]
}
