import {organs} from './relations.js'
import {names,body,figure,row,text,line,compare} from './timeAtlasStudyKit.js'
import {duties} from './timeAtlasStudyDuties.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {evidenceLesson,judge} from './timeAtlasSeminarEvidence.js'

const local=['看形','看用','看藏传']
const labels=['取阴','取阳','暂不定']
function judgment(prompt,seed,shown,yang,why){
 return judge(prompt,seed,[
   [labels[0],shown&&!yang?why:'未给出能从这一面取阴的完整比较。'],
   [labels[1],shown&&yang?why:'这一格缺少能从这一面取阳的依据。'],
   [labels[2],shown?'对象、所问和参照都在，先按这一层比较。':'只有名称，不能套另一格的比较结果。']],shown?Number(yang):2)
}
function problem({organ:o,place,axis,one,two}){
 const name=names[o],other=[3,4,3,2,1][o],higher=o===1||o===3
 const duty=duties.findIndex(t=>t.organ===o),role=duties[duty].word
 const upper=place?[name+'居'+(higher?'上':'下'),names[other]+'在'+(higher?'下':'上'),higher,'只在这一对上下位置中，上取阳，下取阴。']:
   [name+'在内','体表在外',false,'与体表相较，内在这一面取阴。']
 const lower=[
   [name+'之形',role+'之用',false,'把形体和作用相对，形体这一面取阴。'],
   [role+'之用',name+'之形',true,'此问取活动的一面，和形体对看时取阳。'],
   [name+'属脏',organs[o][2]+'属腑',false,'用藏与传来分，脏取藏的一面。这里不讨论脏的某一动作。']
 ][axis]
 const q1=judgment('甲 · '+name+'按这一位置怎么读？',o+place,one,upper[2],upper[3])
 const q2=judgment('乙 · 此处取'+name+'的哪一面？',o*2+axis,two,lower[2],lower[3])
 const layers=[place?'全身 · 上下':'全身 · 内外',axis===2?'脏腑 · 藏传':'一脏 · 形用']
 return {focus:name+' · 两个参照',subject:name+'的比较',scene:body(o),questions:[q1,q2],
   controls:row('锁定对象','organ',names,o,5)+row('甲 · 所在','place',['内与外','上与下'],place,2)+
     row('乙 · 换轴','axis',local,axis),
   diagram:done=>{
     let art=line(7,117,313,117,ink),pins=[]
     for(const [j,[a,b,yang]]of [upper,lower].entries()){
       const y=20+117*j,on=j?two:one,tone=on?j?blue:mint:ink
       art+=text(78,y,'甲乙'[j]+' · '+layers[j],tone)+tag(75,y+35,on?a:name,tone,138)+
         text(160,y+35,on?'比':'·',gold)+tag(245,y+35,on?b:'参照空缺',tone,138)
       if(done)art+=text(258,y,labels[on?Number(yang):2],gold)
       pins.push([160,y+79,j?'two':'one',1-on,(on?'撤去':'补回')+'甲乙'[j]+'参照',!!on,133,tone])
     }
     const summary=[upper,lower].map(([a,b],i)=>(i?two:one)?a+'对'+b:'只见'+name)
     return figure('甲'+summary[0]+'。乙'+summary[1],240,art,pins)+compare('甲 · '+layers[0],summary[0],'乙 · '+layers[1],summary[1])
   },
   instruction:'每格判断左项。只剩脏名时，先等比较对象补齐。上下、内外只读全身位置，形与用只就当前一脏而言。',
   before:'点图中参照钮，另一栏的比较保持原样。核对后可带着脏名回到原课。',
   after:'人体只提示脏位，图上两条分类各有范围。即使两项同时取阴，也不能据此说两项同义。',
   sources:[['PARZKXVEH','AR8XHZNL'],['PBRBX27Y8','BR4KG8RY'],['PAR5PSYLF','ARPFVG8E'],axis===2?['PAR5PSYLF','ARD6STUB']:['PAR5PSYLF','ART3VU9Z']],
   witnesses:[['roles',duty,'回看 · '+name+role],...(place?['Q23.3 另读整体与局部']:[])],
   links:[reading('查看'+name+'的职分',13,{organ:o,part:0,role:0}),reading('分类和等同',o===4?103:78,o===4?{role:1}:{axis:3}),
     reading('同一脏换参照',154,{organ:o,place,one,axis:(axis+1)%3,two:1})],
   quiz:['两个词在各自格里都取阴，能否直接互换？',['可以互换','仍需辨义','只看脏名'],1,'归到同一侧只保留了一个比较结果，还要看各自所指。']}
}

export const relativeYin=evidenceLesson(154,{organ:1,place:0,axis:0,one:1,two:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.organ=(s.organ+1)%5;s.axis=(s.axis+1)%3;s.place=1-s.place;s.one=1;s.two=1;return}
 if(k==='organ'){s.organ=n;return}
 if(k==='axis'||k==='place'||k==='one'||k==='two'){s[k]=n;return k==='one'||k==='place'?'first':'second'}
 return false
},'医理辨据',[
 '按传统阴阳相对分类，由观络设计上下两格。',
 '甲比较位置，乙比较形用或藏传。',
 '同一格中须给出比较双方和分法。',
 '撤去参照，保留脏名和另一格的原判断。'
])
