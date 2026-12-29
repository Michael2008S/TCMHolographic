import {figure,row,text,compare,light} from './timeAtlasStudyKit.js'
import {aside,edgeRows,labels,notes,waterPosition,waterSelection} from './timeAtlasStudyWaterLines.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {tag,arrow} from './timeAtlasSeminarInquiry.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const kinds=[
 ['接收传递','看饮食怎样被接纳、接着往后传。'],
 ['清浊分路','看同一处怎样分出两个去向。'],
 ['向上转输','从下方向上读，有上送或再升之意。'],
 ['向下传送','从上方向下读，先找下一站。'],
 ['排出体外','这一小段已经读到了出口。'],
 ['布散通行','这部分着重分布和通道。'],
 ['疏泄协助','从气机畅通讲对通道的帮助，不画液体从肝流出。'],
 ['温助运化','用下部的温煦来讲中焦运转，不沿这条线追踪水量。']
]
// The cue describes just this stretch. Nearby stretches can share an end.
const steps=[
 ['一端是摄入的饮食，另一端讲承接与腐熟。',0,1,5],
 ['从接纳饮食的一站，到随后能分出清浊的那一处。',0,5,4],
 ['在两肠之间读带着糟粕的一支，还没到排出口。',1,4,6],
 ['糟粕一路读到最后，水分也可以随之带出。',4,1,5],
 ['在两条岔路里，找通向运化一方的清者。',1,5,7],
 ['中焦把所化的精微送向胸中司呼吸的一方。',2,6,3],
 ['从司呼吸的一方讲到体表排出的水分。',4,1,7],
 ['上部先接入贯通上中下的水道，再谈如何分布。',5,2,4],
 ['贯通上中下的通道继续通往周身。',5,6,4],
 ['这次追问调畅气机的一方，怎样让贯通各处的水道更顺畅。',6,5,7],
 ['从司呼吸的一方向下找，读到下部主水的一方。',3,2,4],
 ['仍在主水与司呼吸两方之间，这次由下部把清者送回上方。',2,3,7],
 ['从下部主水的一方送到能贮存的一方，还没到出口。',3,4,2],
 ['从能暂时贮存的一站，读到小便排出的去向。',4,2,6],
 ['从下部的阳气看中焦水谷运化怎样得到支持。',7,2,6]
]
const meanings=['指摄入的饮食。','在这组关系中负责受纳。','在这里分出清、浊两路。','沿别浊一支读传导。','在糟粕一路收尾。','在中焦转化、上送。','配合宣与肃来读。','这里把两种向外的去路合看。','按通行的职分来读。','表示分布的范围。','从下部的气化、升降来读。','衔接贮存和排出。','在贮排一支收尾。','从疏泄谈对水道的帮助。','补充说明里另谈心阳的作用。']
const groups=[[0,1,2,4],[5,6,7,8],[10,11,12,13],[3,9,14,15]]
const order=groups.flat().flatMap(edge=>[waterSelection(edge),...(edge===6?[waterSelection(edge,1,1)]:[])])
const deck=[...order,...order.slice(0,-1).map(x=>({...x,missing:0}))]
const rank=s=>deck.findIndex(t=>t.edge===s.edge&&t.missing===s.missing&&t.outlet===s.outlet)
const rowId=({edge,outlet})=>edge===aside?21:edge===6&&outlet?7:edgeRows[edge]

function problem(s,c){
 const {edge:e,missing:m,outlet,first,second}=s
 const extra=e===aside,split=e===6
 const [a,b]=extra?[14,14]:c.waterEdges[e]
 const name=i=>i===7?(outlet?'呼气':'汗'):c.waterNodes[i][0]
 const end=extra?14:m?b:a
 const [seed,seed2]=positions(rank(s))
 const [cue,kind,x,y]=extra?['温煦与气化的补充讲解里，除下部的阳气，还提到哪一脏的阳气？']:
   split&&outlet?['从司呼吸的一方讲到吐气时带出的水汽。',4,1,7]:steps[e]
 const options=extra?[10,6]:[...new Set([...(split&&m?[12,4]:[]),(end+2)%14,(end+4)%14,5,6,10])].filter(i=>i!==a&&i!==b)
 const node=i=>[name(i),i===7?(outlet?'由呼出水汽来读。':'从体表排出来读。'):meanings[i]]
 const question=extra?'补出另提的一脏':m?'下一处是哪儿':'从哪一处来'
 const place=ask(question,seed,node(end),node(options[0]),node(options[1]))
 const style=extra?ask('这项怎样标在图上',seed2,['保留旁注','补充讲解可读，主图没有相应的连线。'],['连到脾','不能把另一条温助关系搬来用。'],['连到肺','读到温煦还不足以增加这条边。']):
   ask('这一段重在什么',seed2,kinds[kind],kinds[x],kinds[y])
 const pair=extra?'仅作旁注':name(a)+' → '+name(b)
 const supplement=extra?null:split&&outlet?26:notes[e]
 const explained=extra?'图中没有心阳这条线。':labels[e]?'线旁的关键词是「'+labels[e]+'」。':'这一段只有连线，动词是帮助读图的解释。'
 const focus=extra?'补充的一问':(m?'补去向 · ':'补来处 · ')+name(m?a:b)
 const links=[reading('在原课找这一段',15,waterPosition(e,true)),
   reading(extra?'读补充说明':'核对线旁的字',29,{tab:0,...waterPosition(e,false),outlet,notes:Number(extra)}),
   !extra&&reading('同一段换端补',137,waterSelection(e,1-m,outlet)),
   split&&reading('分读另一出口',137,waterSelection(e,m,1-outlet))]
 const lights=extra?[]:[a,b].map(i=>c.waterNodes[i][4]).map(r=>Number.isInteger(r)?light(r):r).filter(Boolean)
 const rows=[['water',rowId(s),extra?'查补充说明':'查本段 · '+pair]]
 if(!extra)rows.push(['water',supplement,'另看相关讲解'])
 const family=groups.findIndex(g=>g.includes(e))
 return {focus,subject:'水液分路',questions:[place,style],
   controls:row('换一组','family',['起点与岔路','转输与布散','升降与贮排','出口与协助'],family,2)+
     row('换一段','segment',groups[family].map((_,i)=>'卡 '+(i+1)),groups[family].indexOf(e),4)+
     (extra?'':row('遮住哪一端','missing',['补来处','补去向'],m,2))+(split?row('分开看两个出口','outlet',['第一问','第二问'],outlet,2):''),
   instruction:cue+' 先找线索所指的对象，再看这一段讲什么关系。',
   before:'图示只整理传统功能关系。反查时读图的方向保持不变。',
   diagram:done=>{
     const word=done?name(end):place.choices[first]?.[0]||'？'
     const action=done?style.choices[style.correct][0]:style.choices[second]?.[0]||'？'
     const tone=done?mint:blue
     const shape=extra?tag(160,36,word,gold,90,17)+text(160,79,action,tone,15):
       tag(52,34,m?name(a):word,m?gold:tone,88,16)+tag(268,34,m?word:name(b),m?tone:gold,88,16)+
       arrow(104,34,216,34,tone)+text(160,78,action,tone,15)
     return compare('本题线索',cue,done?'核对后':'怎样读',done?explained:'先补对象。方向和作用可以分别判断。')+
       figure((done?'核对后':'我的选择')+'，'+(extra?word:(m?name(a):word)+'到'+(m?word:name(b)))+'，'+action,100,shape)
   },
   after:pair+'。'+(split?'两种出口合在一个图点，讲解分两行。':extra?'不增加通路。':kinds[kind][1])+'不表示真实管道。',
   scene:lights.length?{lights,legend:'只标位置 · 不画真实水流'}:undefined,rows,links,
   cards:extra?['PBRRVJMTN']:['W04'],
   quiz:extra?['若把补充说明收起，图中的主线要删掉几段？',['一段','零段'],1,'补充说明未另画一段。']:
     ['「'+pair+'」在关系图里怎样标？',['有线有关键词','有线无关键词','只有补充说明'],labels[e]?0:1,explained]}
}

export const waterPractice=practice(137,waterSelection(5),problem,(s,k,n)=>{
 let next
 if(k==='nextPair')next=deck[(rank(s)+1)%deck.length]
 else if(k==='missing'||k==='outlet')next=waterSelection(s.edge,k==='missing'?n:s.missing,k==='outlet'?n:s.outlet)
 else{
   const i=groups.findIndex(g=>g.includes(s.edge))
   if(k==='family'&&i!==n)next=waterSelection(groups[n][0])
   if(k==='segment'&&groups[i][n]!==s.edge)next=waterSelection(groups[i][n])
 }
 if(!next||rank(s)===rank(next))return false
 Object.assign(s,next)
})
