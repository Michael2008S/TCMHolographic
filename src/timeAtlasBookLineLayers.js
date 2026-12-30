import {row,figure,text,line,circle,group,pick} from './timeAtlasStudyKit.js'
import {relations,stroke} from './timeAtlasBookLines.js'
import {ledger,on,sources} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const frames=['一画','整组','名与说','当位','分组','同位','同象','转脏职','排列甲','排列乙','试移框','试翻画']
const samples=[63,50,30,42,21,6]
const shift=i=>1<<(5-i)
const solid=b=>b==='1'?'连':'断'
const whole=l=>l===1||l===8||l===9
const contexts=[
 ['从持续运行想到坚持行动。','同一意象在低处出现与在高处腾举，讲的是两种处境。','这一位借上升到高处说处境。'],
 ['以界限来谈节制。','节制在何处恰当，须查具体一位。','在约束中读出甘愿接受的一面。'],
 ['借负载偏重谈非常处境。','整体谈承载，另有一处借树木作比。','取老树再开花的比方。']
]
const marks=['底部刚起','下组三画的中间','下组的末段','上组的开端','上组三画的中间','六位收束之处']
function notes({pattern:n,at:i,lens:l,mask:m},x,c,done){
 const {seq,info,peer:k}=x,[all,other,high]=contexts[samples.indexOf(n)]||[]
 const here=c.lab.levels[i]+'位'
 const note=high&&i===4?high:n===63&&i===1?'在较低处初显，同一意象还有居高的另一种读法。':
   n===63&&i===0?'从底端另引出暂且蓄力的比方。':'本题借“'+marks[i]+'”说一个进程，属于示例解说。'
 const count=c.yi.count(seq)
 const items=[['定义','连为阳画，断为阴画。由下到上编号。']]
 if(l!==2||m)items.push(['称谓',info.name+' · 金点在'+here])
 if(l===3)items.push(['条件','奇位配连、偶位配断才记为当位。二位同为偶位，既济在此断，未济在此连。对某一位的一般印象仍容例外。'])
 if(l===4)items.push(['分层','整组六画每两画一层。拆成上下两组，每组三画各分下中上。'])
 if(l===5)items.push(['对应','看金点与另一组同样高度的画。两者阴阳有别才记为应。'])
 if(l===6)items.push(['意象',n===63?'把同一个龙形标记放在二、五两处，换金点重读所处的位置。':'要比较同一意象，可选第一图，依次看二位和五位。'])
 if(l===7)items.push(['另问','肝主疏泄和肺主宣降，各要查自己的功能。这里移除古代身份高下的标记。'])
 if(l===8||l===9)items.push(['排放',l===8?'甲 · 既济在先，未济在后。':'乙 · 未济在先，既济在后。','两张卡仍比较画与位是否相配。目录首尾与病程无关。'])
 if(l===10||l===11)items.push(['试想',l===10?'把金点挪到'+c.lab.levels[k]+'位，保持所有线条。':'让金点留在原位，只把这里的断连对调。','先答题，再用图下按钮实际试一次。'])
 if(l===2)items.push(['转述','另有一人复述同一条说明，只是换了讲法。'])
 const caption=(!done&&[0,1,6].includes(l)?'合看六处。':'见'+count+'画连。')+(all||'本课可以把整组借作一个有开端和收束的过程。')
 items.push(['整图签',on(m,0)?caption:'已收起',on(m,0)&&l===6?other:'',on(m,0)],
   [here+'签',on(m,1)?note:'已收起','',on(m,1)])
 return ledger(items)
}
function chart(s,x,c,done){
 const {seq,peer}=x,{at:i,lens:l}=s
 const border=(y,h,color)=>'<rect x="6" y="'+y+'" width="308" height="'+h+'" rx="9" fill="none" stroke="'+color+'"/>'
 const pinY=j=>279-j*50
 const pins=[],descriptions=[]
 let out=whole(l)?border(5,298,mint):border(pinY(i)-24,48,gold)
 for(const [j,b]of [...seq].entries()){
   const y=pinY(j),tone=i===j?gold:l===5&&j===peer?blue:mint
   const covered=i===j&&!done&&(l===0||l===6)
   pins.push([41,y,'at',j,c.lab.levels[j]+'位',i===j,52,gold])
   descriptions.push(c.lab.levels[j]+'位'+(b==='1'?'横贯一段':'左右各一段'))
   out+=stroke(92,y,124,b,tone,6)+text(277,y,covered?'？':solid(b),tone)
   if(j===i)out+=circle(78,y,5,gold,gold)
   if(l===6&&s.pattern===63&&(j===1||j===4))out+=text(241,y,'龙',mint,13)
   if(l===4&&j<5&&j%2===1)out+=line(75,y-25,220,y-25,blue,1,'stroke-dasharray="3 2"')
 }
 const next=l===10?peer:i
 const message=whole(l)?'看整组':l===10?'试移到'+c.lab.levels[next]+'位':l===11?'试翻金点':'看金点'
 return figure('从下往上，'+descriptions.join('、')+'。'+message+'。金点在'+c.lab.levels[i]+'位。',342,
   out+text(160,321,message+(done?' · 与六画全连相比有'+(6-c.yi.count(seq))+'处不同':' · 点左侧选位'),blue,13),pins)+notes(s,x,c,done)
}

function inspect({pattern:n,at:i,lens:l},x,c){
 const {seq,peer:k}=x
 const bit=seq[i],slot=c.lab.levels[i]
 const shape=(id,label,a,b,d,why)=>question(id,label,id.length+id.charCodeAt(id.length-1),
   [a,why],[b,'先看框住多大范围，再核算定义。'],[d,'解释不改变画的形状和所在位置。'])
 if(l===1){
   const m=c.yi.count(seq),word=j=>j+'画连'
   return shape('all'+n,'全框里有几处是连画？',word(m),word((m+1)%7),word((m+6)%7),'全图逐画清点。只移金点没有改变线条。')
 }
 if(l===2)return shape('name','要给图形配上称谓，需要哪一步？','核对名称表','只数连画','只取一画','全图与约定名称配对。说明不等于名称。')
 if(l===3)return shape('place'+i+bit,slot+'位按本题条件相配吗？',x.correct?'当位':'不当位',x.correct?'不当位':'当位','只看位置',
   '奇位用连画，偶位用断画。只说是否符合约定，不能给人或脏器分高下。')
 if(l===4){
   const a=Math.floor(i/2),b=i%3
   return shape('split'+i,slot+'位先按全组，再分成两组，各在哪一层？',
     '下中上'[a]+'和'+'下中上'[b],'下中上'[(a+1)%3]+'和'+'下中上'[b],'下中上'[a]+'和'+'下中上'[(b+1)%3],
     '先由下两画、中两画、上两画分层，再在各自三画内重算。')
 }
 if(l===5)return shape('pair'+i+bit+seq[k],'金点与'+c.lab.levels[k]+'位的关系？',x.far,x.far==='相应'?'无应':'相应','不在同位',
   '两处在各自三画中同高。连断相反才说相应。')
 if(l===7)return shape('role','两种脏职能按画位排高下吗？','另查职分','上位优先','连画优先','比拟有特定所指。古时位置用语不能作脏腑等级。')
 if(l===8||l===9)return shape('sequence'+l,'按当前两张题卡，排在前面的是哪张？',l===8?'既济':'未济',l===8?'未济':'既济','两张相同',
   '换序改变前后，所比较的两个对象和比较问题仍可保留。')
 if(l===10)return shape('move'+i,'只把金点移到同位，什么一定改变？','所指画位','连画总数','整图名称','焦点换了地方，六画本身并未改变。')
 if(l===11)return shape('flip'+i+bit,'原位翻金点这一画，连画总数怎样变？',bit==='1'?'减一':'加一',bit==='1'?'加一':'减一','数目保持','位置没动，连断互换。只把这一位重新计入。')
 return shape('here'+i+bit,'金点在'+slot+'位，画的中间怎样？',solid(bit),solid(bit==='1'?'0':'1'),'看解释才知',
   '金点标出一画。查画本身，拿掉文字仍可核。')
}
function explain(s){
 const {lens:l,at:i,mask:m,pattern:n}=s
 if(l===2)return question('repeat','同一张签再讲一次，新增几份独立说明？',2,
   ['没有新增','先认所据的签，不能按讲的遍数计数。'],['多一份','转述没有独立来路。'],['多两份','名称与说明也不是两次验证。'])
 if(l===8||l===9)return question('relation','把两张卡交换前后，什么仍然可以比较？',1,
   ['画位相配','两张图的结构没变。目录顺序本身也不表示病程。'],['哪张是病因','排列没有给出因果依据。'],['哪张表示病末','首尾不是病程起止。'])
 const wide=whole(l),shown=on(m,wide?0:1)
 const key=wide?'entire'+n:'slot'+i+(i===4?[63,50,30].indexOf(n):n===63&&i<2?'one':'rest')
 const right=wide?'核全图签':'核本位签'
 return question(key+Number(shown),wide?'要核对整组的取义，现在哪一层可用？':'要核对这一位的附加解释，现在哪一层可用？',
   key.length+Number(shown),[shown?right:'相应签待补',shown?'按所指回查。所见和后加解释可以写在同一张签上，仍须分开读。':'画还可以数，但另一层没有替它作答。'],
   [wide?'据一画补全图':'据全图补一画','要查的范围不同，回到对应的那张签。'],
   [shown?'两层都缺':'只看画就能断定','先区分所见与解说。'])
}

function problem(s,c){
 const {lens:l,pattern:n,at:i}=s
 const x=relations(n,i,0,c),p=samples.indexOf(n)
 const visible=l!==2||s.mask>0
 const rows=['R03.0 六位分组']
 if(l===4)rows.push('R03.1 上下分组')
 if(l===3&&(n===42||n===21))rows.push(n===42?'R05.0 逐处配合':'R05.1 同题另例')
 if(l===11)rows.push('R02.4 单处变化')
 if(l===1)rows.push('R02.0 整组相反')
 if(l===9)rows.push('R02.1 倒读图形')
 if(p>=0&&p<3&&i===4)rows.push('R34.'+p+' 同一画位')
 const m=c.lab.levels
 return {focus:frames[l]+' · '+m[i]+'位',subject:'框住所见，再查取义',diagram:done=>chart(s,x,c,done),
   controls:options(s,['lens','先框问题的范围',frames,3])+
     row('同一处金点，换六画图','sample',visible?['乾','节','大过','既济','未济','萃']:['甲','乙','丙','丁','戊','己'],p,3)+
     sources('解释可分别收起',s.mask,['整图签','本位签'])+
     group('逐次试做',pick('act',0,'移到另一组同位')+pick('act',1,'只翻此画')+pick('act',2,'两处换位')+
       pick('act',3,'六处全翻')+pick('act',4,'独留金点不翻'))+
     row('另选一处翻画，不移金点','invert',m,-1,6),
   questions:[inspect(s,x,c),explain(s)],
   before:'点图左的位次只移金点，不翻画。自下而上读。先看画形、名称和整组，再把一处解释收起。切到名与说，把两签都收起可只看图形和定义。',
   instruction:'先试移框，再试翻画。对照哪些画动了、所指换到哪里。切到排列甲乙只交换两张对照卡。古代位置用语另有语境。',
   after:'整组、局部和附加的说明分层核对。图例可计算，含义另有来路。画位不排人的高下，变化数不代表作用强弱。',
   witnesses:rows,sources:['PAR5EC3V2','PARMZJFQK','PAR6FJDCB','PARWWW5CE',
     ...(l===1?['PARVD3Z2V']:l===2?['PAR5428UB','PARLMA8GZ','PARW99EGP']:l===3?['PARYDE6U7','PARVF82X8']:l===4?['PARLC5FGG']:
       l===5?['PARGQUN3E','PARPC4ECR']:l===6?['PARE82DMS']:[])],
   links:[reading('逐位重算',31,{tab:0,pattern:n,at:i,rule:l===4?0:l===5?3:1}),
     reading('单独翻这画',184,{pattern:n,op:i+4}),
     l===7?reading('回到职分',183,{pattern:n,at:i,rule:3,tie:0}):l===8||l===9?reading('对比错与综',82,{tab:0,method:l===8?1:0}):
       reading('九五的三种处境',31,{tab:1,lessonCase:1,detail:p>=0&&p<3?p:0})],
   quiz:['六处全部反转后，变动数能直接回答什么？',['古语的寓意','图中有几处改变','某个脏器是否正常'],1,'重算结构，其他问题各自找材料。']
 }
}
export const lineLayers=caseLesson(217,{pattern:63,at:4,lens:0,mask:3},problem,
 s=>({pattern:samples[(samples.indexOf(s.pattern)+1)%6],at:(s.at+1)%6,lens:(s.lens+1)%12,mask:3}),'教师复盘',[
 '画与位使用观络原有的六画规则，其他说明注明是引申或课堂示例。','全组和本位各有单独解释。转述一张签仍只算一份。',
 '同位先看分组，再查断连。整图与一画需要各自的说明。','拿掉文字可重算结构，不能自动补出含义。'
],({pattern:n,at:i},k,v)=>{
 if(k==='sample')return {pattern:samples[v]}
 if(k==='invert')return {pattern:n^shift(v)}
 if(k!=='act')return
 const peer=(i+3)%6,here=shift(i),there=shift(peer)
 if(!v)return {at:peer}
 if(v===2)return {pattern:Boolean(n&here)===Boolean(n&there)?n:n^here^there}
 return {pattern:n^(v===1?here:v===3?63:63^here)}
})
