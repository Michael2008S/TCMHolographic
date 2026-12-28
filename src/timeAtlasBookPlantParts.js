import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,mint,blue,ink,gold} from './timeAtlasSeminarKit.js'
import {disc} from './timeAtlasBookScales.js'
import {stroke} from './timeAtlasBookLines.js'

// 图 81、六爻引文和两个实例各有范围。先选部位，再分别查找，不按同字转移药名。
const parts=['根','梗','茎','枝','叶','花','成熟果实','干皮','芽','干']
const plate=[[8,50,219,'芽','生'],[9,24,170,'干','长'],[3,24,126,'枝','长'],[4,43,79,'叶','长'],
 [5,97,53,'花','化'],[6,162,126,'子','收'],[0,120,219,'根','藏']]
const examples=[
 {2:['苏梗',3],3:['苏梗',3],4:['苏叶',2],6:['苏子',4]},
 {3:['桂枝'],7:['肉桂']}
]
function paired({part:p,plant:i}){
 const pos=p===6?5:p<6?p:-1,match=plate.find(r=>r[0]===p)
 const [name,candidate]=examples[i][p]||[],target=i?'桂':'紫苏'
 const circle=disc(92,135,42)+plate.map(([k,x,y,n,stage])=>text(x,y,n+stage,p===k?gold:blue,p===k?17:14)).join('')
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
  plot:figure('图 81 与引文的六个部位。金色只标出有对应的项',250,
    text(92,19,'图 81 · 五阶段')+text(251,19,'引文 · 六爻')+line(185,40,185,236,ink)+circle+stack)+
    compare('图上所列',match?match[3]+' · '+match[4]:'—','六爻位置',pos<0?'—':'初二三四五上'[pos]+'爻')+
    compare(target+'例 · 名称',name||'—','本段范围',local),
  caption:'两图都只标文本关系。左图按图 81 绘，干与茎不自动换字。右图借原段所举剥卦示意，自下而上读，花实共用上爻。'+flower,
  bodyText:local+' 图中的芽另见正文释芦。引文分草与木谈收、藏，不能把木的每个分段都套到草。'+(p===1?'“梗”是爻位用字，不凭同字配名。':''),
  contrast:'同株是课堂设定，表示锁定同一组书例。图不能鉴定实物、确定物种或补全归经。',
  bids:'A111.12 A112.3 A318.5 A318.7 A319.1 '+(i?'A319.3':'A319.2'),
  teachers:[original('R17',0),original('R33',2)],links,
  quiz:['本例对这个部位列出了对应名称吗？',['列出','未列'],name?0:1,local]}
}
const tones=[['色','黄'],['味','甘'],['气','平'],['质','疏']]
function licorice({aspect:j},c){
 const [key,value]=tones[j],label=c.sweet[0][0]
 const art=disc(160,121,78,8)+text(160,23,'赤苦热',blue)+text(40,121,'青酸温',blue)+text(280,121,'凉辛白',blue)+
  text(160,221,'寒咸黑',blue)
 return {title:label+' · '+key+' · '+(j===3?'正文增项':'图文同读'),
  controls:row('问图心，再查正文','aspect',tones.map(t=>t[0]),j,4),
  plot:figure('图 82 简图。四旁保留原字次序，点图心轮读色、味、气',246,art,[[160,121,'aspectCenter',j===3?0:(j+1)%3,label+' · 黄甘平',j<3,131,gold]])+
   compare('Ⅰ 图 82 · '+key,j<3?value:'图心未列','Ⅱ B382.4 · '+key,value)+evidence(c.bookLessons.get('R18'),2),
  caption:'四旁依图面次序横排。点图心轮读黄、甘、平，方位不代表人体位置。',
  bodyText:j===3?'第二册此段加读质疏。不能把“疏”补进图心。':'第一册转引本草文字，图心并列三字。第二册又从色、味、气、质解释其取象。',
  contrast:'图 82 的中心、甘平七例中的单例、五味表的甘行内木，分别回答三个问题。',
  bids:'A322.1 A322.2 A323.2 B382.4',teachers:[original('R18',2),original('R32',3)],
  links:[reading('同名 · 甘行内木',61,{tab:1,taste:2}),reading('甘平七例 · 甘草',41,{tab:1,material:0,dimension:j===3||!j?2:0})],
  quiz:['哪一项在第二册此段出现，却不在图 82 中心？',['甘','黄','疏'],2,'图心为黄甘平，质疏另据 B382.4。']}
}
function limits({exception:i,detail},c){
 const part=i?'子':'花',direction=i?'降':'升',different=i?'蔓荆子':'旋覆'
 return {title:'诸'+part+' · 皆还是多',controls:row('换一类','exception',['花','子'],i,2)+row('控制证据范围','detail',['只看部位','加入反例'],detail,2),
  plot:compare('原概括',part+' · '+direction,'书中反例',detail?different+' · '+(i?'升':'降'):'尚未展开')+
   evidence(c.bookLessons.get('R17'),detail?2:0),
  caption:'B357.2 列举例外，B357.3 再讨论限定词。只看部位不能断定单例。',
  bodyText:detail?different+'是该段举的反例。'+(i?'另谈气与质轻。':'作者试从味解释，保留推测语气。')+' 概括须留“多”。':'先看分类，再问有没有反例。未展开不等于没有。',
  contrast:'这里复述作者的论证次序。没有实物鉴别和用药判断。',
  bids:'B355.7 B357.3'+(detail?' B357.2':''),teachers:[original('R17',detail?2:0),original('R33',2)],
  links:[reading('再读皆与多',41,{tab:3,argumentNo:2})],
  quiz:['只知部位能确定每一个例子的方向吗？',['能','不能'],1,'还要另查书中的限制与反例。']}
}
export const plantParts=workshop(62,{plant:0,part:4,aspect:0,exception:0,detail:0},
 'PA111.12 PA318.4 PA319.2 PA322.1 PB357.2 PB382.4',[['同株双图',paired],['甘草图 82',licorice],['花与子',limits]],
 (s,k,n)=>{s[k==='aspectCenter'?'aspect':k]=n})
