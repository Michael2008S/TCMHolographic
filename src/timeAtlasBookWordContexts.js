import {body,figure,row,text,line,compare} from './timeAtlasStudyKit.js'
import {reading,gold,mint,ink} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson,judge} from './timeAtlasSeminarEvidence.js'

const tiles=[
 ['肺','关注向外宣达与水液的布行。','宣达水液','从肺的宣达看寒束的解释。','PARAE7NKF','F10.0 宣发与肃降',3],
 ['胃','关注接收并初步消化饮食。','受纳腐熟','这里借胃接受和消化饮食的职分说明寒的影响。',['PARAE7NKF','AR8N783P'],'stomach.0 胃的职分'],
 ['肝脉','关注寒凝时脉中气血的通行。','脉中通行','限定在肝脉，别把上一格的胃职带进来。',['PARAE7NKF','ARJRJNZ8'],'R12.3 肝脉的寒凝'],
 ['胞宫','只问局部气血因寒而运行不畅。','局部血行','本格强调气血在这个部位怎样运行。',['PARAE7NKF','ARYQHM6P'],'R28.2 类推须查条件'],
 ['心','讨论失于濡养时神能否安定。','心神安定','心这一格讨论神怎样得到涵养。',['PARQ673BD','ARXRSCZK'],'F05.0 心与神',1],
 ['肺','关注津液能否保持呼吸所需的润泽。','肺的濡润','这里把阴不足和润养作用联系起来。',['PARQ673BD','AR45SEJQ'],'F09.0 旁看肺气',3],
 ['肾','从精与阴液看滋养及制约的关系。','精与阴液','这里讨论肾精和阴液这一层。',['PARQ673BD','ARK9L2D6'],'Q18.0 比较关系所缺',4],
 ['肝','看筋、目所受的滋养，并顾及对上升之势的制约。','筋目涵养','本例取涵养筋目这一面，不据此推断实际病情。',['PARQ673BD','ARY7GGBV'],'F02.3 血的涵养',0]
]
const extras=[
 ['同词','比较这一排，哪些话仍说得通？'],
 ['一句口语','有人在课堂例句里只说「有些上火」。'],
 ['并列解释','黑板上并列实热、阴不足和阳浮三种解释，没有进一步资料。']
]
function common(y,e){
 const bad=['确定证型','词语甚至不能替代观察，更不能替人下结论。']
 if(e)return ask('旁题 · 热感用语能保留到哪一步？',e,
   e===1?['先问语境','先问这句话实际描述的现象和出现条件。']:['多解待查','课堂列出几个可能的解释，仍缺区分依据。'],
   e===1?['只指实热','单凭口语无法选择这一说。']:['只剩阴虚','没有材料排除其余解释。'],bad)
 return ask('同排还能比较哪一层？',y+1,
   y?['阴分不足','这是共用的传统术语，不指向同一职分。']:['寒的影响','这里共用的是讨论寒的角度，不能替几格指定相同病因。'],
   ['同一部位','同一个词可以放在不同部位去读。'],bad)
}
function problem({tile:t,missing:m,extra:e}){
 const y=Number(t>=4),name=y?'阴虚':'寒',r=tiles[t],object=!(m&1),detail=!(m&2),full=m===0
 const f=t%4,alt=tiles[y*4+(f+1)%4]
 const limit=m&&judge('本格还缺哪项限定？',y,[
   ['问对象',m===1?'有一段职分说明，对象却没明说。':m===2?'对象已列，缺少的恰是职分。':'还缺职分这一项。'],
   ['问职分',m===2?'只能指明对象，还不知道具体谈哪一面。':m===1?'职分已给，仍须指明对象。':'还须确认在谈谁。'],
   ['两项都缺',m===3?'只留术语，对象和职分都待补。':'已经提供了一项，不能一并抹去。']],m-1)
 const second=full?ask('本格着重说什么？',2*t,
    [r[2],r[3]],[alt[2],'这是同排另一格的线索。'],['只有词名','本格同时给了对象和职分。']):limit
 const witnesses=full?[r[5]]:['R32.3 所给材料够不够']
 if(e&&t!==3)witnesses.push('R28.2 检查推断条件')
 const links=[reading('换问用词范围',90,{tab:2,scope:2})]
 if(y)links.unshift(reading('阴虚的四种措辞',103,{tab:1,group:0,form:[1,3,0,2][f]}))
 else if(t===2&&full)links.unshift(reading('再看肝脉一例',27,{tab:1,caseNo:2}))
 else links.unshift(reading('寒与虚分栏辨',142,{term:4,axis:2}))
 return {focus:name+' · '+(object?r[0]:'未指对象'),subject:'术语的范围',questions:[common(y,e),second],
   controls:row('本格材料','missing',['给两项','缺对象','缺职分','只留词'],m,4)+row('第一问','extra',extras.map(x=>x[0]),e),
   diagram:()=>{
     const pins=[]
     let art=line(10,84,310,84,ink)
     for(let j=0;j<2;j++){
       const tone=j?mint:gold
       art+=text(160,15+j*84,j?'阴虚 · 四脏':'寒 · 四处',tone)
       for(let i=0;i<4;i++){
         const k=j*4+i
         pins.push([40+i*80,53+j*84,'tile',k,object?tiles[k][0]:'第'+'一二三四'[i]+'格',k===t,73,tone])
       }
     }
     const head=name+' · '+(object?r[0]:'对象空缺')
     return figure('两排术语，选中'+head,166,art,pins)+compare('第一问 · '+extras[e][0],extras[e][1],head,detail?r[1]:'尚未说明讨论哪一项职分。')
   },
   instruction:'只核对题内明确写出的条件。即便从词语猜到了可能的对象，也要标明缺项。旁题的热感说法单独阅读。',
   before:'同一排内换对象，或换一排再读。遮住资料，看看还剩什么可以判断。',
   after:'同一术语保留的只是讨论方向。'+(full?r[3]:'回查材料供补读，不用来填本题的空格。')+'这些课堂例子不能用于自我辨证。',
   scene:full&&r[6]!=null?body(r[6]):undefined,witnesses,sources:[r[4],...(y?['PARQ673BD']:[]),...(e?[e===1?['PARVH7JKU','ARZT532G']:['PARVH7JKU','ARYKSQ9R']]:[])],
   links:[...links,reading(full?'同时遮住两项':'补齐本格限定',155,{tile:t,extra:e,missing:full?3:0})],
   quiz:['两处都写「'+name+'」，能否共用一条职分说明？',['直接照搬','逐格核对','据此诊断'],1,'先看对象与所问，术语相同没有交代其他条件。']}
}

export const wordContexts=evidenceLesson(155,{tile:0,missing:0,extra:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.tile=(s.tile+1)%8;s.missing=(s.missing+1)%4;s.extra=(s.extra+1)%3;return}
 if(k==='tile'){
   const old=s.tile;s.tile=n
   if(s.extra||(old<4)===(n<4))return 'second'
   return
 }
 if(k==='missing'||k==='extra'){s[k]=n;return k==='missing'?'second':'first'}
 return false
},'医理辨据',[
 '沿用传统术语，热感旁题为课堂设例。',
 '并排阅读同词在不同对象上的解释。',
 '核对所在一格的对象与职分，不借邻格填空。',
 '指出未列哪一项，口语不直接换成证名。'
])
