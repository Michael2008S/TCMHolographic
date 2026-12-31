import {row,figure,line,text,compare,circle} from './timeAtlasStudyKit.js'
import {reading,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson,judge} from './timeAtlasSeminarEvidence.js'

const origins=[
 ['甲 · 气','元气未分','分化','这一读法把太虚解作气还未分化时的情形，起头已承认气。'],
 ['乙 · 无','从无起说','有的出现','另一种讲法从无说到有。即便借太虚说明起点，也要另辨它在这里的意思。']
]
// The short examples below are independent of the two origin accounts.
const cases=[
 ['出入','气','给气标出里外两向，问这对箭头说什么。','运动方向','这里只标出入。升降可用另一对方向来读。','形质改变','出入的方向没有说明前后变成什么。','里','外',['PARAZBFGC'],'qi.3 气机的四向'],
 ['聚散','聚','从散到聚，用来说明由无形到有形。','状态变化','这里用疏密对读状态，还没有提出分组标准。','气的类别','聚散本身不足以把营卫分类。','散','聚',[['PAR49W9TV','ARTW9BGC'],'PARAZBFGC'],'qi.1 气的两面'],
 ['生成','化','课堂用气参与血的生成举例，问两端的关系。','气化解释','从变化两端来读，和推动血行分开。','运行方向','生成和运行是两个问题。','气','血',[['PARAZBFGC','ARRY5W9Y'],['PARY84GGE','ARSYPBZF']],'qi.4 气化的两端'],
 ['用字','炁','本例把先天一栏记作炁，后天一栏记作气。问这一对写法能说明什么。','本例约定','在特意对举的语境中才按这套用字分辨。','处处同义','这张卡特意分用两个字，不能忽略它的说明。','炁','气',[['PAR2SHJC6','ARCW4P32']],'substances.0 另看气的分类'],
 ['营卫','气','将营气与卫气按所行的脉内外并列，问这一排在做什么。','依条件分类','所行位置提供了比较标准。切换起源解释不改这两格。','说明本原','两行是对人体之气分项。','营气','卫气',[['PAR49W9TV','ARLHLA5N'],['PAR2WNVL2','ARMAWJKU']],'qi.7 比较诸气来路'],
 ['形质','形','按气、形、质逐层讲解。到形这一层，问新增了什么。','可辨轮廓','形用来讲可辨的样子，质的一层再问构成。','测得成分','传统分层的用字不能直接提供测量结果。','气 · 形','质',[['PAR5ZKGQG','ARU2ATQ5'],['PBRXGMZL2','BRCEL7JZ']],'qi.1 气的两面'],
 ['象理','象','从枝梢的外观选出向上之势，再用这点解释别的关系。问最后一步。','取象推演','枝形、走势和所作的解释可以分开核对。','直接观察','拿它说明另一对象已经跨出可见的枝梢。','枝梢','借以说明',[['PBRTMAHJ4','BRC5UW3D'],'PBRXGMZL2','PBREJ76DM'],'Q14.0 对读变化的解释'],
 ['法则','道','归纳多次观察到的前后差别，概括变化的共同方式。这里只问这种用法。','概括规律','只在这些条件内归纳共性。谈本原时，所问另有一层。','指定本原','这里先给反复出现的变化，再作概括。','多次比较','共同点',['PARR92Z8Q','PAR2WNVL2',['PARHBPYGP','ARQTDGFS']],'Q14.0 从变化谈起']
]
function problem({origin:o,expanded:show,term:i,given:g}){
 const [title,word,prompt,yes,note,no,wrong,left,right,refs,teacher]=cases[i]
 const premise=origins[o]
 const first=judge('上图选中的一说怎样起头？',0,[
   ['以气为本',o===0?'甲把气当作前提，不用这张图验证它。':'未见甲的起点，不能借用甲的预设。'],
   ['由无谈有',o===1?'乙要解释从无到有这一层。':'这一答法需要采用乙的起点。'],
   ['暂不确定',premise?'起点在上图已标明。':'两条起点都已拿掉，共同问题不足以反推所取的是哪一说。']],o)
 const blank=['暂不分',g?'下例已经给了用法。':i===3?'落单的字形没有给出先后天的分法。':'只余一个词，缺少说明它在做什么的语境。']
 const second=ask('下例的「'+word+'」在这里怎么读？',i*2+g,g?[yes,note]:blank,
   g?blank:[yes,'这要等语境明确后才能选。'],[no,g?wrong:'一个词不能确定这一层。'])
 const links=[reading('回到气的层次',28,i===2?{tab:1,form:0}:{tab:0,term:i===0?3:i===4?5:0}),
   reading('营与卫各往何处',139,{sourceNo:3,extra:i===4?4:3})]
 if(i===6)links.unshift(reading('从枝条再看疏泄',151,{edge:2}))
 return {focus:'气 · '+title+'怎么读',subject:'前提与问法',questions:[first,second],links,
   controls:row('上图 · 选一说','origin',['甲','乙','撤去起点'],o)+row('解释过程','expanded',['折叠','展开'],show,2)+
    row('下图 · 换词','term',cases.map(a=>a[0]),i,4)+row('谈话条件','given',['只留单字','读完整例'],g,2),
   diagram:()=>{
     const pins=[]
     let art=text(58,14,'所取起点',gold)+text(165,14,'解释环节',blue)+text(273,14,'共同问题',mint)
     for(const [j,entry] of origins.entries()){
       const y=56+52*j,tone=j===o?gold:ink
       if(!premise){art+=text(58,y,'已撤下',ink);continue}
       pins.push([58,y,'lane',j,entry[1],j===o,105,tone])
       art+=line(111,y,119,y,tone)+line(211,y,233,82,tone)+tag(165,y,show?entry[2]:'···',tone,92)
     }
     art+=tag(274,82,'万物由来',mint,81)+line(6,142,314,142,ink)
     if(g){
       art+=tag(65,181,left,blue,104)+tag(255,181,right,blue,104)
       if(i===0||i===1||i===2){
         art+=line(117,181,130,181,mint,2)+line(190,181,203,181,mint,2)+line(203,181,193,175,mint,2)+line(203,181,193,187,mint,2)
         if(!i)art+=line(117,181,127,175,mint,2)+line(117,181,127,187,mint,2)
       }else art+=circle(124,181,2,gold)+circle(196,181,2,gold)
     }
     pins.push([160,181,'toggleExample',0,word,null,60,gold])
     return figure('传统解释。'+(premise?premise[1]+(show?'，'+premise[2]:''):'起点空缺')+'。另看'+word,211,art,pins)+
       compare('上 · 由来',premise?(show?premise[3]:'选择「展开」可看中间解释。'):'只保留共同问题。','下 · 词义',g?prompt:'只见「'+word+'」。点击图中的字可补回例句。')
   },
   before:'上图两说并列。点下图的字收放语境。两层分别作答。',
   instruction:'起源解释、运行与分类各问一件事。先看上图用哪一说，再问下例中的字眼在做什么。',
   after:'共同的问题容得下不同前提。图里的分层只为阅读传统解释，不代表测量结果。',
   sources:[['PARCBAMXM','ARMYZCAQ'],...(premise?[o?['PARNNLL3C','ARFVU5VW']:['PARNNLL3C','AR42JRV7'],['PARQ6FWND','ARJBZCPG'],...(show?['PARY84GGE']:[])]:[]),...refs],
   witnesses:['qi.0 哲学层面的气',teacher],
   quiz:['切换上图的起点，会直接改写下图的营卫分类吗？',['会','不会','只改卫气'],1,'营卫分类还要看分类依据，两说讨论的是由来。']}
}

export const qiQuestions=evidenceLesson(153,{origin:0,expanded:0,term:0,given:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.origin=(s.origin+1)%3;s.term=(s.term+1)%cases.length;s.given=1;return}
 if(k==='toggleExample'){s.given=1-s.given;return 'second'}
 if(k==='lane'){if(s.origin===n)return false;s.origin=n;return 'first'}
 if(k==='expanded'){s.expanded=n;return false}
 if(k==='origin'||k==='term'||k==='given'){s[k]=n;return k==='origin'?'first':'second'}
 return false
},'医理辨据',[
 '上图分列两种传统观点，下图是观络编写的用词例。',
 '生成层次是概念解释，词例只说明所给语境。',
 '上图需要一项前提，下图需要完整用法。',
 '撤去起点或语境，只把对应的一问留待补充。'
])
