import {row,figure,text,body,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,arrow,tag,ledger,sources,on} from './timeAtlasSeminarInquiry.js'

const terms=['化赤','温煦','推动','生新']
const parts=['血色','脾的化生','血行','去旧与生新']
const subject=['心阳','心阳','心气','行血']
const notes=[
 '传统讲法用心阳说明血色何以为赤。没有提供生成快慢的资料。',
 '从温助去讲脾如何参与化生。这里要找的是协作关系。',
 '用心气解释血在脉中运行。要核对推动这一笔，不能借温助一笔顶替。',
 '由行血再谈去旧和生新，是在前一层意思上作的引申。'
]
function verbs({predicate:i,mask:b,proof:k},c){
 const records=c.bookLessons.get('blood').rows
 const exists=on(b,i),found=k===i
 const relations=[10,11,0,12].map(j=>records[j].bids[0])
 const lines=terms.map((t,j)=>{
  const y=28+54*j,seen=on(b,j),tone=j===i?gold:mint
  return tag(46,y,subject[j],tone,76)+text(138,y,seen?t:'暂缺',seen?tone:blue)+
   (seen?arrow(174,y,198,y,tone):'')+tag(258,y,parts[j],tone,108)
 }).join('')
 const why=exists?(found?notes[i]:'请重新配对。'+terms[i]+'要查的是'+parts[i]+'。'):'只有题目的两端，连接的理由暂时未列。'
 return {title:subject[i]+' · '+terms[i],controls:row('固定问题','predicate',terms,i,4)+sources('逐条撤去关系依据',b,terms)+
   row('试配所据的对象','proof',[...parts,'未配'],k,2),
  plot:figure('传统解释。相同主语的两条线也可独立撤去',220,lines),
  scene:i===1?body(1,2):body(1),bids:[...relations.filter((_,j)=>on(b,j)),records[0].bids[1]].join(' '),
  bodyText:'同一个名词可以带出不同的问题。'+(exists?notes[i]:'已收起这条解释，其余各行仍按各自的开关读取。'),
  caption:'仅为传统关系示意，箭头不表示速率。',contrast:'血色、生成和运行的说明不能互相换算，也不能从图读出现代检验指标。',
  quiz:['本次配对怎样处理？',['保留','重选对象','待补依据'],exists?(found?0:1):2,why],
  wrong:{0:'要同时核对中间的动词和右侧对象。'+why,2:'先找这一行的箭头。'+why},
  links:[reading('再看五项分工',47,{job:i===1?4:0}),reading('精、髓、血另读',78,{tab:1})]}
}

function overlap({aspect:a,include:i,extra:e}){
 const choices=['约束','贮藏调节','都能互换']
 const note=a===1?'按需贮调仍须读肝。':a===2?'局部交叠不能推成处处同义。':i?'肝的这一种展开也谈约束，两处在这一点相遇。':'只留下贮调的读法时，本栏的约束来自脾统。'
 return {title:'统与藏 · '+choices[a],scene:body(2,0),
  controls:row('核对哪一句','aspect',choices,a,3)+row('肝藏的读法','include',['先看贮调','再看约束'],i,2)+row('脾统的解释','extra',['固摄','另看取象'],e,2),
  plot:figure('脾统接约束，肝藏接贮调。交集随所选读法改变。',168,
   tag(55,38,'脾统',gold,90)+tag(55,128,'肝藏',mint,90)+tag(258,38,'约束',gold,98)+tag(258,128,'贮调',mint,98)+
   arrow(105,38,203,38,gold)+arrow(105,128,203,128,mint)+(i?arrow(105,119,203,48,mint):''))+
   compare('脾统',e?'借土与水、升举来解释':'以脾气固摄来说明','肝藏',i?'还可讨论约束':'本次只看贮调'),
  caption:'只在具体职分上比较重合。',bids:(e?'BRCNUDL2':'BRE6DEZP')+' BRV6V5WH BRWCYHBQ'+(i?' BR2RF4RE':''),
  bodyText:note+' 两种脾统的说法也要分开记录。',contrast:'同谈约束不等于解释途径、涵养与调节全都相同。',
  quiz:['当前读法支持“'+choices[a]+'”的有哪些？',['仅脾统','仅肝藏','两边都有','均不支持'],a===2?3:a===1?1:i?2:0,note],
  links:[reading('回到脾统',47,{job:2}),reading('换看肝藏',47,{job:1})]}
}

function repeat({repeat:r,extend:e},c){
 const first=c.bookLessons.get('F07').rows[1].bids[0]
 const second=c.bookLessons.get('blood').rows[2].bids.find(id=>id===first)
 const ids=[first,r&&second,e&&'BRYK6QZA'].filter(Boolean)
 return {title:'重复引用 · '+new Set(ids).size+' 项材料',
  controls:row('换入口再读脾统','repeat',['一处','再读同段'],r,2)+row('另加肝的材料','extend',['不加','加藏与泄'],e,2),
  plot:ledger([['取象',first,'脾统的一种解释'],r&&['另处',second,'同段再读'],e&&['另读','BRYK6QZA','用能伸能屈讲藏与泄']]),
  bids:ids.join(' '),caption:'先比较公开编号，再辨关系。',bodyText:e?'肝的例子用舒展和收回分别理解泄与藏，提供了另一层说明。':'同一材料从两个入口出现，也只算一项。',
  contrast:'计算的是材料数，不能据此给理论排优劣。',
  quiz:['按编号合并，这里有几项？',['一项','两项','三项'],e,'重复出现不增加材料。'+(e?'肝例另有依据。':'只看脾统这一段。')]}
}

export const bloodPredicates=studio(101,{predicate:0,mask:15,proof:4,aspect:0,include:1,extra:0,repeat:1,extend:0},'X01 PBRCNUDL2 PBRYK6QZA X02 X03 X04 PBRE6DEZP PBR2RF4RE PBR4C3UG2 PBRRAHPAY',
 'blood.0 blood.2 blood.10 blood.11 blood.12 F07.1 F07.3 F12.3',[
 ['分开谓词',verbs],['统与藏',overlap],['同段再读',repeat]
],(s,k,n)=>{
 if(k==='predicate'&&n!==s.predicate)s.proof=4
 s[k]=n
})
