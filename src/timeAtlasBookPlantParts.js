import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,mint,blue,ink,gold} from './timeAtlasSeminarKit.js'
import {stroke} from './timeAtlasBookLines.js'

// 图 356、六爻引文和两个实例各有范围。先选部位，再分别查找，不按同字转移药名。
const parts=['根','梗','茎','枝','叶','花','成熟果实','干皮','芽','干']
export {parts as plantPartNames}
const stages=[['生',[8]],['长',[9,3,4]],['化',[5]],['收',[6]],['藏',[0]]]
const nameOf=i=>i===6?'子':parts[i]
const examples=[
 {2:['苏梗',3],3:['苏梗',3],4:['苏叶',2],6:['苏子',4]},
 {3:['桂枝'],7:['肉桂']}
]
function paired({part:p,plant:i}){
 const pos=p===6?5:p<6?p:-1,match=stages.find(([,ids])=>ids.includes(p))
 const [name,candidate]=examples[i][p]||[],target=i?'桂':'紫苏'
 const timeline=stages.map(([stage,ids],k)=>{
   const y=53+41*k,active=ids.includes(p),tone=active?gold:blue
   return text(27,y,stage,tone)+line(45,y,62,y,active?gold:ink,2)+
    text(116,y,ids.map(nameOf).join('、'),tone,15)+(k===4?'':line(27,y+12,27,y+29,ink))
 }).join('')
 const stack=['根','梗','茎','枝','叶','花实'].map((t,k)=>{
   const y=222-33*k,tone=k===pos?gold:ink
   return text(205,y,'初二三四五上'[k],tone)+stroke(222,y,36,k===5?'1':'0',tone,4)+text(287,y,t,k===pos?gold:blue)
 }).join('')
 const flower=p===6?'图注作子，原例另指成熟果实。':''
 const local=name?(i?p===3?'原例指嫩枝。':'原例说的是干燥树皮，未限定单一来源。':p===4?'原例称苏叶。另查紫苏叶条需先核名。':p===6?'原例称成熟果实为苏子。':'原例以茎枝称苏梗。'):
   '本例未单列这一部位的名称，不沿用上一格。'
 const links=[]
 if(candidate!=null)links.push(reading('核对原名称候选',41,{tab:2,candidate}))
 if(pos>=0)links.push(reading('保留爻位 · 换到剥卦',31,{pattern:1,at:pos}))
 links.push(reading('另查部位维度',24,{facet:5}))
 return {title:target+' · '+parts[p]+' · '+(name||'未列'),
  controls:row('锁定书中的一组例子','plant',['紫苏','桂'],i,2)+row('同例换部位','part',parts,p,3),
  plot:figure('按生长阶段与爻位分别找部位。金色表示当前有对应',250,
    text(92,19,'五阶段')+text(251,19,'六爻')+line(185,40,185,236,ink)+timeline+stack)+
    compare('按阶段查',match?nameOf(p)+' · '+match[0]:'—','六爻位置',pos<0?'—':'初二三四五上'[pos]+'爻')+
    compare(target+'例 · 名称',name||'—','本段范围',local),
  caption:'左列从上往下读阶段，干和茎分别查。右列从下往上找爻位，花实共用上爻。两列不按行配对。'+flower,
  bodyText:local+' 图中的芽另见正文释芦。引文分草与木谈收、藏，不能把木的每个分段都套到草。'+(p===1?'“梗”是爻位用字，不凭同字配名。':''),
  contrast:'同株是课堂设定，表示锁定同一组书例。图不能鉴定实物、确定物种或补全归经。',
  bids:'AR2G9SWV AR4URA5D ARGZ8DDH ARMHLKA9 ARA94DJ9 '+(i?'ARNYBPLS':'AREPAHV5'),
  teachers:[original('R17',0),original('R33',2)],links,
  quiz:['本例对这个部位列出了对应名称吗？',['列出','未列'],name?0:1,local]}
}
const tones=[['色','黄'],['味','甘'],['气','平'],['质','疏']]
function licorice({aspect:j},c){
 const [key,value]=tones[j],label=c.sweet[0][0]
 const peers=['青、赤、白、黑','酸、苦、辛、咸','温、热、凉、寒','此栏没有对照项']
 const art=text(160,19,'按属性读 · '+key,blue)+text(160,120,'同类对照',mint,13)+
  text(160,149,peers[j],blue,16)+line(48,97,272,97,ink)
 return {title:label+' · '+key+' · '+(j===3?'正文增项':'图文同读'),
  controls:row('问图心，再查正文','aspect',tones.map(t=>t[0]),j,4),
  plot:figure('对照同一属性。点名称切换色、味、气',175,art,[[160,59,'aspectCenter',j===3?0:(j+1)%3,label+' · '+(j===3?'另据正文':value),j<3,145,gold]])+
   compare('Ⅰ 图 412 · '+key,j<3?value:'图心未列','Ⅱ BR4QHAAU · '+key,value)+evidence(c.bookLessons.get('R18'),2),
  caption:'把四组比较项按属性拆开。点击药名轮读色、味、气，切到质时只看文字解释。',
  bodyText:j===3?'第二册此段加读质疏。不能把“疏”补进图心。':'第一册转引本草文字，图心并列三字。第二册又从色、味、气、质解释其取象。',
  contrast:'图 412 的中心、甘平七例中的单例、五味表的甘行内木，分别回答三个问题。',
  bids:'ARNBNLNJ ARY6RYD2 AR7RFNMG BR4QHAAU',teachers:[original('R18',2),original('R32',3)],
  links:[reading('同名 · 甘行内木',61,{tab:1,taste:2}),reading('甘平七例 · 甘草',41,{tab:1,material:0,dimension:j===3||!j?2:0})],
  quiz:['哪一项在第二册此段出现，却不在图 412 中心？',['甘','黄','疏'],2,'图心为黄甘平，质疏另据 BR4QHAAU。']}
}
function limits({exception:i,detail},c){
 const part=i?'子':'花',direction=i?'降':'升',different=i?'蔓荆子':'旋覆'
 return {title:'诸'+part+' · 皆还是多',controls:row('换一类','exception',['花','子'],i,2)+row('控制证据范围','detail',['只看部位','加入反例'],detail,2),
  plot:compare('原概括',part+' · '+direction,'书中反例',detail?different+' · '+(i?'升':'降'):'尚未展开')+
   evidence(c.bookLessons.get('R17'),detail?2:0),
  caption:'BRURCMGP 列举例外，BRV48BUA 再讨论限定词。只看部位不能断定单例。',
  bodyText:detail?different+'是该段举的反例。'+(i?'另谈气与质轻。':'作者试从味解释，保留推测语气。')+' 概括须留“多”。':'先看分类，再问有没有反例。未展开不等于没有。',
  contrast:'这里复述作者的论证次序。没有实物鉴别和用药判断。',
  bids:'BR7NULA9 BRV48BUA'+(detail?' BRURCMGP':''),teachers:[original('R17',detail?2:0),original('R33',2)],
  links:[reading('再读皆与多',41,{tab:3,argumentNo:2})],
  quiz:['只知部位能确定每一个例子的方向吗？',['能','不能'],1,'还要另查书中的限制与反例。']}
}
export const plantParts=workshop(62,{plant:0,part:4,aspect:0,exception:0,detail:0},
 'PAR2G9SWV PARL6FRD3 PAREPAHV5 PARNBNLNJ PBRURCMGP PBR4QHAAU',[['同株双图',paired],['甘草图 412',licorice],['花与子',limits]],
 (s,k,n)=>{s[k==='aspectCenter'?'aspect':k]=n})

export {examples as plantExamples}
