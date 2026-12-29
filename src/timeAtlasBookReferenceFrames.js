import {row,figure,text,line,path,compare,group,pick} from './timeAtlasStudyKit.js'
import {inquiry,ledger,tag,arrow} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,ink,rose,reading} from './timeAtlasSeminarKit.js'

const signNames=['热','寒']
const anchors=[
 ['ARCFX46U ARMUZ783 ARZJMVS2','ARY4BX29 AR2ZB2YF AR6NRHNY AR5KXQM9'],
 ['AR8NS8ZF ARSEHF9Y ARVYRMMG','AR6KCNNA ARGRCHQS ARKRT9X3 AR3SV56S']
]
const desc=(c,s,k)=>c.imbalance[k][1+(s^k)]
// Editorial comparison strips. Dashes are the reference state. A colour
// identifies a side and never encodes degree, temperature or probability.
function strip(c,x,s,k){
 const who=k^s,edge=x+21
 let graph=text(x,18,desc(c,s,k),mint,15)+line(edge,41,edge,151,blue,1.8,'stroke-dasharray="4 4"')
 for(const j of [0,1]){
   const y=72+51*j,active=j===who,end=edge+(active?(k?-38:38):0)
   graph+=text(x-62,y,'阳阴'[j],j?blue:gold)+line(x-42,y,end,y,j?blue:gold,7)
   if(active)graph+=line(Math.min(end,edge),y+14,Math.max(end,edge),y+14,rose,2)+text((end+edge)/2,y+27,k?'缺':'增',rose,12)
 }
 return graph+text(x,181,c.imbalance[k][3+who],gold)
}
function sides({sign:s,cover,left,right},c){
 const sign=signNames[s],names=[0,1].map(k=>desc(c,s,k))
 const controls=row('只给一个字','sign',signNames,s,2)+group('开关参照与前提',pick('cover',1-cover,cover?'揭开参照':'只留结果',!cover))
 const candidates=compare('可先考虑',names[0],'也须保留',names[1])
 if(cover)return {title:'只见'+sign+' · 两种候选',controls,
  plot:figure('参照和条件均已收起，只剩现象',94,tag(160,47,sign,gold,75,21))+candidates,
  caption:'两栏不分优先。仅凭一个字不能选择。',bodyText:'先问哪一面变了，还要问往哪边变。把时地条件一并收起时，局部感受也不能代表全局。',
  contrast:'练习讨论传统术语。不能从一个字判断个人的寒热或虚实。',bids:'ARP4D7EZ '+(s?'AR3SV56S':'AR5KXQM9'),
  rows:[1],more:'R28',links:[reading('同温换条件',32,{tab:2}),reading('看局部与全局',55,{tab:0})],
  quiz:['题中能排除哪一个候选？',[...names,'都不能'],2,'没有哪一侧变多或变少的条件。']}
 const answer=right?'一侧低于参照，另一侧显得相对突出。':'一侧超出参照，另一侧暂按原位。'
 return {title:'左图固定 · 右看'+names[right],
  controls:controls+row('先给左图设定前提','left',['增出','缺减'],left,2)+row('只改右图','right',['增出','缺减'],right,2),
  plot:figure('左右两组各自与虚线比，上条说阳，下条说阴',201,strip(c,80,s,left)+line(160,5,160,191,ink)+strip(c,240,s,right))+
   compare('左 · '+names[left],c.imbalance[left][5],'右 · '+names[right],answer),
  caption:'虚线由观络另设，只标比较的起点。先选左图作对照，切换右图不挪动左图。',
  bodyText:'右图为'+names[right]+'。'+answer+(left||right?'读不足一类还要合看前后两句，先问少了什么，再读哪一面相对显出。':''),
  contrast:'不为线长赋值，也不能将“相对突出”改写成另一方必有实增。',
  bids:anchors[s][left]+' '+anchors[s][right],rows:[1],more:'R28',
  links:[reading('回到偏盛与偏衰',21,{tab:2,kind:right,side:s^right}),reading('同盘改问时空',55,{tab:0})],
  quiz:['右图中的'+sign+'按哪个前提读？',['本侧有余','相对的一侧不足'],right,answer]}
}
const firsts=['只看终幅','阳先不足','阴先不足']
function scope({first:k,bounds},c){
 const before=k?c.imbalance[2][k+2]:'先后未知'
 const prefix=k?tag(78,30,before,blue,133)+arrow(150,30,179,30):text(78,30,before,blue,15)
 const band=(x,y,w,h,t,dash='')=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',t,1.8,dash)
 const lanes=[0,1].map(j=>text(98+124*j,136,'阳阴'[j]+'不足',j?blue:gold)).join('')
 return {title:'互损 · '+before,controls:row('保留终幅，改看过程','first',firsts,k)+row('缩小还可表示什么','bounds',['双方均亏','对外调适','对内调适'],bounds),
  plot:figure('两侧同在较小的范围。前因需要另一条材料',217,prefix+tag(246,30,'双方均亏',mint,124)+
    band(14,69,292,134,ink,'stroke-dasharray="5 6"')+band(42,98,236,76,mint)+lanes+line(160,105,160,167,ink))+
    ledger([['范围',['外框作参照，内框表示两侧均不及。','作者还借范围变小说明应对外界变化的余地减少。','换问对饮食寒温的适应。此处着眼于调节余地。'][bounds]],
     ['先后',k?c.imbalance[2][k]:'缺少早先记录，不能从终幅倒推。','先后由文字给出。',!!k]]),
  caption:'框的大小只借来比较范围，两个先例共用一个终幅。',bodyText:k?c.imbalance[2][5]:'互根互用可以帮助理解为何相关，尚不足以推断哪方最先不足。另看肺的宣发和肃降，问的是相反方向如何配合。',
  contrast:'不为调适能力评分，也不能据一次冷热感受判断互损。',bids:'AR22W6WG ARSVSETJ AR7JPKJ9 ARHYYDBY ARNWQ35G '+['','AR7Q9JFH','ARGPUUH2'][k]+(bounds?' ARD4DSLN':''),
  rows:[1],more:'R23',links:[reading('另问鱼眼所在',64,{tab:0}),reading('前后互损',32,{tab:3,timing:2,side:k===2?1:0})],
  quiz:['这一幅现有材料能说明谁先不足吗？',['还不能','阳先','阴先'],k,k?before+'来自补充条件。':'终幅同时容纳两条路径。']}
}
function concurrent({inside:i,region:j},c){
 const [a,b]=c.imbalance[3][3+i].split(' · ')
 return {title:c.imbalance[3][1+i]+' · 同刻看'+['里','外'][j],controls:row('选择设例','inside',c.imbalance[3].slice(1,3),i,2),
  plot:figure('同一时刻的内外层，没有先后箭头',197,
   path('M13 12H307V184H13Z',j?gold:ink,2)+path('M65 77H255V163H65Z',j?ink:gold,2)+text(45,44,'外',blue)+text(95,120,'里',mint),
    [[177,44,'region',1,b,j===1,120],[177,120,'region',0,a,j===0,120]])+
   compare('格拒 · 同时',j?b+'是外在表现。':a+'是这一例所设的内在性质。','转化 · 先后','还需要不同时刻的两条材料。'),
  caption:'外框和内框标范围。边框间隔表示两面难以相接，点里或外只换焦点。',
  bodyText:c.imbalance[3][5],contrast:'格拒的内外分区和互藏的鱼眼是两种图意。这里没有先后过程，不从冷热推断个体情况。',
  bids:'ARM9KW8P ARAVC38Q '+(i?'ARDPQRDR ARHAREWC':'ARNSYCD8 ART6JQ7U'),rows:[0],more:'R23',
  links:[reading('另看同刻内外',32,{tab:3,timing:0,side:i}),reading('对读格拒用语',21,{tab:2,kind:3,side:i}),reading('另问互藏',64)],
  quiz:['选择外层相当于时间往后走了一步吗？',['没有','是'],0,'两处描述共享一个时点。']}
}
export const referenceFrames=inquiry(81,{sign:0,cover:1,left:0,right:1,first:0,bounds:0,inside:0,region:0},'PARSVSETJ PARCFX46U PAR8NS8ZF PARYKK59D PAR7JPKJ9 PARD4DSLN PARAVC38Q',
 'Q23.1 Q23.3',
 [['参照开关',sides],['整体与先后',scope],['同一时刻',concurrent]],(s,k,n)=>{
  if(k==='sign')s.cover=1
  s[k]=n
 })
