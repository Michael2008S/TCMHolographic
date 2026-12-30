import {row,group,pick,figure,text,path,compare} from './timeAtlasStudyKit.js'
import {inquiry,ledger,fork,tag} from './timeAtlasSeminarInquiry.js'
import {gold,blue,mint,reading} from './timeAtlasSeminarKit.js'

const levels=['原分类','循行文字','起源解释','体表参照']
function four({vessel:i,focus:f,subject:j,extend:e,paint:p},c){
 const [name,role,places,,id]=c.vessels[i]
 const show=!!(p&&id&&f===3),proposal=j&&e
 const scene=show?c.vesselScene(i):undefined
 const subject=j?'精室':'女子胞'
 const explanation=proposal?'作者尝试用丹田这一义项解释男子三脉的共同起点。':
  j?'暂缺这项解释，不能单凭女子胞一段推及男子。':'女子胞段讨论天癸与冲任如何参与月事和孕育。此处的关联不足以确定三脉起点。'
 const texts=[
   name+'列入奇经。奇恒六项中的脉另按容纳与贮藏来读。',
   (i===1?'经文涉及脊、肾与脑。作者联系髓海，另从阳气解释脑和督脉的关系。':'冲任可和女子胞参读。')+' 原课区域提示有'+places.join('、')+'。',
   explanation,
   !id?'这里没有独立体表线。区域文字仍可读。':p?'图谱已标出'+name+'的体表参照。选本层才显示。':'已关体表参照。只按文字核对。'
 ]
 const pins=[],svg=levels.map((t,k)=>{
   const y=36+k*64,dashed=k===2&&proposal
   const tone=k===2&&j&&!e||k===3&&(!id||!p)?blue:k===f?gold:mint
   pins.push([66,y,'focus',k,t,f===k,114,tone])
   return (dashed?path('M140 '+(y-22)+'h173v44H140Z',gold,1.6,'stroke-dasharray="5 5"'):'')+
    text(226,y,['奇经 · '+name,i===1?'脊肾脑 · 文义':'冲任 · 与胞相关',proposal?'作者推想':j?'待查':'女子胞 · 功能',!id?'未建线':p?'图谱可查':'已关'][k],tone,15)
 }).join('')
 return {title:name+' · '+levels[f]+' · '+subject,subject:name,
  controls:row('锁定一脉','vessel',c.vessels.slice(0,3).map(t=>t[0]),i)+row('共同材料保留，换所问对象','subject',['女子胞','精室'],j,2)+
   group('独立控制两项材料',pick('extend',1-e,e?'收起起源推想':'恢复起源推想',!!e)+pick('paint',1-p,p?'关闭全部体表线':'允许体表参照',!!p)),
  scene,plot:figure('四层可选。虚框只标明作者的延伸解释，不表示体内路线',266,svg,pins)+
   ledger(levels.map((label,k)=>[label,texts[k],k===f?'本轮所读':'',k!==2||!j||!!e])),
  caption:'金色标出当前层。点起源只读依据，不从脊、胞或精室向体内补线。',
  bodyText:texts[f],contrast:'文字所述、作者的补充和图谱覆盖各有范围。女子胞材料保留，精室另论，不作针刺指引。',
  bids:(proposal?'BRLPAMVM ':'')+'BRKFDHJ7 BRAKA6WC BRCDCY4P BRZ9WEYN BRJ4F4PY BRSK3H6P BR6UFUV7 '+
    (i===1?'BRDNDGFE BRQZTQJX BRJXUHS2 BRP3BPM7 BRVERSBD ':'')+(j?'BRMMPF4D BRALACWG ':''),
  rows:[0],more:'spirit',links:[reading('本脉文字依据',36,{tab:3,pathNo:i}),reading('经络全景 · '+role,18,{tab:1,vessel:i}),reading('命门与冲任',35,{tab:2,branch:i===1?1:2})],
  quiz:f===2&&j?['本轮能说明男子三脉起源的解释来自哪里吗？',['仍缺依据','只见作者延伸','图谱已定位'],e?1:0,explanation]:
   ['关掉全部体表参照后，哪些判断仍可做？',['核对分类与文字','据此追踪深部走向'],0,'撤走图谱不会抹去分类。文字也没有提供足够的空间数据。']}
}
function family({item:i,lens:l,check:k},{special}){
 const choices=['类别','形态','职分']
 const ask=['归入奇恒','核对形体','读作“'+special[i][1]+'”']
 const why=[['按六项归组','六项原分类保留。'],['形体须单独找材料','不能从入选六项就断定形态相同。'],['照所列特征读','只说这项解释的着眼处，不推测现代功能。']][l]
 const [name,verb,note]=special[i]
 return {title:'奇恒 · '+name+' · '+verb,controls:row('六项沿用原课，另论不加入','item',special.map(([n,role])=>n+' · '+role),i,3)+
    row('换一句话','lens',ask,l)+row(name+' · 现在谈什么？','check',choices,k),
  plot:fork('同一个脉字所回答的两类问题','脉',[['看所藏','奇恒之脉'],['看循行','另查奇经']])+ledger([[name,ask[l],k===3?'选一项来核对':(k===l?'对应 · ':'再辨 · ')+why.join('。'),k===l]])+compare(name,note,'另查经类','名称相近，分类依据不同。'),
  caption:'分叉表示问法，不连接两张人体路线。',bodyText:note,contrast:'古注对分类有所解释。精室属于另外提出的议题，六项仍照原口径列出。',
  bids:'BR8VBM5P BRJ4F4PY BRZ9WEYN BRDNDGFE BRSK3H6P BR6UFUV7',more:'Q26',rows:[2],
  links:[reading('奇恒原分类',17,{tab:1,item:i}),reading('比较文字与假说',53,{tab:1})],
  quiz:['奇恒之脉能否直接换成奇经八脉？',['不能','可以'],0,'两个分类所问不同，不能只看同一个字。']}
}
function chamber({kind:i}){
 const names=['有形的说法','命门与丹田','两说互参']
 const notes=['围绕精的生成、贮藏与排出，形体的讨论会涉及多个部分。','命门一说涉及肾与封藏。丹田一说常放在养生语境中，谈如何理解藏精。','先辨在解释什么。形体讨论不能代替养生语境，养生术语也不给出精确坐标。']
 return {title:'精室另论 · '+names[i],controls:row('哪种语境','kind',names,i),
  plot:figure('两项问题分别核查，不在人体上落点',156,tag(77,40,'形体',i===1?blue:gold)+tag(243,40,'命门与丹田',i===0?blue:gold,132)+
   text(77,91,'涉及哪些部分',mint,14)+text(243,91,'怎样理解藏精',mint,14)+text(160,134,'不锁定单个器官',gold,15))+ledger([[names[i],notes[i]]]),
  caption:'先选一说，再试着互参。两栏不表示解剖位置。',bodyText:notes[i],contrast:'作者从女子胞引出另论。不能据此推算个人发育阶段或提出干预建议。',
  bids:'BRMMPF4D BRGFYWVB '+(i!==1?'BR4JV88F BR59W3UJ ':'')+(i!==0?'BRALACWG BRESFUJK ':''),
  rows:[1,2],links:[reading('另论在分类之外',17,{tab:1,addendum:1}),reading('命门语境',35,{layer:0})],
  quiz:['能把精室固定成某个器官吗？',['可以','还须区分语境'],1,notes[i]]}
}
export const vesselWitnesses=inquiry(85,{vessel:1,focus:0,subject:0,extend:1,paint:1,item:3,kind:0,lens:0,check:3},'PBRHCXDLM PBR4CKXHX PBRCQGKF4 PBRB7DD9W PBR59W3UJ PBRE8GMNV',
 'jing.5 F15.2 F18.3',
 [['四层分读',four],['脉与奇恒',family],['精室两说',chamber]],(s,k,n)=>{
  s[k]=n
  if(k==='item'||k==='lens')s.check=3
 })
