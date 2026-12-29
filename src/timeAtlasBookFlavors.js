import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,mint,blue,ink,gold} from './timeAtlasSeminarKit.js'

// ARWLCM3Q 的外、内两层均按木火土金水排。常配从原五味行查回。
// 这些索引只在本课内有效，不是归经、藏象功能或五脏药象组 的编号。
const phases='木火土金水'
export const flavorsByPhase=[
 ['辛','肝欲散',['桂','椒','姜','细辛','附子']],
 ['咸','心欲耎',['大黄','旋覆［花］','泽泻','厚朴','硝石']],
 ['甘','脾欲缓',['甘草','大枣','人参','麦冬','茯苓']],
 ['酸','肺欲收',['枳实','豉','芍药','五味［子］','薯蓣']],
 ['苦','肾欲坚',['黄芩','黄连','白术','竹叶','地黄']]
]
const regular=(c,t)=>c.axes[2][1].indexOf(t)
const old=(i)=>reading('查常配原表',20,{tab:2,axis:2,organ:i})
const reason='作者借《素问》的五脏所欲解释引书外层。此处的顺逆依所论之性来读，不能套成虚实判断。'
function parallel({taste:k},c){
 const [taste,want]=flavorsByPhase[k],a=regular(c,taste)
 const pins=[],art=flavorsByPhase.map(([t,desire],i)=>{
  const y=63+54*i,b=regular(c,t),tone=k===i?gold:blue
  pins.push([35,y,'taste',i,t,k===i,52])
  return text(100,y,phases[b],tone,18)+text(178,y,phases[i],tone,18)+
   line(123,y,155,y,b===i?gold:ink,2,b===i?'':'stroke-dasharray="4 4"')+text(262,y,desire,tone)
 }).join('')
 return {title:taste+' · 常配'+phases[a]+'，引书配'+phases[k],
  plot:figure('选一味，逐行比较常配、《辅行诀》外层和作者的解释',314,
   text(35,20,'味')+text(100,20,'常配')+text(178,20,'引书')+text(262,20,'作者释')+art,pins)+
   evidence(c.bookLessons.get('D3'),a),
  caption:'实线表示外层相同，虚线表示换位。左列据Ⅱ表 344，中列据AK6CNYFE《辅行诀》转引。右侧为释义线索。',
  bodyText:'锁定'+taste+'，'+(a===k?'两边都在土，内层仍可分。':'常配和引书所问有别。')+want+'是作者解释的线索。'+reason,
  contrast:'AR7QZUC8 是图 340 舌图图题，ARWLCM3Q 才是五味引文，AREQQ53P 续至 ARCBNJSB 转读作者释疑。',
  bids:'BR2P3X6W AR7QZUC8 ARWLCM3Q AREQQ53P ARCBNJSB ARTAQMS3',
  teachers:[original('D3',a),original('matrix',2),original('variants',0)],
  links:[old(a),reading('同味再分 · '+taste,61,{tab:1,taste:k,sub:k}),reading('同页图 340 另读',30,{tab:1})],
  quiz:['两套配法中，哪一味的外层相同？',['辛','甘','咸'],1,'只比外层，甘在两表均配土。']}
}
function nested({taste:i,sub:j},c){
 const [taste,want,list]=flavorsByPhase[i],name=list[j],a=regular(c,taste),phase=phases[i]
 const column=phases[j],main=i===j
 const note=(!j&&(i===1||i===4))?'经内部校读，此处取五行中的“木”。':
  name.includes('［')?'方括号为本版补字，保留书中写法。':'按引书称谓显示。'
 const other=({'附子':[2,4],'麦冬':[1,1],'白术':[0,2],'五味［子］':[4,3]})[name]
 const art=list.map((t,k)=>{
  const x=32+64*k
  return line(x,53,x,80,k===j?gold:ink,2)+text(x,99,k===i?'主':'分',k===i?gold:blue)+text(x,138,phases[k],k===j?gold:blue,17)
 }).join('')
 return {title:taste+' · '+phase+'中之'+column+' · '+name,controls:row('换味，保留内层','taste',flavorsByPhase.map(a=>a[0]),i,5),
  plot:figure(taste+'味之内再分五行，主位为'+list[i],161,
    text(160,22,'《辅行诀》 · '+taste+'属'+phase,gold,17)+line(32,53,288,53,ink)+art)+
    row('按内木、火、土、金、水选格','sub',list,j,2)+
    compare('引文 · ARWLCM3Q',taste+'行 · '+column+'位 · '+name+(main?'为主':'为分项'),'另读 · 作者',want+'解释的是外层。'),
  caption:'按作者解释甘味的读法，把每行之主放在与外层同名的一格。'+note,
  bodyText:name+'在'+taste+'行，外'+phase+'、内'+column+'。'+(i===2?'ARTAQMS3 明举甘味再分。':'其他行参照甘味例重排。')+
   (other?'另有同名或补字对应的图位，需另读图题。':'五脏药象组 另按脏和功能立格。'),
  contrast:'味内再分、脏内取象和药图位置各有坐标。不能移格或据此添写归经、效用。',
  bids:'ARWLCM3Q AREQQ53P ARCBNJSB ARTAQMS3 BR2P3X6W',teachers:[original('D3',a),original('Q12',3),original('R18',0)],
  links:[old(a),other?reading('另查图 '+[355,416,450,418,318][other[0]]+' · 只对名称',41,{chartNo:other[0],organ:other[1]}):reading('另例 · 查图 355 的本宫',41,{organ:2}),
    reading('另问脏中功能',33,{organ:2,inner:0})],
  quiz:[name+'在此引文中位于哪一个内层？',[...phases],j,'先找'+taste+'行，再看'+column+'位。'+note]}
}
function order({kind:i},c){
 const parts=i?['知效','反推','药性']:['知味','体察','归纳']
 return {title:'作者概括 · '+(i?'四气':'五味'),controls:row('换所问维度','kind',['五味','四气'],i,2),
  plot:figure('书中讨论认识的先后',115,parts.map((p,k)=>text(54+106*k,29,'第'+(k+1)+'步',blue)+text(54+106*k,77,p,gold,18)).join(''))+
   evidence(c.bookLessons.get('R32'),0),
  caption:'教师行讨论一般的事后解释。上图顺序另据 BRC537E2，保留书中“多”的限定。',
  bodyText:i?'这段把四气说成由已知之效反推药性。':'作者说五味多从味开始，随后观察再归纳。不能把每个例子都定为这个顺序。',
  contrast:'BRJBQ7ZH 指出大类不足以区分个别材料。不由味推疗效，不引导品尝或试药。',
  bids:'BRC537E2 BRJBQ7ZH',teachers:[original('Q12',i?1:2),original('R32',0),original('R18',0)],
  links:[reading('药象原题',24,{facet:i?0:1}),reading('同为甘平',41,{tab:1})],
  quiz:['据本段，哪项多先知味？',['四气','五味'],1,'这里只辨作者叙述的先后。']}
}
export const flavors=workshop(61,{taste:0,sub:0,kind:0},'PARWLCM3Q PAR9C2727 PBRCKDTP2 PBRC537E2',
 [['并读两表',parallel],['一味之内',nested],['获知先后',order]])
