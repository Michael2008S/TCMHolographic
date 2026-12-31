import {subjectRoutes,whichSubject} from './timeAtlasReadingSubjects.js'
// Only exact, editorial prompts appear on the reading desk. The teacher
// still resolves the original request and applies every safety check.
export const readingKinds=['概念','观察','取义','题内位置']
export const readingPaths=[
 {words:['气','气机','气的几种意思','怎样理解气机'],steps:[
  ['哪一类气','查诸气如何分组',14,{tab:0}],
  ['升降与出入','找动作的两端',153,{term:0}],
  ['切换归类的轴','换一项归类标准来谈气',103,{tab:0}],
  ['气机换前提','进到撤下上下文的题目',153,{term:0,given:0}]]},
 {words:['神','元神','识神','神的不同意思','元神有哪几种说法'],steps:[
  ['形神词义','先查元神与识神的不同说法',16,{tab:1}],
  ['望诊中的神','辨认记录里观察的对象',23,{tab:0,method:0}],
  ['学术借喻','借一个词谈思考的方法',163,{entry:0,angle:1}],
  ['元神换语境','回到只留词面的题目',163,{entry:1,missing:1}]]},
 {words:['水','水液','水的几种读法','水液去向'],steps:[
  ['水液分路','查传统水液图的整体分工',15,{}],
  ['水液的去处','看一段现成的去向记录',160,{edge:10}],
  ['水火取义','借三画讨论心肾的比方',181,{node:10,mode:3,organ:1,lens:1}],
  ['水象与实测','打开询问测量条件的一步',185,{topic:1,aim:2}]]},
 {words:['证','证象','症与证','症和证的区别'],steps:[
  ['病证症机','先分清概念层次',40,{tab:0}],
  ['单次记录','只核对眼前的表现',167,{window:0}],
  ['合看材料','把两张记录合起来解释',165,{level:1}],
  ['一项抵触','回到有反例的第二栏',165,{level:1,right:2}]]},
 {words:['取象','取象法','取象比类','怎样找取象线索'],steps:[
  ['取象线索','先看分类用的几种线索',26,{}],
  ['记录特点','看一张材料卡的特点',144,{slip:2}],
  ['形与义','讨论从形质可以借什么',177,{task:2}],
  ['一例多据','打开能撤掉一条依据的练习',151,{caseNo:0}]]},
 {words:['卫气营血','卫气营血分层','分层与先后'],steps:[
  ['分层名称','先查这套词表怎样分层',40,{tab:1,frame:1}],
  ['两张记录','只对着两张卡看时间',148,{left:6,right:7,record:1}],
  ['分段的理由','另问为什么可以说有阶段改变',166,{frame:1,lens:2}],
  ['中段未记','回到缺一张记录的题内',166,{frame:1,event:1}]]},
 {words:['肾','肾的职分','肾与水象'],steps:[
  ['肾的职分','先查肾有哪几项职分',13,{organ:4,part:0,role:0}],
  ['分后去向','核对入贮这一段的连接',160,{edge:12}],
  ['心肾之喻','把两种传统解释并排读',157,{pair:0,lens:1}],
  ['摄纳与封藏','回到只给名称的一签',161,{job:2,card:0}]]},
 {words:['五行','五行归类','五行互藏','肺配哪一行'],steps:[
  ['五行归类表','查同一行容纳哪些对象',20,{tab:2}],
  ['肺的职分','确认传统功能的描述',13,{organ:3,part:0,role:0}],
  ['金中之火','解释为什么会有不同的归类',20,{tab:0,organ:3,inner:1}],
  ['肺内再分','回到按肺的职分再分一层的练习',176,{mode:0,organ:3,inner:1}]]},
 {words:['时令','节气','分期','如何分段'],steps:[
  ['分期标准','先查一个时点可以有几种分法',178,{}],
  ['前后记录','检查四个时点记录了什么',167,{window:3}],
  ['时序作比','讨论时间顺序能否借给另一种变化',166,{lens:3}],
  ['交节前一刻','打开边界以前一分钟的题目',178,{edge:0}]]}
]
// Keep the original nine-way lesson intact. The desk also has two terms
// for which the supporting questions belong to a later lesson.
export const deskPaths=[...readingPaths,
 {words:['肺','肺的职分','肺主治节'],steps:[
  ['肺的职分','查肺的治节如何解释',13,{organ:3,part:0,role:4}],
  ['前后两条','只核呼吸记录中的时点',187,{frame:0,aim:0,sheet:0}],
  ['节律之喻','辨认比较先后所借的意思',187,{frame:0,aim:1,note:1}],
  ['撤去职分签','回到肺的职分依据缺席的一题',187,{frame:1,duty:0}]]},
 {words:['经水','十二经水','经水与经脉'],steps:[
  ['外合经水','查何谓经脉的外合',19,{tab:2,channel:0}],
  ['逐经看表','核一行中登记的水名',37,{tab:1,channel:0,readRing:1}],
  ['水字取义','把名称里借水为喻的意思另读',198,{topic:4,mode:1,atlas:0}],
  ['只留水字','回到没有外合说明的那道题',198,{topic:0,given:0,atlas:0}]]}
]
export const deskPractice=[9,3,0,10]
const paths=new Map(deskPaths.flatMap((row,i)=>row.words.map(term=>[term,i])))
export const wordPath=term=>paths.get(term)
export function studyIntent(index,kind){
 const [label,prompt,version,selection]=deskPaths[index].steps[kind]
 return {mode:7,label,prompt,version,selection}
}

// Extra questions are exact and separate from the original word practice.
export function deskTerm(word){
 const k=whichSubject(word)
 return k==null?wordPath(word):deskPaths.length+k
}
export function deskChoices(index){
 const subject=index-deskPaths.length
 const [label,items]=subjectRoutes[subject]||[]
 return {label:label??deskPaths[index]?.words[0],base:label?wordPath(label):index,subject,items}
}
