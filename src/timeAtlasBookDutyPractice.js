import {body,figure,row,line,text,compare,names} from './timeAtlasStudyKit.js'
import {duties} from './timeAtlasStudyDuties.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// Ordered just like the existing eighteen duties. Cue, contrast, further reading.
const examples=[
 ['想象一个路口。各个方向都要能走通，只看往上走还不够。','关注气机能否调畅，升、降、出、入都要考虑。','PBRSPMHRZ'],
 ['静下来的时候有所储备，活动起来又能调配。这里问血量如何分配。','把储备和按需调配放在一起看。','PBR2RF4RE'],
 ['这张卡借梦中的形象举例，把它与血的濡养放在一起讲。','传统解释借血谈依托，所举的梦境只帮助辨词。','PBR22JCVY'],
 ['脉中已有血，还要问推动它运行的力量从哪里讲。','此处抓住推动血行。血量和通道条件还要另外看。','PBRJNXRXH'],
 ['若干感知和思考活动在这里合讲。抓住统领全局这一层。','这里按主宰精神活动的意思读，统领范围比单一记忆广。','PBR9D75KX'],
 ['从吃进去的水谷讲起，一面要转变，一面要把可用的部分送出去。','水谷要经过转化和输送，可由此继续讲气血的来源。','PBR29Y69F'],
 ['已经谈到血在脉中运行。这次问它如何受到约束，能留在脉中。','重点是约束血的活动范围，化生还得另问。','PBRE6DEZP'],
 ['一件事刚在心里成形，先看怎样起念，再看它能否保留。这里问前一层。','此处取思考中意念初成的角度。','PBRWQUTP8'],
 ['把外来的清气与体内要呼出的浊气对照，本题看呼吸交换。','重点在气的吸入和呼出，也要考虑一身之气。','PBR8JHNPP'],
 ['津液怎样布散？先取向外的一面，再把向下的一面补上。题目要找这对方向。','向上向外和向下向内要配对阅读。','PBRLBAML2'],
 ['这次追问水液通路如何保持通畅。既提到向外布散，也提到下行，重点落在水道。','从宣与肃如何配合看水道的通调。','PBRLX398B'],
 ['从脉的会聚讲起，借气来说明怎样协助另一脏行血。','重点是会聚和协助。还要和直接谈推动的主职区别开来。','PBRZHRV9S'],
 ['把呼吸、血的运行和水道放在一起，找一个概括多项调节的说法。','这里概括协调多项活动的职分，范围大于其中某一项。','PBR5H9M6G'],
 ['拿听到声音或碰到东西时的直接感应举例，着眼于依附形体的一面。','在五神的分法里，借与形体相伴的感应辨认这一项。','PBRQLDNAB'],
 ['把先天所禀和后天所养合起来讲，问什么能被封存以备生长所需。','从封藏的角度读精，先天与后天还可以分开追问。','PBRE8ZXLY'],
 ['从下部的气化谈水液的去留。把留下可用的部分与排出的部分对照。','这里从气化读水液的开合，还要区分膀胱的职分。','PBRRU96JN'],
 ['气已吸入，再从下部追问，如何摄纳以维持呼吸的深度？','这一项从摄纳解释呼吸的配合，图中不画空气下行到脏器。','PBRSQ3YS6'],
 ['一件事从起念到留在心里，本题专问留存、记住这一面。','这里按所记留存来读，另有志向一义。','PBRLDXUY9']
]
const groups=[[3,1,6,11],[8,16,9,0,12],[5,10,15,14],[2,13,4,7,17]]
const themes=['血的分工','气机与调节','水谷与精','形神所藏']
const order=groups.flat()
const echoes=[9,6,13,11,7,6,5,17,16,10,15,3,9,2,1,10,8,7]
const stateFor=i=>({organ:duties[i].organ,role:duties[i].role})
const find=s=>duties.findIndex(d=>d.organ===s.organ&&d.role===s.role)
const who=i=>names[duties[i].organ]

function problem(s,c){
 const index=find(s),family=groups.findIndex(g=>g.includes(index)),group=groups[family]
 const {organ,role,word,id}=duties[index],echo=echoes[index]
 const [hint,,card]=examples[index],other=group.filter(i=>i!==index&&i!==echo)
 const [z,w]=positions(order.indexOf(index))
 const options=[...new Set(group.map(i=>duties[i].organ))].filter(i=>i!==organ)
 const explain=i=>[names[i],'本组从'+names[i]+'讲的是'+group.filter(j=>duties[j].organ===i).map(j=>'「'+duties[j].word+'」').join('、')+'。']
 const [a,b]=options
 const place=ask('从哪一脏讲',z,[who(index),'在这组讲解里，用它来谈「'+word+'」。'],explain(a),explain(b))
 const name=i=>[duties[i].word,examples[i][1]]
 const job=ask('具体问哪一项',w,name(index),name(echo),name(other[0]))
 const follow=ask('换一句，这次问哪项职分？'+examples[echo][0],z+w,name(echo),name(index),name(other[0]))
 const blood=c.blood.findIndex(r=>r[4]===organ&&r[5]===role)
 const mind=family===3
 return {focus:themes[family]+' · 线索 '+(group.indexOf(index)+1),subject:themes[family],questions:[place,job],
   controls:row('换一组','family',themes,family,2)+row('同组换一句','example',group.map((_,i)=>'卡 '+(i+1)),group.indexOf(index),group.length),
   instruction:hint+' 先找主语，再核对题目强调的动作。',
   before:'两处分别判断。同一脏可以有不止一项职分。',
   diagram:done=>{
     const left=done?who(index):place.choices[s.first]?.[0]||'？'
     const right=done?word:job.choices[s.second]?.[0]||'？'
     const shape=text(67,15,'从谁讲',gold)+text(223,15,'问什么',blue)+line(109,52,150,52,mint)+
       tag(67,52,left,gold,84,17)+tag(223,52,right,mint,146,16)
     return compare('本题线索',hint,done?'辨词要点':'怎样读',done?examples[index][1]:'线索重在什么动作？找出主语后，仍要单独看动作。')+
       figure((done?'核对后':'我的选择')+'，'+left+'与'+right,86,shape)
   },
   after:who(index)+' · '+word+'。'+(mind?'五神是传统归类，不在人体上定位精神活动。':'图中只标脏器作参照，不表示这一职分的实际范围。'),
   scene:mind?undefined:body(organ),
   rows:[['roles',index,'总览 · '+word],['Z'+(organ+1),role,'本脏各职 · '+who(index)],[id,0,'细读 · '+word]],
   cards:[card],
   links:[reading('回到'+who(index)+'的主职',13,{organ,role,part:0}),
     reading('换成容易混淆的职分',136,stateFor(echo)),
     blood>=0&&reading('从血再辨动词',47,{tab:0,job:blood}),mind&&reading('对看五神',16,{tab:2,cell:organ})],
   quiz:[follow.label,follow.choices.map(t=>t[0]),follow.correct,who(echo)+' · '+duties[echo].word+'。'+examples[echo][1]]}
}
export const dutyPractice=practice(136,stateFor(3),problem,(s,k,n)=>{
 const i=find(s),which=groups.findIndex(g=>g.includes(i))
 let j
 if(k==='family'&&n!==which)j=groups[n][0]
 if(k==='example')j=groups[which][n]
 if(k==='nextPair')j=order[(order.indexOf(i)+1)%order.length]
 if(j==null||j===i)return false
 Object.assign(s,stateFor(j))
})
