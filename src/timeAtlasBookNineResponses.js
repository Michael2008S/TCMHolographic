import {row,group,pick,figure,text,path,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,gold,mint,blue} from './timeAtlasSeminarKit.js'
import {shared,common} from './timeAtlasBookFormulas.js'

// 复用方意课的四个索引项。题记单独读。
// 第三、九层各用两段，第七、八层共段。编号、层数、角色不可互代。
const locations=shared[2][7]
const layers=[
 ['一味内看','ARMEWCFY',[0],'只圈桂枝，作者在一味内并读发与缓、刚与柔。','药名仍在，不能只凭名称还原两面。'],
 ['成对读','ARKRE98H',[0],'作者谈桂、芍一散一收，又分相邻的“比”和此处借用的“应”。方图没有固定爻位。','相邻位置仍在，不能只凭相邻解释散收。'],
 ['另一对','ARF6QEFL AR95KTHK',[2],'首段以姜、枣讲散与守。另一段收束转引，再从脾胃讲燥湿。','这组还在，材料不全时不合并解释。'],
 ['跨组同向','AR8BTHSJ',[0,2],'分别把姜与桂、芍与枣成组，改从同向相助来讲。','两组仍在，不能沿用第二层的解释。'],
 ['中心与两侧','ARHZRSJZ',[1,0,2],'在药名里写作炙甘草，讲解中也简称甘草。作者借居中讲两侧怎样联系。','药名保留，撤下居中的解释。'],
 ['合看内外','ARMM8VVL',[1,0,2],'原段分外与内两项。桂、姜与草、姜、枣两个组合中都提到姜。','位置不足以说明两项任务。'],
 ['合和之说','ARAEYLRQ',[1,0,2],'同段前半，作者由甘草再总括各层如何合和。此题问全组。','同一中心不能自动补出全组的说明。'],
 ['方图外缘','ARAEYLRQ',[3],'同段后半，作者另引《伤寒附翼》来解释旁注里的粥与方的关系。','稀热粥仍在旁注，不增加药位。'],
 ['天时之说','ARFPF2HH AR96VMDJ',[],'题记与《伤寒论》欲解时的转引相照。引号外的时机说是作者发挥，另有材料讨论天人关系。','仅保留题记所在，不由题记推断时机。']
]
const digits='一二三四五六七八九',status=['缺段','半段','齐全']
const name=i=>'第'+digits[i]+'应'
function basis(i,mask){
 const all=layers[i][1].split(' ')
 const chunks={'ARMEWCFY': 0,'ARKRE98H': 0,'ARF6QEFL': 0,'AR95KTHK': 1,'AR8BTHSJ': 1,'ARHZRSJZ': 1,'ARMM8VVL': 1,'ARAEYLRQ': 1,'ARFPF2HH': 1,'AR96VMDJ': 2}
 const present=all.filter(b=>mask&(1<<chunks[b]))
 return {present,ok:!present.length?0:present.length===all.length?2:1,
  absent:all.filter(b=>!present.includes(b))}
}
function masks(mask){
 return group('只遮正文，图 338 仍在 · 再点恢复',[0,1,2].map(i=>{
   const bit=1<<i
   return pick('mask',mask^bit,['前段','中段','后段'][i]+(mask&bit?'在':'已遮'),!!(mask&bit))
 }).join(''))
}
function choices(key,mask,part){
 return group(part==null?'按层读 · 显示当前正文完整度':'由'+locations[part][0]+'反查',layers.map((l,i)=>
   part==null||l[2].includes(part)?pick('layer',i,name(i)+' · '+status[basis(i,mask).ok],i===key):'').join(''))
}
// 按提问重新分组。上面是选中层的推理，下面按阅读对象选取，
// 题记和旁注不与药物放在同一分组。
const lens=[
 ['一味','桂枝','两面'],['配对','桂与芍','散收'],['配对','姜与枣','散守'],
 ['跨组','同向','相助'],['联系','甘草','居中'],['合读','分内外','姜兼两组'],
 ['全组','多方配合','合和'],['旁注','稀热粥','外缘'],['题记','时令','作者引申']
]
function diagram(i,complete){
 const lit=[[0],[0,1],[3,4],[0,1,3,4],[2],[0,2,3,4],[0,1,2,3,4],[5],[6]][i]
 const labels=['桂枝','白芍','炙甘草','生姜','大枣','稀热粥','题记']
 const pins=[[55,148],[160,148],[160,208],[265,148],[55,208],[100,294],[220,294]]
 const [scope,term,reading]=lens[i]
 const role=complete?gold:blue
 const line=complete?path('M79 65H93 M225 65H239 M233 59L239 65L233 71',gold,2):''
 const art=text(160,19,complete?'据正文 · '+name(i):'关系暂缺',role,14)+line+
   text(42,65,scope,mint,15)+text(160,65,term,gold,16)+text(278,65,complete?reading:'待查',role,14)+
   text(160,106,'按本层涉及的药名回查',mint,13)+text(160,255,'另读 · 不计作药味',blue,13)
 return figure('按本层材料显示提问、对象和读法。点击药名、旁注或题记可反查。',325,art,
  pins.map(([x,y],k)=>[x,y,'point',k,labels[k],lit.includes(k),k>4?102:89,lit.includes(k)?gold:blue]))
}
function detail({layer:i,mask,part}){
 const [title,,places,why,limit]=layers[i],{ok,present,absent}=basis(i,mask)
 const held=places.includes(part)?part:places[0]??part
 const where=i===8?'题记 · 另列':locations[held][0]
 const cross=i===2||i===8,paired=i===6||i===7
 return {title:name(i)+' · '+title+' · '+status[ok],
  controls:masks(mask)+choices(i,mask),
  plot:diagram(i,ok===2)+compare('所选对象',where,'当前正文',present.join('、')||'—')+
   (i===8?'':choicesByPlace(held,i,mask)),
  caption:'点药名可反查所属的层次。金线只在本层材料齐全时连接对象和读法。'+(cross?'本层需两段合读。':paired?'七、八同用 ARAEYLRQ，分前后两问。':''),
  bodyText:(absent.length?'已遮 '+absent.join('、')+'。'+limit:why)+(ok===1?' 只剩 '+present[0]+'，不拼回整段。':''),
  contrast:'上方只画一层解释，下面按对象选择。“相应”是作者的读法。不据此推定操作或时点。',
  bids:['ARRZ26DD',...present].join(' '),teachers:[original('R05',0,'另看卦爻相应'),original('R32',3)],
  links:[reading('同处换读风与表',65,{tab:1,part:held,layer:i,volume:1,mask}),
    reading('Ⅱ 图 338 · 水液',25,{tab:2,volume:1}),i===8&&ok===2&&reading('只核引号内外',59,{tab:3}),
    i===1&&reading('另读比与应',31,{rule:3})],
  quiz:[name(i)+'的论述现在是否齐全？',['论据已遮','只余一段','材料齐全'],ok,absent.length?'缺 '+absent.join('、')+'。':'本层所需段号都还在。']}
}
function choicesByPlace(part,i,mask){
 return group('由'+locations[part][0]+'反查 · 可一处多层',layers.map((r,j)=>
   r[2].includes(part)?pick('trace',j,name(j)+' · '+status[basis(j,mask).ok],j===i):'').join(''))
}
function overview({volume,part,layer,mask}){
 const [label,position,,second]=locations[part]
 const t=volume?'Ⅱ 图 405':'Ⅰ 图 338'
 const passage=volume?second:'请按对象选择一层看解释，保留材料的开关状态。'
 return {title:t+' · '+label,controls:row('锁定四位之一','volume',['Ⅰ 图 338','Ⅱ 图 405'],volume,2),
  plot:common(2,part)+compare('共同角色',position,volume?'另问风与表':'多层的应',passage)+
    (volume?'':choices(layer,mask,part)),
  caption:'共同角色沿用 V5.42 的四处总览。旁注另列粥，天时从题记查，不给它们增药位。',
  bodyText:volume?'第二册 BRH5TRGY 明说换个角度从风读。保留对象，另换提问，不能把第一册九层移到此图。':'从第一册的一个对象进入，逐条查证各层的依据。',
  contrast:'同方跨册使用图 338 和图 405。第二册同号图 338 在水液课。',
  bids:volume?'BRH5TRGY BR5LUBVT BRSENARZ':'ARRZ26DD',teachers:[original('R38',1),original('R05',0)],
  links:[reading('Ⅱ 图 338 · 同号去水液',25,{tab:2,volume:1}),
   reading('原课四位 · '+label,42,{pair:2,part,wordsOn:0})],
  quiz:['第二册哪幅图继续读同方？',['图 338','图 405'],1,'按册和图号一起查，第二册换问风与表。']}
}
export const nineResponses=workshop(65,{part:0,layer:0,mask:7,volume:0},'PARTWLDXL PAR95KTHK PAR8BTHSJ PARFPF2HH PARFABYBQ',
 [['九层细读',detail],['两册四位',overview]],(s,k,n)=>{
   if(k==='part'||k==='point'){
    if(k==='point'&&n===6){s.layer=8;return}
    s.part=k==='point'?[0,0,1,2,2,3][n]:n
    if(!layers[s.layer][2].includes(s.part)||k==='point')s.layer=[0,4,2,7][s.part]
    if(k==='point'&&n===1)s.layer=1
   }else if(k==='layer'||k==='trace'){
    s.layer=n
    const places=layers[n][2]
    if(places.length&&!places.includes(s.part))s.part=places[0]
    s.tab=0
   }else s[k]=n
 })
