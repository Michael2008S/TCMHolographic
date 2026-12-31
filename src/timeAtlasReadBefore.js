// An address is reviewed as one whole: the object, question, teacher row
// and a specific piece of evidence. An adjacent row cannot stand in for it.
export const preparationGroups=['画位','图序','参照','时序','并读','所据','取义']
const checked=[
 [0,0,"六位的底边",244,{"pattern":42,"firstOp":0,"lastOp":5,"peerOp":2,"at":1,"scope":0,"clue":0,"stride":0},"R03.0",["六道横线从下往上编号。","先把下端与一号位对齐。","换图保留同一读向，再核对应位。"],'PARTPJV92'],
 [0,1,"换性和倒读",244,{"pattern":55,"firstOp":1,"lastOp":5,"peerOp":2,"at":1,"scope":0,"clue":0,"stride":0},"R02.0",["一边逐位交换连断，另一边倒过来读。","前者改记号，后者换次序。","对称图可能掩盖差别，要换一张不对称的图核。"],['PAR6KHSPR','ARKNCN4U']],
 [0,2,"取中与改画",244,{"pattern":13,"firstOp":3,"lastOp":5,"peerOp":4,"at":2,"scope":0,"clue":0,"stride":0},"R02.3",["两端另作标记，再取中间四位。","取中时两端落在取样外，单改一画仍保留其余五位。","倒推时要说明改哪一画，或列出仍可能的起图。"],'PARJHSCA3'],
 [0,3,"固定画位",244,{"pattern":57,"firstOp":4,"lastOp":5,"peerOp":2,"at":5,"scope":0,"clue":0,"stride":0},"R02.4",["在顶端做一枚标记。","改画只作用在第六位。","改用别的图，先认同一编号，再谈连断。"],'PARHYZDFC'],
 [0,4,"层名与编号",244,{"pattern":42,"firstOp":0,"lastOp":5,"peerOp":2,"at":1,"scope":1,"clue":0,"stride":0},"R03.1",["给第二位涂色，分别两两分和三三分。","层名随分组改变，固定色标仍在二位。","比较两个称谓时先写清采用的层级。"],'PARTPJV92'],
 [0,5,"原位和新邻位",244,{"pattern":6,"firstOp":0,"lastOp":5,"peerOp":2,"at":1,"scope":0,"clue":0,"stride":0},"R03.0",["锁定二位，比较换组前后的上下邻位。","二位是地址，和相邻几画的关系要重新读。","只沿用地址，旧关系须在新图中逐对复核。"],'PARS558XW'],
 [1,0,"上下相向的读法",244,{"pattern":56,"firstOp":0,"lastOp":5,"peerOp":2,"at":1,"scope":0,"clue":0,"stride":0},"R01.0",["甲乙各有三连三断，起点分在两端。","逐位核对上、下两组谁先出现。","只给总数，不能推出相向还是相背。"],'PARC4HF44'],
 [1,1,"分辨同数异形",244,{"pattern":7,"firstOp":2,"lastOp":5,"peerOp":2,"at":1,"scope":0,"clue":0,"stride":0},"R01.1",["给六格编好号，逐格登记连断。","同样的连画数仍可占据不同位置。","换例要保留位置序列才可判断同形。"],'PARBD8FDT'],
 [1,2,"画数与次序",244,{"pattern":19,"firstOp":2,"lastOp":5,"peerOp":2,"at":1,"scope":0,"clue":2,"stride":0},"R04.1",["只给一幅终图的连画总数。","相同总数能容纳多种位序。","讨论先后还要补起点与变化规则。"],'PARBD8FDT'],
 [1,3,"两组互补的条件",244,{"pattern":42,"firstOp":0,"lastOp":5,"peerOp":2,"at":0,"scope":1,"clue":0,"stride":0},"R05.0",["将一四、二五、三六排成三对。","先在每一对里查连断是否相异。","改图后要按原编号重新配对。"],'PARWBYMYH'],
 [1,4,"换组后的位置",244,{"pattern":21,"firstOp":0,"lastOp":5,"peerOp":2,"at":1,"scope":0,"clue":0,"stride":0},"R05.1",["甲路把前三位与后三位交换。","成对的两画仍能互补，各自落到的奇偶位却可改变。","判断当位要重新看具体位置。"],'PAR2TWJV2'],
 [1,5,"一画与全局",244,{"pattern":6,"firstOp":4,"lastOp":5,"peerOp":2,"at":3,"scope":0,"clue":0,"stride":0},"R02.4",["把四位标亮，同时保留两侧邻位。","同一记号放进另一个整体，邻接关系可能不同。","要复述整幅图的意思，需另核这次的上下关系。"],'PARS558XW'],
 [1,6,"环上取样",244,{"pattern":28,"firstOp":0,"lastOp":5,"peerOp":2,"at":1,"scope":0,"clue":0,"stride":1},"R02.2",["在一圈十二处中固定一个起点。","前进一步和跨六位读到的是不同对象。","比较序列时还须对齐步长，不把对面说成下一位。"],'PARTPJV92'],
 [2,0,"同温与感受",237,{"window":0,"mask":3,"today":0,"season":3,"weather":0,"feel":1},"R07.2",["保留同一个温度值，再翻到另一节令。","仪表记录、本人感受与季节参照各自登记。","另一个人的感受要另问，不从度数代填。"],'PBR6PMN9V'],
 [2,1,"相似和互补",241,{"object":2,"base":1,"feature":1,"aside":0,"legend":0,"meaning":0},"R10.1",["一问脾与湿如何归类，一问从燥润怎样相配。","归类取相近的特点，配合另查两边如何相济。","换问题时要说明以什么为参照。"],['PARBNWNBP','ARUQQDVQ']],
 [2,2,"当次与平素",237,{"window":0,"mask":3,"today":0,"season":0,"weather":0,"feel":0},"R15.2",["将两期旧记录和今天的记录分开。","对平素的判断只能用相应时间内的观察。","不能用一次新变化填补旧记录的空白。"],'PBRLH3U4J'],
 [2,3,"常见方向的例外",249,{"part":1,"axis":0,"kind":0,"proof":3,"season":0,"mask":63,"scale":0,"quality":0,"place":0},"R17.1",["取一条常见趋势，再放一条方向相反的例子。","反例限制的是把趋势说成必然的那一步。","换到别的对象，要查该对象自己的说明。"],['PBRLJAXXU','BR7NULA9']],
 [3,0,"同一脏的设例",243,{"solar":6,"edge":1,"organ":0,"special":0,"lock":1,"mode":3,"trial":0,"weather":0},"R12.1",["把脏名、季节和本例所谈的变化分开登记。","脏名一样，换了变化条件，比较范围也会变。","只在设例给定的前提下解释时令。"],'PARFQHP8P'],
 [3,1,"两季的相对位置",243,{"solar":18,"edge":1,"organ":0,"special":0,"lock":1,"mode":0,"trial":0,"weather":0},"R13.0",["固定讨论的脏，将夏、冬各写在一端。","在同一读法下逐格查两季对应的关系。","比较另一种读法时仍让同一季对齐。"],'PARUZ99J9'],
 [3,2,"先换关系再看排序",243,{"solar":6,"edge":1,"organ":0,"special":0,"lock":1,"mode":0,"trial":0,"weather":0},"R13.1",["把同一脏的两栏放在同一季。","一栏讨论法时，另一栏讨论五行休王。","相对位置倒过来，不代表两栏必有一栏抄错。"],'PARKRGNB5'],
 [3,3,"时位记号",229,{"focus":2,"mask":15,"role":2,"time":2},"R31.1",["先把子时标在一天之内。","记时符号和脏腑分类分栏登记。","要再说脏的职分，还得另找功能材料。"],['PBRQSQR8R','BRFAYSKE']],
 [3,4,"同名不合表",229,{"focus":2,"mask":15,"role":2,"time":3},"R31.2",["保留甲与子这两种标记。","一边查分类对象，一边核时间次序。","若要合成新表，须有两者如何对应的独立说明。"],['PBRUYCRVD','BRBYANVK']],
 [4,0,"图外的助力",233,{"branch":1,"fromEnd":0,"mask":64,"note":1,"surface":0},"R24.1",["逐个点清图内已有节点，再打开附加说明。","另有文字谈心阳，不等于图上已经画了这一站。","说明可以补充解释，不能冒充原有路线的一段。"],'PBRRVJMTN'],
 [4,1,"列头与整经",236,{"channel":0,"shu":1,"field":4,"join":0,"note":0,"side":0},"Q08.0",["先指出表内一格和这格所在的整行。","五输是列头，外合经水要查整行。","借水说明排列仍不等于找到了外合水名。"],'PBR5LP56V'],
 [4,2,"记存与解释",234,{"place":2,"topic":0,"mask":3,"separate":0},"mind.11",["把听闻和对同一次听闻的转述并排。","保留经历的次数，另列志、魄两种解释。","换解释不增加经历，换了独立记录才重数。"],['PBR4LN3MN','BRDLSJEB']],
 [4,3,"魂魄用词的存疑",234,{"place":0,"topic":2,"mask":3,"separate":0},"R37.2",["用两栏分别记下转述所用的字和拟议的读法。","前者记录现有表述，后者保留推测语气。","新解释不能直接覆盖待核的旧字。"],['PARDLW62Z','AR8KZZX7']],
 [4,4,"脾和脾胃并看",230,{"mask":7,"ask":0,"pair":2,"goal":2},"R10.1",["先标出单谈脾时用的那一栏。","两者并说要交代各自所宜及配合条件。","不把一方所宜当作两方都要增加的量。"],'PBRHHMEMT'],
 [5,0,"三焦形态与职分",232,{"region":0,"column":0,"model":1,"mask":3,"aspect":3},"R36.2",["分别摆出通行元气和水液两项说明。","换一项形态设想，逐一查这两项能否继续说明。","一项能解释，不等于另一项也已具备条件。"],['PBREJFLJ7','BRMHU29W']],
 [5,1,"齐格与实据",250,{"taste":2,"organ":0,"rule":0,"kind":2,"inner":1,"flip":0,"mask":7},"R40.0",["先画好分类格，再看每格实际有什么。","有目录位置与有独立说明是两件事。","推比得到的候选不能充当实列。"],['PAR2T9CK9','ARZD3Y29']],
 [5,2,"另记一条附注",236,{"channel":0,"shu":1,"field":1,"join":0,"note":1,"side":0},"Q08.0",["用自拟的五格练习，在边上加一条附注。","数格子和数说明用不同单位。","更换计数对象再算一遍。两种问法共用这一例。"],'PBRDN85XR'],
 [5,3,"空间与变化",232,{"region":0,"column":0,"model":0,"mask":3,"aspect":3},"jiao.4",["给三焦的空间比拟和气液变化各留一栏。","位置回答范围，变化回答作用。","要把两者连起来还要说明依据，不能单向替代。"],['PBRGMLFRM','BRDLL36J']],
 [6,0,"示意位置",245,{"target":0,"packet":0,"mask":7,"way":0,"view":0},"pair.5",["记下原先看见的形态，再看为讲解而变形的图。","图中挪动的是标记，不会改变人体位置。","声称确有位置变化，需要另有独立观察。"],'PBRCSMQCZ'],
 [6,1,"取象的读向",245,{"target":1,"packet":1,"mask":7,"way":4,"view":2},"F10.0",["保留同一组标记，改一次长宽或读向。","看形状时和看伸展方向时，所依赖的条件不同。","方向反过来后，必须重新检查所借的特点。"],'PBRLBAML2'],
 [6,2,"分类需要另证",245,{"target":0,"packet":0,"mask":7,"way":6,"view":0},"variants.9",["把三画和经络分层放在两栏，分别说明分类对象。","数量相近只能提出比较问题。","经络如何分层要另有本侧的标准，不能从画数搬来。"],'PBRYZCMJQ']
]
export const preparations=checked.map(([unit,sheet,title,version,selection,row,lines,source])=>{
 const [card,bid]=Array.isArray(source)?source:[source,source.slice(1)]
 return {unit,sheet,title,version,selection,row,lines,source,card,bid}
})
export const chapters=preparationGroups.map((_,i)=>preparations.filter(t=>t.unit===i))
export const stages=['所见','取哪一点','换例条件']
export function preparationAt(version,s,items){
 return preparations.find(t=>t.version===version&&
   Object.entries(t.selection).every(([k,n])=>s[k]===n)&&
   items.cards?.includes(t.card)&&items.basis?.includes(t.bid)&&
   items.rows?.some(([id,k])=>id+'.'+k===t.row))
}
export function preparationPanel(t,index){
 if(!t)return ''
 return '<details class="studyGroup" data-before-reading><summary>回看准备 · '+t.title+'</summary>'+
   t.lines.map((line,k)=>'<p><b>'+stages[k]+'</b>　'+line+'</p>').join('')+
   '<button data-study="related" data-value="'+index+'">收起一步再试 ↗</button></details>'
}
