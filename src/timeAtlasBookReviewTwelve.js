import {reviewCourse} from './timeAtlasBookTeacherReview.js'

const topics=['精义','脾升','点签','脉位','制约','配伍']
const prompts=[
 ['所问范围','字的长短','左右位置','先问这次谈的是范围、来路还是相资。'],
 ['给出的条件','图的颜色','记录早晚','助升要把具体条件与所问的一项对齐。'],
 ['点的归属','人体左右','字数','先认表里那条经，再查这一点确切的名称。'],
 ['完整列位','登记次序','词的长短','手别、位置和层次都要比。'],
 ['制约的分寸','画的大小','填满格数','先留住原方向，再看有没有超过限度。'],
 ['两端关系','整体主职','画面朝向','谁帮助谁，谁的作用受限，各自从哪一端说？']
]
function example({topic:t,item:j,card:h},c){
 const k=(t+h+2*j)%3,hide=k===1,other=k===2
 function row(left,right,opposite,facts,claim,note,home,basis,rows,cause=0){
   return {left,right:other?opposite:right,hide,labels:['待核对象','另给条件'],claim,facts,verdict:k,cause,
     words:['符合所问','还缺说明','条件不符'],note,home,basis,rows}
 }
 if(t===6){
   const [a,b,d,e]=[['精的广义','多类精微','只谈繁衍','范围不只一义。'],['先天来路','父母所禀','水谷所化','先天与后天的来路各有条件。'],['后天充养','补养先天','先天助化','两向相资仍须区分方向。']][j]
   return row(a,b,d,'先读左栏的所问','右栏能说明左栏这一项。',e,
     [{sense:other?1:hide?2:0},{origin:other?1:hide?2:0},{mask:hide?0:other?1:2}][j],['PBR6F7AFQ',[['PBRZEAMMB','BRD6KUSD'],'PBRGJUEVV','PBRU55K5T'][j]],['jing.4 相资'])
 }
 if(t===7){
   const list=['温煦','肝的升发','免于湿困']
   return row(['温助','助升','避开妨碍'][j],list[j],list[(j+1)%3],'脾升分问三种条件','右栏正好说明这一项。',
    '温助、向上相助和避开妨碍分别核对。',{ask:j,mask:hide?7^(1<<j):7},['PBRMWJBMV','PBRHHMEMT'],['R11.1 脾升','R11.2 肝升'])
 }
 if(t===8){
   const index=[0,3,4][j],p=[4,2,4][j]
   return row(c.short[index],c.shuRows[index].points[p].name,c.shuRows[index+1].points[p].name,'只核本经这一点','点签属于所列的经。',
     '换侧不换经，换到另一经的同一列也不能并作本经。',{channel:index,source:index,position:j,mask:hide?1:3,mixed:Number(other)},
     [['PBRDFJGFD','BRPY2MCQ'],'PBRDN85XR'],['Q08.1 阴经表头'],2)
 }
 if(t===9){
   const positions=['左关中','右关中','左寸浮'],keys=[4,13,0],next=(j+1)%3
   return row(positions[j],positions[j],positions[next],'两张观察卡，各记手、部、层','两次观察在同一格。',
     '手别、寸关尺、浮中沉三个字段逐一对齐。',{aW:keys[j],bW:keys[other?next:j],omit:hide?1:0},
     ['PBRSG6DMH','PBRF9AKHZ'],['Q11.4 切诊用词'],2)
 }
 if(t===10){
   const a='木火土'[j],b='土金水'[j]
   return row(a+'制'+b,'分寸如常','超出分寸','以通常方向制约','这则设定仍在一般相克的范围内。',
     '同方向的制约也要分别核实是否过强。',{start:j,degree:[0,2,1][k]},['PARWTYG69','PARQFLBFZ'],['R40.2 说明范围'])
 }
 const labels=['相须','相使','相畏'],phrases=['同向互助','乙帮助甲','甲受到乙制约']
 return row(labels[j],phrases[j],phrases[(j+1)%3],'匿名设定 · 从甲说','两端关系符合所列术语。',
   '这里只认两端关系。主辅与互助要分开，从受制一边说也不自动改动全组角色。',
   {event:(other?(j+1)%3:j)+1,speaker:0},['PBRVJ87CM','PBRXNCLH3'],['R32.0 所给记录','R33.2 外推限制'],1)
}

export const reviewTwelve=reviewCourse(257,topics,prompts,example)
