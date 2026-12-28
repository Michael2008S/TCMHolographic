import {row,group,pick,figure,text,path,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,gold,mint,blue} from './timeAtlasSeminarKit.js'
import {shared,common} from './timeAtlasBookFormulas.js'

// 旧课四位是上排、中央、下排、图下文字。题记另列，不加入药位。
// 第三、九层跨页，第七、八层共段。段号、层数、图位不可互代。
const locations=shared[2][7]
const layers=[
 ['一味内看','A139.4',[0],'只圈桂枝，作者在一味内并读发与缓、刚与柔。','药名仍在，不能只凭名称还原两面。'],
 ['同排对读','A139.5',[0],'作者谈桂、芍一散一收，又分相邻的“比”和此处借用的“应”。方图没有固定爻位。','相邻位置仍在，不能只凭相邻解释散收。'],
 ['另一对','A139.6 A140.1',[2],'首段以姜、枣讲散与守。续页收束引文，再从脾胃讲燥湿。','下排仍在，跨页不全时不合并解释。'],
 ['跨组同向','A140.2',[0,2],'左侧姜与桂、右侧芍与枣，改从同向相助来讲。','两排仍在，不能沿用第二层的解释。'],
 ['中心与两侧','A140.3',[1,0,2],'图中写炙甘草，正文简称甘草。作者借居中讲两侧怎样联系。','中央图位保留，撤下居中的解释。'],
 ['合看内外','A140.4',[1,0,2],'原段分外与内两项。桂、姜与草、姜、枣两个组合中都提到姜。','位置不足以说明两项任务。'],
 ['合和之说','A140.5',[1,0,2],'同段前半，作者由甘草再总括各层如何合和。此题问全组。','同一中心不能自动补出全组的说明。'],
 ['方图外缘','A140.5',[3],'同段后半，作者另引《伤寒附翼》来解释图下的粥与方的关系。','图下粥字仍可见，不增加药位。'],
 ['天时之说','A140.7 A141.1',[],'图上题记与《伤寒论》欲解时的转引相照。引号外的时机说是作者发挥，续页再谈天人关系。','仅保留题记所在，不由题记推断时机。']
]
const digits='一二三四五六七八九',status=['缺段','半段','齐全']
const name=i=>'第'+digits[i]+'应'
function basis(i,mask){
 const all=layers[i][1].split(' ')
 const present=all.filter(b=>mask&(1<<(Number(b.slice(1,4))-139)))
 return {present,ok:!present.length?0:present.length===all.length?2:1,
  absent:all.filter(b=>!present.includes(b))}
}
function masks(mask){
 return group('只遮正文，图 50 仍在 · 再点恢复',[0,1,2].map(i=>{
   const bit=1<<i
   return pick('mask',mask^bit,(139+i)+' 页'+(mask&bit?'在':'已遮'),!!(mask&bit))
 }).join(''))
}
function choices(key,mask,part){
 return group(part==null?'按层读 · 显示当前正文完整度':'由'+locations[part][0]+'反查',layers.map((l,i)=>
   part==null||l[2].includes(part)?pick('layer',i,name(i)+' · '+status[basis(i,mask).ok],i===key):'').join(''))
}
// 金线只是本题附加的解释层。原图固有位置在两册四位中始终可查。
const acrossTop='M106 96H214',acrossBase='M112 236H208',left='M53 122L68 207',right='M267 122L252 207'
const spokes=['M88 117L124 145','M232 117L196 145','M95 214L124 187','M225 214L196 187']
const sides=[left,right],hub=spokes.join('')
const outlines=['M18 70H98V122H18Z',acrossTop,acrossBase,sides.join(''),hub,
 left+spokes.slice(2).join('')+acrossBase,hub+acrossTop+acrossBase+left+right,'M160 262V285','M93 62H227']
function diagram(i,complete){
 const lit=[[0],[0,1],[3,4],[0,1,3,4],[2],[0,2,3,4],[0,1,2,3,4],[5],[6]][i]
 const labels=['桂枝','白芍','炙甘草','生姜','大枣','图下 · 稀热粥','图上 · 题记']
 const pins=[[58,96],[262,96],[160,166],[73,236],[247,236],[160,310],[160,32]]
 return figure('第一册图 50 四位细分，点任一名称反查。图下文字与上方题记另列',344,
  (complete?path(outlines[i],gold,2.5):'')+text(160,126,complete?'据正文':'关系暂缺',complete?mint:blue),
  pins.map(([x,y],k)=>[x,y,'point',k,labels[k],lit.includes(k),k>=5?132:k===2?96:76,lit.includes(k)?gold:blue]))
}
function detail({layer:i,mask,part}){
 const [title,,places,why,limit]=layers[i],{ok,present,absent}=basis(i,mask)
 const held=places.includes(part)?part:places[0]??part
 const where=i===8?'图上题记 · 另列':locations[held][0]
 const cross=i===2||i===8,paired=i===6||i===7
 return {title:name(i)+' · '+title+' · '+status[ok],
  controls:masks(mask)+choices(i,mask),
  plot:diagram(i,ok===2)+compare('图面保留',where,'当前正文',present.join('、')||'—')+
   (i===8?'':choicesByPlace(held,i,mask)),
  caption:'按钮保留图面文字，点名称可按位置反查。金线只在本层正文齐全时表示所问关系。'+(cross?'本层跨页。':paired?'七、八同用 A140.5，分前后两问。':''),
  bodyText:(absent.length?'已遮 '+absent.join('、')+'。'+limit:why)+(ok===1?' 只剩 '+present[0]+'，不拼回整段。':''),
  contrast:'图位按原书重排。相应是作者的读法，图下文字与题记均不算新药位。不据此推定操作或时点。',
  bids:['A139.2',...present].join(' '),teachers:[original('R05',0,'另看卦爻相应'),original('R32',3)],
  links:[reading('同处换读风与表',65,{tab:1,part:held,layer:i,volume:1,mask}),
    reading('Ⅱ 图 50 · 水液',25,{tab:2,volume:1}),i===8&&ok===2&&reading('只核引号内外',59,{tab:3}),
    i===1&&reading('另读比与应',31,{rule:3})],
  quiz:[name(i)+'的论述现在是否齐全？',['论据已遮','只余一段','原段齐全'],ok,absent.length?'缺 '+absent.join('、')+'。':'本层所需段号都还在。']}
}
function choicesByPlace(part,i,mask){
 return group('由'+locations[part][0]+'反查 · 可一处多层',layers.map((r,j)=>
   r[2].includes(part)?pick('trace',j,name(j)+' · '+status[basis(j,mask).ok],j===i):'').join(''))
}
function overview({volume,part,layer,mask}){
 const [label,position,,second]=locations[part]
 const t=volume?'Ⅱ 图 66':'Ⅰ 图 50'
 const passage=volume?second:'请从图位选择一层查正文，遮页状态保留。'
 return {title:t+' · '+label,controls:row('锁定四位之一','volume',['Ⅰ 图 50','Ⅱ 图 66'],volume,2),
  plot:common(2,part)+compare('共同图位',position,volume?'另问风与表':'多层的应',passage)+
    (volume?'':choices(layer,mask,part)),
  caption:'共同图位沿用 V5.42 的四处总览。图下另列粥，天时从图上题记查，不给它们增药位。',
  bodyText:volume?'第二册 B310.2 明说换个角度从风读。保留位置，正文另起，不能把第一册九层移到此图。':'第一册图上有字、位置与连线。按位置进入一层，另据各段讲应。',
  contrast:'同方跨册使用图 50 和图 66。第二册同号图 50 在水液课。',
  bids:volume?'B310.2 B310.4 B310.7':'A139.2',teachers:[original('R38',1),original('R05',0)],
  links:[reading('Ⅱ 图 50 · 同号去水液',25,{tab:2,volume:1}),
   reading('原课四位 · '+label,42,{pair:2,part,wordsOn:0})],
  quiz:['第二册哪幅图继续读同方？',['图 50','图 66'],1,'按册和图号一起查，第二册换问风与表。']}
}
export const nineResponses=workshop(65,{part:0,layer:0,mask:7,volume:0},'PA138.5 PA140.1 PA140.2 PA140.7 PA141.5',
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
