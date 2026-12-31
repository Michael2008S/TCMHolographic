import {names,figure,text,compare} from './timeAtlasStudyKit.js'
import {tag,arrow} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const layers=['思考先后','五神所藏','五志所应','并列解释','辨用词','怒的用法','只看记录']
const pens=['甲手记','乙访谈','丙抄件','无署名']
const records=['甲记本人所闻','乙问甲，再记下回答','丙照乙的访谈抄写','只留字迹，来源不明']
const fragments=['听见场边一声锣响','脑中浮现一面小锣','记起上次听到的节奏','比较两次间隔','猜想下一个节目也许会变','查过节目单后再换座']
const relations=['魂与魄','两种记忆说','一字存疑']
const language=['学问根基','不待思虑','经验辨别','心的所指']
const anger=['高声','见字','情志表','借以说理']
function story(i){
 const line=['甲','乙','丙']
 const count=i===3?0:i+1
 const drawing=count?line.slice(0,count).map((name,j)=>tag(45+j*115,33,name+(j?'记':'闻'),j===i?gold:mint,75)+
   (j?arrow(115*j-29,33,115*j+4,33):'')).join(''):text(160,33,'？　经过未记',blue,14)
 return figure('记录经过 · '+records[i],59,drawing)+compare('虚构片段','听到锣声，记起旧节奏','这份记录',records[i])
}
function first(i){
 return question('pen'+i,'这一份材料来自哪里？',i+1,
   [['本人自记','询问所得','转抄访谈','来源待查'][i],records[i]+'。记录份数不等于体验人数。'],
   [i?'也是亲历':'代人回答',i?'执笔不能证明他也听见。':'这次写的是本人的事。'],
   ['三人都听到','这段话只记录一次听闻。'])
}

function byTable(c,j,i){
 const order=j===0,spirit=j===1
 const clues=order?fragments:spirit?c.spirits:c.bookLessons.get('mind').rows.slice(5,10).map(r=>r.to)
 const terms=order?c.thinking.map(r=>r[0]):names
 const hint=order?c.thinking[i][1]:spirit?'所藏':'所应'
 const rows=order?['R29.0 意念留存']:spirit?['mind.'+i+' 五神所藏',
   ...[['F03.0 魂的侧重'],['F05.0 心神统摄'],['mind.10 意的两问'],['F14.1 魄与感应'],['R29.2 立志']][i]]:
   ['mind.'+(i+5)+' 五志配属','mind.13 总说五志']
 const given=order?'另将活动拆开，点数字换片段':spirit?'五神表 · 点词查归属':'五志表 · 点词查所应'
 const d=order?51:61
 return {clue:clues[i],extra:figure(given,96,text(160,17,given,blue,13),
     clues.map((v,k)=>[160+d*(k-(clues.length-1)/2),58,'index',k,order?String(k+1):v,i===k,d-4,gold])),
   ask:question('table'+j+i,order?'这一片段相当于六步中的哪一步？':'按本表，'+clues[i]+(spirit?'藏于哪一脏？':'与哪一脏相应？'),i+j+1,
     [terms[i],order?'这次取“'+hint+'”这一层。':terms[i]+'的这一格标的是'+hint+'。只有表内对应，不推及亲历者。'],
     [terms[(i+1)%terms.length],'换了相邻格，须同时核对它对应的材料。'],
     [terms[(i+3)%terms.length],'先分清当下是在问思考顺序、所藏还是所应。']),
   sources:order?['PARKVUZUD']:spirit?[['PBRQLDNAB','PBRXHMRN6','PARKVUZUD','PBRYJMR36','PBRLDXUY9'][i]]:['PBRXHMRN6'],
   witnesses:rows,links:[reading('对照旧课同一格',16,order?{tab:3,stepIndex:i}:{tab:2,cell:i+(spirit?0:5)}),
     reading('带到三栏换问',147,{card:[0,6,11][j]+i,target:(j+1)%3})]}
}
function note(key,clue,answer,why,wrong,sources,witnesses,link){
 return {clue,extra:'',ask:question(key,'下面这条附注可以怎样读？',key,
   [answer,why],[wrong,'条件换了，原先那一栏的结论要重新核对。'],['定位脑区','图里没有空间定位的证据。']),
   sources,witnesses,links:[link]}
}
function compareTerms(i){
 if(i===0)return note(30,'听声有反应，又能联想过去。','可合看异义','传统解释可分别谈形体感应和精神活动，两者能一同出现。','两词同义',
   ['PBRVMLLNU','PBRQLDNAB','PBRYJMR36'],['mind.12 两种侧重','F03.3 魂魄异解','F14.0 医理语境','F14.3 形与神'],reading('两条线分别查',113,{tab:1}))
 if(i===1)return note(31,'一处谈保留意念，一处从魄谈记忆。','各有侧重','两种解释有所交叠，不能据此划死界线。','记忆只属魄',
   ['PBRLDXUY9','PBRYJMR36'],['mind.11 记忆的解释','R29.1 推测层次'],reading('与记忆旁注对读',77,{tab:1,kind:0}))
 return note(32,'一处用魂，另一处提出改读魄。','保留两读','拟读是疑问，仍待查证。','拟读已定',
   ['PBRVMLLNU'],['R37.0 原有读法','R37.1 拟读','R37.2 仍待核查'],reading('并列一字两读',113,{tab:2,alternative:1}))
}

function word(i){
 const clues=['元神用来问一门学问如何立足。','用元神说无需逐项思考的活动。','用识神讨论怎样比较与认出。','说心怎样统领各项活动。']
 return note(40+i,clues[i],['方法借喻','自发一面','经验思量','统摄职分'][i],
   ['这里借词讨论方法。','此处取先天的一面。','这里涉及后天经验。','要读出心的多种用法。'][i],i>0?'只谈学问':'只谈体内',
   ['PARKVUZUD',['PARWLGQXQ','PBRQT8U79','PBRQT8U79','PBRFX3T4H'][i]],i===3?['F05.1 心的两义']:['spirit.'+i+' 词义对照'],
   reading('回看这张语境签',163,{entry:i}))
}
function voice(i){
 const clues=['另记有人提高了声音。','另见一个怒字，无上下文。','另有一表，将怒与喜、思等并列。','另有一说，借怒的发越来讲条达。']
 return note(50+i,clues[i],['只记声音','只记字样','表内归类','借情志说理'][i],
   ['只给出声音表现。','语境没给齐。','确定所问的分类，不套在体验者身上。','比方不能反推这个人如何。'][i],'甲正在发怒',
   ['PARKVUZUD'],['mind.5 怒的归类','mind.13 发生与分应'],i<2?reading('声音和记录',114,{tab:1,organ:0}):reading('另问这个字',163,{entry:i===2?8:10}))
}
function problem({narrator:n,layer:j,index:i},c){
 const detail=j<=2?byTable(c,j,i):j===3?compareTerms(i):j===4?word(i):j===5?voice(i):
   note(60,'没有另附语境。','只留记录','不给分类表和上下文时，不得从早先的表格补上解释。','照搬配属',['PARKVUZUD','PAR5B42JJ'],['spirit.2 另读识神'],reading('词面不足',163,{entry:2,missing:1}))
 const items=[relations,language,anger][j-3]
 const compareTo=reading('体验与转述另练',164,n===3?{slip:4}:{slip:n,viewer:n})
 return {focus:pens[n]+' · '+layers[j],subject:'形神与记录视角',
   controls:options({narrator:n,layer:j,index:i},['narrator','上层 · 只换叙述者',pens,2],['layer','下层 · 换一问',layers,2],
     ...(items?[['index','另附说明',items,2]]:[])),
   diagram:()=>story(n)+detail.extra+'<p class="studyWitness">'+(j===6?'现有材料':'独立附注')+' · '+detail.clue+'</p>',
   questions:[first(n),detail.ask],
   before:'上下分开回答。甲听见的事没有变。下方词卡只能解释另一问。',
   instruction:'先读谁写、怎样得到。下方再辨次序、配属和用词，不能把图上的相邻当成同义。',
   after:'复述一件事不会多出一次体验。所藏与统摄各有提问方式，声音和字形都不能代替说明。',
   sources:[...detail.sources,...(j!==6?['PAR5B42JJ']:[])],witnesses:detail.witnesses,links:[...detail.links,compareTo],
   quiz:['旁听者抄下一份听闻记录，又套上一格五志的名称，能证明什么？',['多一位亲历者','多一份记录','情志已确定'],1,'转抄增加记录，所记的经历和附加的读法要分开。']
 }
}
export const hearingAndMemory=caseLesson(195,{narrator:0,layer:0,index:0},problem,
 s=>({narrator:(s.narrator+1)%4,layer:(s.layer+1)%layers.length,index:0}),'形神经脉',[
 '听闻经过是课堂虚构，下面另附传统分类和存疑读法。','经历、记载经过、解释所依据的栏目各查一次。',
 '判断一条解释要看所问及上下文。共同参与同一件事，不能证明两词相同。','只留一段记录时不附加心理判断，不标身体位置。'
],(s,k,n)=>k==='layer'?{layer:n,index:0}:undefined)
