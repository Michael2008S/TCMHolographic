import {figure,text,line} from './timeAtlasStudyKit.js'
import {tag,ledger,arrow} from './timeAtlasSeminarInquiry.js'
import {blue,gold,mint,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const goals=['只看甲乙','查找反例','移到新例','问实际效果']
const track=['先看两条','先拟说法','先见甲再拟']
const orderWords=['甲乙在前，后写概括','先写概括，再核甲乙','读甲后试拟，再查乙']
const slips=['未到','复述甲','丙一','丙二']
const discussion=[
 ['合起',''],
 ['两组讨论','一组解释这条归类，一组想了解实际效果。给对方写一个能答的问题，再写一项还要收集的材料。'],
 ['保留几句','想保留描述、限定解释或提出异议，都请指出所依据的那一行。哪些问题还没有答案？'],
 ['记录详略','早期只列名称，后来补写原因。把后加的说明拿掉，最先那份记录能告诉我们什么？'],
 ['另问整方','若所问换成整方，个别材料的归类和合在一起的情况各需要什么资料？'],
 ['另问状态','改成处理后的样本。要保留哪些条件，才可以和先前同名材料比较？'],
 ['另问花类','换到花类的常见说法。出现不同的例子时，怎么同时保留常例与例外？']
]
const pairs=[[0,1,2,5],[5,6,3,0]]
const organ=['肺','肾']
function experiment({axis:i,goal:g,third:k},c){
 const [a,b,t,u]=pairs[i],other=k===2?t:u
 const describe=index=>{
   const [name,cols]=c.sweet[index]
   return {name,word:cols.includes(organ[i])?'有此字':'未列此字'}
 }
 return {a,b,other,first:describe(a),next:describe(b),
   example:g===1||g===2?k<2?{name:slips[k],word:k?'沿用甲':'无新记录'}:describe(other):null}
}
function history({order:k,axis:i}){
 const where=['事后说明','在先试拟','解释兼试拟']
 return question(i+'-'+k,'甲乙的记录都保留，概括和两条记录是什么关系？',k+i,
   [where[k],['两条在先，解释所见不算预先说中。','先列假设再看两条，只核对了本例。','先据甲说理，再对乙提出预期。'][k]],
   [where[(k+1)%3],'把写概括的时间放回甲乙之间或前后，不按讲解顺序倒推。'],
   ['两条都删','改写概括，不会改变表里原先列了什么。'])
}
function limit({goal:g,third:k,axis:i},data){
 if(g===0)return question('two'+i,'就这两条，试拟的说法怎样？',i,
   ['两条都合','只查表中甲乙在这一栏的登记。'],['全部已证','两条仍不足以代表所有材料。'],['一条相反','再查两格有没有这个字。'])
 if(g===3)return question('test'+i,'要回答实际效果，现在还需要什么？',i+1,
   ['独立的实测与比较','需另定对象、观察指标、比较条件和可靠的结果。图中没有这组资料。'],
   ['再写一次解释','解释可以保留，多写一次仍不是独立记录。'],
   ['把归类当效果','只看表格无法回答实际结果。'])
 const match=k>=2&&data.example.word===data.first.word
 const no=k===0?'仍缺丙例':'只是转述'
 const answer=k<2?no:g===1?match?'未见反例':'收窄概括':match?'这一例合':'此例不合'
 return question([i,g,k].join('/'),g===1?'查过丙，概括的范围怎样记？':'移到丙，眼下能核到哪一步？',k+g,
   [answer,k<2?k?'抄件不能当作独立第三例。':'丙没有到，甲乙仍在，也不能据此说没有反例。':
     match?'丙也符合，只能扩大到眼下三条。':'这一项不同，原先两个观察仍然保留。'],
   [k===1?'又多一例':'已对所有例成立',k===1?'要确认新例，先排除对旧记录的重复。':'没有反例也不等于证明全部对象。'],
   [k<2?'算一个反例':'连甲乙都删',k<2?'缺记或复述都不能给出一次相反观察。':'改的是概括的范围，甲乙没有改动。'])
}

function sequence(t){
 const steps=['甲记录','乙记录']
 steps.splice([2,0,1][t],0,'拟概括')
 const pins=steps.map((word,i)=>tag(50+110*i,27,word,word==='拟概括'?gold:blue,88,13))
 return figure('课堂先后 · '+orderWords[t],55,pins.join('')+
   arrow(97,27,113,27,blue)+arrow(207,27,223,27,blue))
}
function chart(s,data,done){
 const {axis:i,order:t,goal:g,third:k,talk:r}=s,{first,next,example}=data
 let out=''
 const list=example?[first,next,example]:[first,next]
 const counter=done&&example&&k>=2&&example.word!==first.word
 for(const [n,{name,word}]of list.entries()){
   const x=160+(n-(list.length-1)/2)*105,tone=n===2?k===1?gold:k?mint:blue:mint
   out+=text(x,16,'甲乙丙'[n]+' · '+name,tone,13)+tag(x,50,word,tone,96)
   if(n===2&&k<2)out+=line(x,67,x,98,blue,1.6,'stroke-dasharray="4 4"')
   else if(n===2&&counter)out+=line(x,67,x,88,gold,2)+line(x-11,88,x+11,88,gold,3)
   else out+=arrow(x,67,x,98,tone)
 }
 out+=tag(160,118,'试拟 · 甘平组都列'+organ[i],gold,254)
 const rows=[['所查','七例表的归经栏，找“'+organ[i]+'”字。']]
 if(example)rows.push(['丙签',k===1?'他人复述甲的登记':k?'七例表另取一行':'独立记录未到',null,k>=2])
 if(counter)rows.push(['止线','丙与概括不合，保留甲乙两条。'])
 if(g===3)rows.push(['另问','实际效果',done?'对象、指标、对照和结果另核':'未附任何实测',false])
 if(r)rows.push(['讨论',discussion[r][1],'两边都可以提出异议。此处不计分。'])
 const note=counter?'丙的线止于概括上方。':example&&k<2?'丙的虚线没有增加独立记录。':'逐条核对归类。'
 return sequence(t)+figure('试拟 · 甘平组都列'+organ[i]+'。'+list.map(x=>x.name+' · '+x.word).join('。')+'。'+note,146,out)+ledger(rows)
}
function problem(s,c){
 const {axis:i,goal:g,order:t,third:k,talk:r}=s
 const data=experiment(s,c),hasThird=!!data.example&&k>=2
 return {focus:goals[g]+' · 列'+organ[i],subject:'两例能说明多大范围',
   controls:options(s,['axis','选一对来读',['先看列肺','另看列肾']],['order','放回先后顺序',track],
     ['goal','只换所问',goals,2],...(data.example?[['third','第三份材料',slips,4]]:[]),
     ['talk','教师追问 · 另议',discussion.map(x=>x[0])]),
   diagram:done=>chart(s,data,done),
   questions:[history(s),limit(s,data)],
   before:'上排从左向右读。下图的线用来核对概括，虚线不加新记录。甲乙取自七例，登记先后由练习设定。',
   instruction:'先把写概括的时点排好。再问它能说明几例。丙可以是另一项、缺席的记录或甲的复述。切到效果问题，再看哪种材料缺席。',
   after:'归类能用原表核对。例外限制概括，解释可以留作讨论。已有记录、事前预期、实际效果分别核对。',
   witnesses:['R18.0 同类','R18.1 原表','R32.'+t+' 先后',...(g===1?['R32.3 范围']:g===3?['R33.2 外证']:[]),
     ...(r===6?['R17.2 常与变']:[])],
   sources:['PBRQZKV6P',['PBRJL8A3N','BRCC58T6'],['PBRZN324Y','BRA9QVB2'],...(g===0?[['PBRC4ZNAP','BRNPFKQN']]:g===3?[['PBR3H8R99','BRDGBUKR']]:[['PBRPZJTR5','BR8AL6HS']]),
     ...(r===3?[['PBRBVXYN6','BRHLWSKZ']]:r===4?['PBRJSC8HK']:r===5?['PBRXKZQ2X']:[])],
   links:[reading('在七例表核对',211,{left:data.a,right:data.b,third:hasThird?data.other:7,field:i+1}),
     reading('回到五步',185,{topic:0,supply:data.example&&k===1?1:0,third:!hasThird?5:k===2?0:1,aim:g===3?2:g?1:0,station:g===1?4:g===2?3:1}),
     r===6?reading('花类再看',212,{module:2,proof:1}):g===3?reading('两问两种资料',84,{tab:2,topic:1}):reading('另看先后',169,{focus:t})],
   quiz:['原来两条都在，后来多出相反的第三条。先改什么？',['抹去前两条','限定概括','认可实际效果'],1,'个例保留，收窄说明的范围，实际效果另行核查。']
 }
}
export const keepAndTest=caseLesson(216,{axis:0,order:0,goal:1,third:3,talk:0},problem,
 s=>({axis:1-s.axis,goal:(s.goal+1)%4,third:(s.third+1)%4,order:(s.order+1)%3,talk:0}),'药方比较',[
 '归经依课堂中的传统记法。归纳的句子是供反驳的假说。','表内两例、另取的一例和转述的旧例分开，实测栏独立。',
 '描述只限所举材料。移到新对象前，要明确它自己的记录。','解释说得通不能代替实际验证。对研究进路的评价留作讨论。'
])
