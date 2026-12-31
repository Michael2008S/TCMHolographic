import {row,figure,text,line,circle,compare,group,pick} from './timeAtlasStudyKit.js'
import {relations,stroke} from './timeAtlasBookLines.js'
import {gold,blue,mint,ink,rose,reading} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// The left input is never replaced by the output. Sequence numbers come
// from the atlas, while pattern values encode six bits from bottom to top.
const code=n=>n.toString(2).padStart(6,'0')
const changeAt=(n,i)=>n^(1<<(5-i))
const sequence=new WeakMap()
function neighbour(info,lab){
 if(!sequence.has(lab.describe)){
   const byNumber=[]
   for(let i=0;i<64;i++){
     const t=lab.describe(code(i))
     byNumber[t.number]=t
   }
   sequence.set(lab.describe,byNumber)
 }
 return sequence.get(lab.describe)[info.number+(info.number%2?1:-1)]
}
const steps=['整组换位','逐画相反','上下倒读','取中四画','改初','改二','改三','改四','改五','改上','三叠六','六叠六']
const presets=[16,2,17,34,29,6,47,61,40,22,10,42]
function trial(pattern,op,c){
 const {describe,operations}=c.lab
 const a=describe(code(pattern)),src=a.seq,at=op-4
 const [swap,flip,turn,inner]=operations.map(o=>o[2](src))
 const out=op>=10?null:describe(op<4?[swap,flip,turn,inner][op]:code(changeAt(pattern,at)))
 const mate=neighbour(a,c.lab)
 const ways=[flip===mate.seq?'错':'',turn===mate.seq?'综':''].filter(Boolean).join('、')
 const pair='第'+a.number+'与第'+mate.number+' · '+a.name+'和'+mate.name
 const target='按卦序每两项一组。从左图经'+(ways||'这两种操作都不能')+'到达同组另一项。'
 const count=c.yi.count
 const other=out&&describe(op===0?turn:swap)
 const seed=pattern+op
 let question,rule
 if(op===0||op===2){
   rule='交是交换两组，综是六层整个倒过来。另一路得'+other.name+'。'
   const same=swap===turn
   const answer=['同形异路','两种操作的结果逐位相同。过程仍要分别记下。']
   const different=['结果有别','至少一位的连断有差别，不能只数总画数。']
   question=ask('交换与倒序，两条路的终点如何？',seed,same?answer:different,same?different:answer,['同一种操作','交换时每组三层的内部顺序不动。'])
 }else if(op===1){
   rule='错是逐画换性。综只换先后。这里查它们能否通往同一个相邻项。'
   const both=turn===flip
   question=ask('本组从左到相邻项，哪条路能到？',seed,
     [both?'错综均到':flip===mate.seq?'只有错':'只有综',pair+'。将错、综的结果逐画与相邻项核对。'],
     [both?'只有综':'错综均到','要到同一个终点，六位都得相同。'],
     [both||flip!==mate.seq?'只有错':'只有综','单独发现一种办法可行，仍要核对另一路。'])
 }else if(op===3){
   rule='取二三四作下组，三四五作上组。中间两画各读两遍。'
   const n=count(out.seq)-count(src)
   const rel=['连画变少','连画同数','连画变多'],k=Math.sign(n)+1
   const ans=i=>[rel[i],'左边的连画共'+count(src)+'层，右边共'+count(out.seq)+'层。要分别计数。']
   question=ask('换取中四画，连画总数怎样变？',seed,ans(k),ans((k+1)%3),ans((k+2)%3))
 }else if(op<10){
   rule='只改'+c.lab.levels[at]+'位。下组三层与上组三层同位配成一对。'
   const changed=out.pairs.findIndex((b,i)=>b!==a.pairs[i])
   const choice=i=>[['初与四','二与五','三与上'][i],i===changed?'这次动了'+c.lab.levels[at]+'位，要与'+c.lab.levels[(at+3)%6]+'位合看。':'这一对的两画都保留原样。']
   question=ask('哪对的相应关系与原先不同？',seed,choice(changed),choice((changed+1)%3),choice((changed+2)%3))
 }else{
   rule='三画的两组正好拼成六层。这里把选中的单位完整保留，不裁短。'
   const total=op===10?9:12
   question=ask('这两组完整拼起来，共要几层？',seed,[total+' 层','左边已满六层。另一组还有'+(total-6)+'层，完整叠加会超出六画。'],['6 层','两组三画才能排满六层。'],[(21-total)+' 层','先数清另一组有几层。'])
 }
 return {a,out,at,question,pair,target,rule,mate}
}


// The three cases have independent anchors. Changing the input in the
// lab above never silently changes the material under discussion here.
const studies=[
 ['水在下',16,-1,'只记上下，坎在下组。没有时间词。','能否就此排出先后？','只知高低','上下指出所在的组。没有交代时间轴从哪端开始。','水一定先','水一定后',[['PARSNYLFJ','ARHEP2LE'],['PARD47YDQ','ARS78HM4'],['PARSLDWZB','ARS78HM4']]],
 ['水在先',2,-1,'这张卡临时约定，上组先读。比的上组为坎。','按给出的约定，水排在哪里？','约定在先','此处的先来自另给的读序。换回上下读法就撤去这项约定。','天然在先','约定在后',[['PAR4JCRZS','ARZTT4Q9'],['PARCF8TKZ','ARLHJ3WT'],['PARPGCKM5','AR4M5VMU']]],
 ['山与水',17,-1,'山和水各占一组。可以讨论位置，也可以借山说止。','没说所问的是形还是性，如何读？','先并列两问','取自然物和取某种性质要各说明所问。互换两组不会替我们选定题意。','只可说止','只可说山',[['PARPDRLX2','AR523XYL'],['PARPJNVF8','ARG6Y5M6'],['PAR9LFWQ8','AR5M5K7D']]],
 ['鼎看形',29,-1,'只谈器物的外形。把几道线的缺口和连接处想作器身的不同部分。','这一问依据的是什么？','轮廓近似','这是观察者挑出的外形相似处，不能由此认定用途。','测得温度','相同用途',[['PARNHND76','ARME55BG'],'PAR8XFJMV','PARQ5LZQ4']],
 ['鼎看势',29,-1,'收起器物比形。这里取下方的木与上方的火，谈燃料与火的配合。','当前可以保留哪条解释？','配合的引申','由两个意象的关系引出作用。没有用到外轮廓。','器壁的宽度','器足的位置',[['PARNHND76','ARME55BG'],['PAR96WNH2','ARBCLPYD'],['PARQ5LZQ4','AR5RSSVT']]],
 ['鼎并读',29,-1,'一说取器物外形，一说取上下两象怎样配合。没有指定问题。','两路说法中该选哪路？','各留其据','所取特点不同，尚无理由只许保留其中一条。','只留外形','只留动势',[['PARNHND76','ARME55BG'],['PAR9LFWQ8','ARE6PJJG'],'PAR96WNH2']],
 ['萃看全',6,-1,'以泽在地上为一层。借此谈汇聚，再问人怎样聚在一起。','从两组的位置到人群聚合，多了什么？','两步联想','先借自然意象说汇聚，再将问题转向人。形状本身没有人群记录。','直接数人','只改画位',[['PARG6BRSW','ARPN8RFM'],['PARS558XW','ARPN8RFM'],['PAR9LFWQ8','AR7B3QH6']]],
 ['萃看三',6,2,'只看第三画与紧上方。再问关于前行的解释。','单靠邻画可以知道什么？','下断上连','邻接关系在图中。是否往前还要看所引说法和条件。','必然往前','只能停下',[['PARCTS2SF','AR4RC435'],['PARTKJS5U','AR4RC435']]],
 ['萃看四',6,3,'第四位要查画性与奇偶，另看它和下邻的连断。','当位和下邻能合判吗？','失位仍相邻','四为偶位，连画在这里不当位。下邻的断画仍在。','失位则无邻','有邻必当位',[['PARRZESA9','ARN5KLS4'],['PARWCPYGV','ARRFURE7']]],
 ['萃看五',6,4,'第五位是上组的中间。它与第二画对读，近旁还有第四画。','中正且有应，足以断定整体如何吗？','还要看近旁','中、正、应都可以复算。第四画提供了另一项条件，整图还需另读。','全局已定','只有远应',[['PARTKJS5U','ARLLX6T3'],['PARS558XW','AREXCASZ'],['PARWCPYGV','ARRFURE7']]],
 ['萃看上',6,5,'最上方仍有下邻。另说事情接近终点。','从上画的位置可直接读到哪层？','到了图顶','最上方是空间位置。事情是否接近结束还要另一层解释。','时间已尽','下方无人',['PARS558XW',['PARTKJS5U','ARVNMB9D']]],
 ['萃看二',6,1,'上下两组各取居中的一画。只凭这一对，不加入其他记述。','第二画与第五画可确认什么？','同位有应','同层两画连断不同。单这一项还不足以确定整段的用意。','全义已明','两画邻接',[['PAR24THRE','ARLLX6T3'],['PARTKJS5U','ARLLX6T3']]]
]
function companion(n,c){
 const [name,pattern,at,detail,title,right,why,a,b,sources]=studies[n]
 const x=relations(pattern,Math.max(0,at),0,c)
 const question=ask(name+' · '+title,n+1,[right,why],[a,'先分清卡上给出的条件和后来加上的理解。'],[b,'范围要限在本问给出的条件内。'])
 let art=''
 for(let i=0;i<6;i++){
   const tone=i===at?gold:at>=0&&i===x.peer?blue:i<3?mint:blue
   const y=64-i*10
   art+=stroke(10,y,55,x.seq[i],tone,4)
   if(i===at)art+=circle(75,y,3,gold,gold)
 }
 art+=text(197,17,name+' · 另取固定图',gold,14)+text(197,40,'下组 '+x.info.low+'    上组 '+x.info.high,mint)
 art+=text(197,62,at>=0?'金点标'+c.lab.levels[at]+'位':'整组并看',blue,13)
 const label=name+'。由下往上。'+[...x.seq].map(b=>b==='1'?'连':'断').join('、')+'。'+(at>=0?'圈出'+c.lab.levels[at]+'位。':'')
 return {name,detail,sources,question,pattern,at,art:figure(label,79,art)}
}


function aside(n){
 switch(n){
 case 40: return ['明夷 · 换轴','离处下组，改叫内组时图形未动。以地上日下说遮蔽，已经在位置之外加了一层想象。',[['PARNA6QWV','ARVKHFUN'],'PARUE2CAE']]
 case 22: return ['困 · 换所问','水与泽上下分列。若从困境读这一组，须说明从哪个处境取义。与明夷谈遮蔽不是同一个问题。',['PARUE2CAE',['PARNA6QWV','AR94CN85']]]
 case 16: return ['师 · 一与众','只圈第二位，见一画有别。借此说统领众人，要另外交代为何把这些画读作人。',[['PARSLDWZB','ARLBGX7Y'],['PARD47YDQ','AR7DA7P5']]]
 case 2: return ['比 · 相邻或相附','下组地、上组水。借水与地相接来谈亲附，和圈出画与画的邻接是两条路。',[['PARPGCKM5','ARCHY5JS'],['PARCF8TKZ','AR8L5HYG']]]
 case 47: return ['同人 · 由一及多','第二画独断且居下组之中。换问参与范围和共同方向，单凭这一位还无法概括。',[['PAR6DMSHH','ARSL6LQ2'],['PARZSR57L','ARL9ZGFH']]]
 case 61: return ['大有 · 居中与回应','上组正中一画独断。若只保留这一画，便看不到其余位置怎样与它配合。',[['PARF4SA3W','AR2A4T28'],['PARKCJ5R3','AR2A4T28']]]
 case 17:case 10: return ['蒙、蹇 · 山与水','同一对意象交换后，高低不同。保留水而把山换成地，再读时就不能沿用山的那项特点。',[['PARPJNVF8','ARG6Y5M6'],'PAR4JCRZS']]
 case 29: return ['鼎 · 另看承载','俯看有些物件形状相像，承托东西的本领却未必相同。功能相近也不要求外形完全一样。',['PARQ5LZQ4',['PARQ5LZQ4','AR5RSSVT']]]
 default:return ['旁读 · '+([63,50,30].includes(n)?'同在第五位':'整体与局部'),
   [63,50,30].includes(n)?'三幅不同的图都能在第五位见到连画。相同的一位不要求全图同义。':'按数比较连画，再看中段连断。数目接近，空隙所在之处仍可能不同。',['PARW4S9QR',['PAR8XFJMV','ARLEU86D'],['PAR96WNH2','ARHNATA7']]]
 }
}
function problem({pattern:n,op:k,caseNo:j},c){
 const {a,out,at,question,pair,target,rule,mate}=trial(n,k,c)
 const fixed=companion(j,c)
 const [topic,why,extra]=aside(n)
 const levels=c.lab.levels,ring=[63,50,30].indexOf(n)
 const rows=[['R02',[2,0,1,3][k]??4,'旁读 · 另一张变换记录']]
 if(n===34)rows.push('R02.5 屯的两条路')
 if(ring>=0)rows.push(['R34',ring,'旁读 · 同一位置'])
 if(j===2)rows.push('R08.0 山的取义')
 if(j>=6)rows.push(['R06',j===10?2:j===7||j===8?1:0,'旁读 · 萃的邻位'])
 const switches=group('按卦序每两项结对 · 更换左图',
   pick('stepPair',0,'上一对',null)+pick('stepPair',1,'换到'+mate.name,null)+pick('stepPair',2,'下一对',null))
 const equalLevels=out&&[...out.seq].flatMap((b,i)=>b===a.seq[i]?[levels[i]]:[])
 const preserved=out?(equalLevels.length?equalLevels.join('、')+'位连断未改。':'逐位对看均有改变。'):'不截去多出的画。'
 const opTitle=k<4?['交','错','综','互'][k]:steps[k]
 return {focus:a.name+' · '+opTitle+' / '+fixed.name,subject:'选修 · 图形与解释',
   controls:row('上图 · 只翻左侧的一画','invert',levels,-1,6)+switches+
     '<details class="studyGroup"><summary>另选示范起点</summary>'+
       row('左图换例','preset',presets.map(p=>c.lab.describe(code(p)).name),presets.indexOf(n),4)+'</details>'+
     row('上图 · 从左图出发，只做一次','op',steps,k,4)+
     row('下图 · 三组独立材料','caseNo',studies.map(t=>t[0]),j,3),
   questions:[question,fixed.question],
   diagram:done=>{
     const color=out?blue:rose
     let art=text(54,14,'原形 '+a.name,gold)+text(266,14,out?'所得 '+out.name:'超出六层',color)
     for(let i=0;i<6;i++){
       const same=out?.seq[i]===a.seq[i],y=149-22*i
       art+=stroke(12,y,84,a.seq[i],mint)+text(110,y,levels[i],blue,12)
       if(out)art+=stroke(224,y,84,out.seq[i],same?mint:gold)+text(210,y,same?'同':'变',same?mint:gold,12)
     }
     art+=text(160,22,opTitle,gold)+line(10,94,116,94,ink)+line(203,94,309,94,ink)
     if(k===1){
       art+=text(160,40,'邻 '+mate.name,blue,11)
       for(let i=0;i<6;i++)art+=stroke(135,149-20*i,50,mate.seq[i],blue,4)
     }else if(!out)art+=text(254,67,k===10?'六再添三':'六再添六',rose,14)+text(254,124,'停止拼接',rose)
     else art+=text(160,74,'上三画',blue,13)+text(160,118,'下三画',mint,13)
     art+=text(54,175,a.seq,blue,13)+text(266,175,out?.seq||'无编码',out?mint:rose,13)
     art+=text(160,175,'自下向上',gold,12)+text(160,199,pair,blue,13)
     const caption=a.name+'。自下读 '+a.seq+'。'+steps[k]+'。'+(out?out.name+'，'+out.seq:'不合六层')+'。'+pair+'，邻项 '+mate.seq
     return figure(caption,215,art)+compare('上图 · 操作记录',rule,'逐位回看',done?preserved:'编码从下到上写，一表连，零表断。')+
       fixed.art+compare('下图 · 所给材料',fixed.detail,topic,why)
   },
   before:'上图只作一次运算。右图金色表示改变，两侧都从下往上读。下图固定例子，单独提问。',
   instruction:'换操作时，左侧输入和下方的独立例子都不变。也可以选相邻项回查。在下图换问题，再看位置和意义各凭什么。',
   after:target+' '+preserved+' 两路的终点即使重合也要保留过程。先后和因果还须别的材料。',
   witnesses:rows,sources:['PARABFZSF',['PARRS6XJX','ARK75EJW'],['PARWCPYGV','ARNL9PHN'],['PAR9M64HZ','AR7NSSHC'],...extra,...fixed.sources],
   links:[reading('回看左图位置',31,{tab:0,pattern:n,at:at>=0&&at<6?at:4,rule:3}),
     reading('下图另查画位',123,{tab:1,pattern:fixed.pattern,at:Math.max(0,fixed.at)}),
     reading('另问藏象能借到哪一步',183,{pattern:n,at:at>=0&&at<6?at:4,rule:2})],
   quiz:['两条画法的终点相同，能说明两种脏腑作用的过程也一样吗？',['能','另查职分','看图号'],1,'画的结果只能用来比较结构，脏腑作用各有自己的说明。']}
}
export const shapeInterpretations=evidenceLesson(184,{pattern:16,op:0,caseNo:0},problem,(s,k,n,c)=>{
 if(k==='nextPair'){s.op=(s.op+1)%steps.length;s.caseNo=(s.caseNo+1)%studies.length;return}
 if(k==='caseNo'){s.caseNo=n;return 'second'}
 if(k==='op')s.op=n
 else if(k==='invert')s.pattern=changeAt(s.pattern,n)
 else if(k==='preset'){
   if(s.pattern===presets[n])return false
   s.pattern=presets[n]
 }else if(k==='stepPair'){
   const a=c.lab.describe(code(s.pattern)),b=neighbour(a,c.lab)
   const number=n===1?b.number:(a.number-1+(n?2:62))%64+1
   s.pattern=parseInt(sequence.get(c.lab.describe)[number].seq,2)
 }else return false
 return 'first'
},'图式查读',[
 '左图用原有六画规则。下面三组取义是传统讨论与课堂设问。',
 '连断与位置能复算，借器形、自然物和人事作比各有不同前提。',
 '先确定读序和所取特征，再谈图中哪一项可以作参照。',
 '没交代比较轴就保留多种读法。此课不作预测或诊断。'
])
