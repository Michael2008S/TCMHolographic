import {row,pick,group,figure,text,line,path,circle,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,mint,blue,ink,rose} from './timeAtlasSeminarKit.js'
import {contrastWater} from './timeAtlasBookHistories.js'

// 两支的条件均为书中设例。按钮只管支持一条说法所需的材料。
const paths=[
 ['寒凝','兼局部冷感','BRKVPW8S'],
 ['外伤','另有外伤史','BRT53VTE']
]
function fromResult({clue:mask,reason:i}){
 const [name,note,bid]=paths[i],ok=!!(mask&(1<<i))
 const arms=paths.map(([,item],j)=>{
   const x=78+j*164,on=mask&(1<<j)
   return text(x,98,on?item:'条件未给',on?gold:ink)+
    (on?path('M'+x+' 121 V149 H160 V171',j===i?gold:mint,2):'')+
    text(x,68,on?'有材料可读':'待查',on?mint:blue)
 }).join('')
 return {title:'保留瘀血 · '+(ok?name+'可对读':'这支待查'),
  controls:group('同一个果 · 分别加入条件',paths.map(([,label],j)=>pick('clue',mask^(1<<j),label,!!(mask&(1<<j)))).join('')),
  plot:figure('上方点选候选，只有给出对应条件才连向下方共同结果',229,
   arms+text(160,194,'果 · 瘀血',gold,17),paths.map(([title],j)=>[78+j*164,30,'reason',j,title,i===j,120]))+
   compare('因与缘','书中以种子与条件比喻。','反过来查',ok?'原段可供对读，未排除其他条件。':'所选一支还缺材料。'),
  caption:'上排为两个书中候选，点选只聚焦。亮线只表示补入一条相符的原段材料。',
  bodyText:(ok?bid+' 以“'+note+'”对读'+name+'。':'当前分支只有结果，没有相应条件。')+
    (mask===3?'两支同时可读，作者还保留兼夹的可能。':'两组例子并未列尽所有条件。'),
  contrast:'“以象推因”是书中的解释方法。果不能锁定唯一因缘。这里没有诊断按钮，也不把六淫逐一配给现代病原。',
  bids:['BRX8BZ9F','BRAQ5L6K','BRETFJHU','BRS88BME','BR49T5MY','BRPBLSTX','BRJC6AQX','BRE2GLBG','BRT52ZUA',
    ...paths.filter((_,k)=>mask&(1<<k)).map(t=>t[2])].join(' '),
  teachers:[original('Q09',0),original('R16',3,'另问是否相兼')],links:[
    reading('瘀血 · 回旧课读前后',39,{tab:3,causeMode:2,product:0,causeStep:1}),
    reading('另查病势与质势',56,{tab:2,tendency:3})],
  quiz:['撤掉两种条件，哪一组可以独定？',['寒凝','外伤','都待查'],2,'同一个果可以面对不同的因与缘。']}
}
const tokens=['未给','外观可见','可听到声音','触摸可辨形状']
function naming({sense:i,effect:e,category:m},c){
 const seen=!!i,art=text(160,24,'痰 · 三问',gold,16)+
  [tokens[i],m?'分有形无形':'收起分类',e?'据效命名':'未给效应'].map((t,j)=>{
   const y=64+55*j,on=[seen,m,e][j]
   return text(53,y,['所见所感','书中分类','解释凭据'][j],on?gold:blue)+
     (on?line(106,y,150,y,mint,2):'')+text(226,y,t,on?mint:ink)
  }).join('')
 return {title:'保留痰字 · '+(seen?tokens[i]:e?'仅有效应说':'形态待查'),
  controls:row('材料是书中类型，不是个人记录','sense',tokens,i,2)+
   group('独立材料',pick('category',1-m,m?'撤分类':'加分类',!!m)+pick('effect',1-e,e?'撤效应':'加效应',!!e)),
  plot:figure('单独撤掉分类或效应时，见闻触资料不变',210,art)+
    compare('可查形态或感受',seen?tokens[i]+'这一种描述。':'目前没有。','效应与说法',e?'作者还用一个符号概括多种关系。':'效应材料未给。'),
  caption:'“形态待查”表示暂缺这类资料，不能自动改成“无形痰”。',
  bodyText:(m?'狭义常指日常所说的痰，广义再分有形、无形。':'分类暂收起。')+
   (e?'作者另从效象讲符号式命名。'+(i===3?'这段讨论也把能触知形状的情形归到按效命名一栏。两层意思可以并存。':'名称不能替代观察。'):'撤掉效应，原有观察栏保持。')+
   (seen?' 本次所取为'+tokens[i]+'。':' 尚无见、闻、触记录。'),
  contrast:'效应命名只说明一种叙述方式，不证明疗效。若以同一批表现命名再反证自身，还需寻找独立依据。',
  bids:['BRQPAGAN',...(m?['BRGAQ8G3','BRUKN54V','BRV8NBL3','BR34AQJH']:[]),...(i?[['BRW9XTYH','BRN5UUQ3','BRPQNFZQ'][i]]:[]),...(e?['BR7H99F8','BRHS9C5H','BRZ8DPWK']:[])].join(' '),
  teachers:[original('Q09',1)],links:[reading('原课 · '+c.traces[seen?3:e?4:1][0],39,{tab:3,causeMode:2,product:seen?3:e?4:1,causeStep:1})],
  quiz:['撤效应又未给见闻，能说已见有形之物吗？',['不能','能'],0,'类别名称没有补充观察。']}
}
function compareObjects({comparison:i,teapot:j},c){
 const item=c.bookLessons.get('Q09'),cup=i===2
 const v=cup?contrastWater({waterMode:1,criterion:0,teapot:j},c,''):null
 const terms=i?['痰','饮']:['运行不畅','离经后积存']
 return {title:['瘀血 · 两种情形','痰与饮 · 文中分说',v?.title][i],
  controls:row('换材料，分开三种问题','comparison',['瘀血','痰饮','水液类比'],i,3)+
   (cup?row('同一茶壶','teapot',['看器物','比上下','反问'],j,3):''),
  plot:cup?v.plot:figure('两项分别列出，左右没有时间先后',138,terms.map((word,k)=>{
    const x=80+k*160
    return circle(x,68,56,ink)+text(x,55,word,k?blue:gold,15)+text(x,87,(i?['较稠浊','较清稀']:['血运受阻','仍未消散'])[k],mint)
  }).join(''))+(i?compare('原课 · '+c.traces[1][0],c.traces[1][1],'另一题','形质与效象另查。'):evidence(item,0)),
  caption:cup?v.caption:'同一行列出两种说法。两者不排成病程。',
  bodyText:cup?v.bodyText:i?'原段按相对稠稀分说痰与饮。水液图提供功能关系，不能自动加画一个“湿到饮再到痰”的过程。':'先分运行不畅与离经积存。再按作者的讨论，把瘀血这类形质性产物与兼有符号用法的“痰”相比较。',
  contrast:'作者所论研究对象有别。此处的提问、比喻或历史个案不充当疗效证据。',
  bids:cup?c.bookLessons.get('R25').rows[j].bids.join(' '):i?'BRQPAGAN BR5EPFC9 BRUKN54V':'BRZ97TB9 BRJC6AQX BRT52ZUA BRKH9JLR BR3Y443G BR4GFN8N',
  teachers:cup?[original('R25',j)]:[original('Q09',i?1:0)],
  links:[reading('图 338 · 只看原线',29,{route:3,at:5,notes:0}),...(cup?[reading('保留茶壶 · 回原例',39,{tab:4,waterMode:1,teapot:j})]:[])],
  quiz:['两张卡可以自动排成病程吗？',['不能','可以'],0,'同列不指先后，另问发生顺序仍需资料。']}
}
function terms({word:i}){
 return {title:['炎 · 回到原语境','热 · 回到原语境','六淫 · 名词的取法'][i],
  controls:row('只切换语境','word',['炎','热','六淫'],i,3),
  plot:figure('两个词之间没有换算箭头',144,text(70,43,'炎',i===0?gold:blue,23)+text(250,43,'热',i===1?gold:blue,23)+
   text(70,103,'病名用字',mint)+text(250,103,'传统辨读',mint)+line(160,24,160,127,rose,2,'stroke-dasharray="4 5"')),
  caption:'虚线将两套语境隔开。',bodyText:i===2?'作者另问六淫与气象、病原等关系，举同一风字用于不同描述。不能逐一对号。':'材料 BKT6B9RN讨论把病名中的“炎”直接换成中医“热”的问题。只凭字形不能推出另一套体系的判断。',
  contrast:'只核对文字，没有疗法、处方或个人判断。',bids:'BR48S869 BRJDWB9A BRH5PU93 BRPBLSTX',teachers:[original('R16',3,'另读相兼')],
  links:[reading('另看图 423 的用词',39,{tab:3,causeMode:0})],
  quiz:['“炎”字能直接换算为热吗？',['能','不能'],1,'先分清用词语境。']}
}
export const attribution=workshop(57,{clue:0,reason:0,sense:0,effect:0,category:1,comparison:0,teapot:0,word:0},
 'PBRJDWB9A PBRX8BZ9F PBR8Z6RYW PBRKPLH4T PBR7H99F8 PBR3Y443G',[['从果反查',fromResult],['固定痰字',naming],['瘀与水液',compareObjects],['炎与热',terms]])
