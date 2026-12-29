import {row,figure,text,line,path,compare,group,pick} from './timeAtlasStudyKit.js'
import {inquiry,arrow,ledger,tag} from './timeAtlasSeminarInquiry.js'
import {gold,mint,ink,rose,blue,reading} from './timeAtlasSeminarKit.js'
import {stroke} from './timeAtlasBookLines.js'

const places='初二三四五上'
const pairNotes=[
 ['师与比','由谁统率，还是彼此依附？同样讲协力，前者更突出层级。','AR6V7CVJ'],
 ['同人与大有','同人取志趣相投，大有另问众人如何响应居中者。','AR75FBTB'],
 ['师与同人','都有人群的联合，一边强调统率，另一边偏重同心。','ARENZ6AS'],
 ['比与大有','相互亲附与众人响应一方，所说的关系有差别。','AR7HRJ29']
]
function four({member:i,method:k},c){
 const seed=c.yi.hex('坎','坤'),{describe,operations}=c.lab
 const flip=operations[1][2],turn=operations[2][2],all=[seed,turn(seed),flip(seed),turn(flip(seed))]
 const now=describe(all[i]),dest=describe((k?flip:turn)(now.seq)),j=all.indexOf(dest.seq)
 const [subject,why,ids]=pairNotes[k?2+i%2:Math.floor(i/2)]
 const art=[now,dest].map(({seq,name},n)=>{
   const x=22+179*n
   return text(x+47,24,name,n?mint:gold,19)+[...seq].map((b,r)=>stroke(x,201-r*29,94,b,b==='1'?gold:blue)).join('')
 }).join('')+text(160,103,k?'错':'综',mint)+arrow(130,130,190,130)
 return {title:now.name+' · '+(k?'错':'综')+' · '+dest.name,controls:row('从四卦任选起点','member',all.map(s=>describe(s).name),i,4)+row('只换操作','method',['综 · 倒序','错 · 逐画换性'],k,2),
  plot:figure('左起右止，每次核验一种操作',232,art)+compare('四者共问','人怎样聚合、共事？',subject,why)+
   group('倒转比较方向',pick('follow',j,'从'+dest.name+'回推')),
  caption:'名字从观络六十四卦索引查得。解释关系要另读材料，不能从线条直接算出。',bodyText:why,
  contrast:'这些例子由共同点再问差别。类比到医理也要另列条件，不能顺着字义得出处方。',
  bids:'ARAKQH34 AR6F7J9F AR8T92SZ ARKBBXCU AR6C9CYG '+ids,rows:[k?2:3,4],more:'R34',
  links:[reading('还原起点逐爻核对',31,{pattern:parseInt(now.seq,2),at:1,rule:3}),reading('所取之象怎样解释',44,{tab:2})],
  quiz:['从'+now.name+'按当前操作会得到哪一卦？',all.map(s=>describe(s).name),j,k?'不移位，每画换性。':'首尾倒转，中间各画也随之倒序。']}
}
const steps=['原位','抽出','顺移','放入','只翻两端']
function stages(way,stage,c){
 const seq=c.yi.forms[way+2],source=way?5:0,target=5-source
 const slots=[0,1,2,3,4,5],moving=slots[source]
 if(stage>0&&stage<4){
   slots[source]=null
   if(stage>=2)slots.splice(target,0,slots.splice(source,1)[0])
   if(stage===3)slots[target]=moving
 }
 const value=(id,i)=>id===null?'·':stage===4&&(i===0||i===5)?String(1-Number(seq[i])):seq[id]
 const result=slots.map(value).join('')
 const different=[...seq].flatMap((b,k)=>b===result[k]?[]:[places[k]])
 return {seq,source,target,slots,result,different}
}
const chooses=i=>row('保留操作，换方向','way',['泰到损','否到益'],i,2)
function travel({way:i,stage:k},c){
 const {seq,source,target,slots,result,different}=stages(i,k,c)
 const from=places[source],to=places[target],flight=k===1||k===2
 const name=flight?'未放回':c.lab.describe(result).name
 const comparison=k===3?'抽出'+from+'画，放在'+to+'位。固定位置看，变化在'+different.join('、')+'。':
  k===4?'只翻首尾，没有抽出任何一画。结果与移画不同。':
  ['先给六画贴上起始位置的名字。','拿出'+from+'画，保留它的身份。','其余五画依原有次序补位，另一端留给刚抽出的那画。'][k]
 const chart=text(34,18,'槽位',blue,13)+text(104,18,'开始',mint)+text(217,18,'现在',mint)+text(284,18,'原号',blue,13)+
  slots.map((id,j)=>{
    const y=247-j*39,tone=id===null?blue:id===source&&k!==4?gold:mint
    return text(33,y,places[j],!flight&&different.includes(places[j])?rose:blue)+
     stroke(68,y,72,seq[j],j===source&&k!==4?gold:ink)+(id==null?
      line(181,y,253,y,blue,1.5,'stroke-dasharray="4 4"'):stroke(181,y,72,result[j],tone))+
     text(284,y,id==null?'空':places[id],tone)
  }).join('')+(flight?tag(160,289,'手中 · 原'+from+'画',gold,166):text(160,289,'结果 · '+name,gold,16))
 return {title:c.lab.describe(seq).name+' · '+steps[k]+' · '+name,
  controls:chooses(i)+row('可在任一步回看','stage',steps,k,3),
  plot:figure('金色追踪被移动的一画。粉色标出最终不同的槽位',319,chart)+
    compare('自下而上 · 1 连 0 断',seq+' → '+result,'位置变化',flight?'移画中，暂不比较':different.join('、')||'还未改变'),
  caption:'右列保留原号。抽出中的缺位不算阴画，也不查卦名。末项专供比较，翻两端不等于顺移。',
  bodyText:comparison,contrast:'卦画和槽位是两个问题。医理类比需要本课另一栏的附加条件。',
  bids:i?'ARCANKXQ ARZ9NM7V ARBFHFYF':'ARAXCC56 ARZRHPZP ARJSRTUE AR97B9W8',rows:[i],more:'R04',
  links:[reading('教师课 · 先看泰否升降',31,{tab:1,lessonCase:2,detail:i}),!flight&&reading('结果逐位重查',31,{pattern:parseInt(result,2),at:target})],
  quiz:k===3?['对比固定槽位，最后不同的是哪两位？',['初与上','三与上','初与四'],i?2:1,comparison]:
   ['本项追踪的是哪一画？',['原初画','原上画','没有移画'],k===4?2:i,k===4?comparison:'这一路选中原'+from+'画，最终移往'+to+'位。']}
}
function point({way:i,assume},c){
 const {seq,result}=stages(i,3,c),topic=c.lab.describe(seq).name+'到'+c.lab.describe(result).name
 return {title:topic+' · '+(assume?'另读医理类比':'只保留卦变'),
  controls:chooses(i)+group('增加一个解释前提',pick('assume',1-assume,assume?'撤去盈虚':'给出有余与不足',!!assume)),
  plot:ledger([['位置',seq+' → '+result,i?'原上画移到下方。':'原初画移到上方。'],
   ['取象',i?'由上向下转移':'由下向上转移','把方向读成此减彼增，是解释的一步。'],
   ['所求',assume?'以有余的一面为减，缺的一面为益。':'暂不推论',assume?'作者据此类比补与泻，也举兼用的解释。':'尚缺两面如何分别的条件。',!!assume]]),
  caption:'计算只到第一行。下两行是材料中的读法，给出条件也只读概念。',
  bodyText:assume?'先交代刚柔如何借来解释盈虚。再对读方意，作者还会问不同作用怎样合用。':'没有盈虚条件，移画的步骤和结果仍可核对。',
  contrast:'不能据卦名确定体质、病情、用药或个人做法。',bids:'AR6C9CYG ARZ9NM7V '+(i?'ARBFHFYF':'ARJSRTUE')+(assume?' ARGJ8LUP ARXFPLCD ARDG9HFV AR3EK6CE AR8BQQPH':''),
  rows:[i],more:'R04',links:[reading('区别类比和论证',44,{tab:2}),reading('另一例 · 先列前提',64,{tab:0})],
  quiz:['现有条件能否读最后一层类比？',['还不能','仅讨论比喻'],assume,assume?'有余与不足是另给的条件。':'位置并未告诉我们哪一面有余。']}
}
export const lineTransfer=inquiry(82,{member:0,method:0,way:0,stage:0,assume:0},'PARX2KABL PAR8T92SZ PARAWLVTF PAR6Y9SAY PAR9T65VN PAR3EK6CE',
 'R01.0 R01.1 R02.0 R02.1 R05.0',
 [['错与综',four],['跟一画',travel],['解释分层',point]],(s,k,n)=>{
  if(k==='follow')s.member=n
  else s[k]=n
 })
