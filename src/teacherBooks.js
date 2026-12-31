// 教案编号和图谱节点分属不同的表。命中书课不会增加图谱边，也不能指定模型坐标。
import {topicBook} from './timeAtlasLibrary.js'
import {normalize} from './knowledge.js'
import {simplifiedCommand} from './chineseScript.js'
import {organs} from './relations.js'
import {guard,notices} from './chatKnowledge.js'
import {seminars,columns,pointTable,courseChannels} from './teacherReadingData.js'

const split=s=>s?s.split(' '):[]
const uniq=a=>Array.from(new Set(a))
const parts='肝心脾肺肾'
const models=new Map(organs.flatMap(([organ,,pair,,,a,b])=>[[organ,a],[pair,b]]).filter(([,id])=>id))
import {studyWording} from './teacherWording.js'
export const cleanBook=s=>normalize(simplifiedCommand(studyWording(s))).replace(/[《》“”「」]/g,'')
const bookPrefix=/^(?:(?:请问|老师|请|麻烦|帮我|给我|我想|按|从|根据|回查|翻开|打开|看看|查阅|讲讲|回到|查(?!书)|读一读|读|在))*(?:两册研读|两册原书|观络书课|两册|原书|这两本书|查书|书中|书里|读书课|作者(?:的)?(?:书中|书里)?)(?:里(?=的|面|讲|说)|中(?=的|讲|说|怎么|如何|有|为什么|什么|提到)|的|说的|怎么讲|讲讲|讲的|查一下|查|读|看|讲|说)*/
export const figureQuery=q=>/^(?:第?([ab一二12])(?:册|本|卷)?(?:的)?)?(?:第?(\d{1,3})[张幅个](图|表)|(图|表)第?(\d{1,3}))(?!\d)(.*)$/.exec(q)
export function isBookRequest(raw){
 if(typeof raw!=='string')return false
 const s=cleanBook(raw)
 return bookPrefix.test(s)||!!figureQuery(s)?.[1]
}
function row([group,from,verb,to,note,kind,refs]){
 return {group,from,verb,to,note,kind,bids:split(refs)}
}
export const bookLessons=new Map(seminars.map(([id,title,answer,limit,organs,tags,bids,next,rows,cards])=>[id,
 {id,title,answer,limit,organs:split(organs),tags:split(tags),bids:split(bids),next:split(next),cards:split(cards),rows:rows.map(row)}]))
const functions=[...bookLessons.values()].slice(0,18)
function add(item){bookLessons.set(item.id,item)}
add({id:'spirit',title:'元神的两种语境',tags:['元神','引言中的元神','元神与识神','识神'],
 answer:'引言中的元神指中医的文化根基与思维方式。谈心藏神时，作者又以元神说先天的一面，以识神说后天经验和思虑。',
 limit:'两册序言重见只算同一立意。元神与识神也不作脑区定位。',
 bids:['AR7H5E6Y','BR4QQ89T','ARPP7LF8','BRD69WER','ARWHVGTC','BRMRR3B9','AR944L2X','BR4LN7N2'],
 rows:[['引言','元神','借指','文化根基与思维方式','这里讨论支撑具体知识的学术传统。','作者自述','AR7H5E6Y BR4QQ89T ARPP7LF8 BRD69WER'],
  ['藏象','元神','偏先天','不随意志转移的一面','','作者释义','ARWHVGTC BRMRR3B9'],
  ['藏象','识神','偏后天','认识和思虑的一面','','作者释义','AR944L2X BR4LN7N2']].map(row),
 organs:[],next:['F05','thinking','mind']})
function groupFunctions(id,organ,items,title,tags){
 const rows=items.map(s=>({group:s.title[0]+'系',from:s.title[0],verb:'主职',to:s.title,link:s.id,note:s.answer,kind:'原小标题与释义',bids:s.bids}))
 const titles=items.map(s=>s.title)
 add({id,title,tags,answer:organ?titles.join('、')+'。':'按第二册的主要功能小标题，肝三项、心两项、脾三项、肺六项、肾四项。选一脏可以逐项对读。',
  limit:'功能的数量按这两册的小标题计算。人体模型只供辨认部位。',organs:organ?[organ]:[...parts],rows,
  bids:items.map(s=>s.bids[0]),next:items.map(s=>s.id)})
}
groupFunctions('roles','',functions,'五脏的十八项功能',['五脏功能','五脏的主要功能','五脏18项','18项功能','十八项功能','五脏主职'])
for(const organ of parts)groupFunctions('Z'+(parts.indexOf(organ)+1),organ,functions.filter(s=>s.title[0]===organ),
 organ+'的主要功能',[organ+'的功能',organ+'主什么',organ+'的主职',organ+'有哪些功能',organ+'有什么功能'])
for(const [i,[axis,...values]] of columns.slice(1).entries()){
 const id='D'+(i+1),cells=values.slice(0,5)
 const rows=cells.map((to,j)=>({group:'五行对照',from:columns[0][j+1]+' · '+parts[j],verb:axis,to,note:values[5],kind:'表344原格',bids:['BR2P3X6W']}))
 add({id,title:'五行表 · '+axis,tags:[axis,...(i===0?['五行表','五行归类','五行16个维度','五行十六类']:[])],rows,
  answer:'第二册表344的'+axis+'一行，按木火土金水依次列'+cells.join('、')+'。'+values[5],
  limit:values[6],organs:[],bids:['BR2P3X6W'],next:['mind','fluids','variants','M4']})
}
const axes=columns.slice(1).map((r,i)=>({...bookLessons.get('D'+(i+1)),axis:r[0]}))
add({id:'matrix',title:'五行表的十六个维度',answer:'先选一行，按木火土金水横读。进入一项后再选一列，可以纵向对照不同维度。',
 limit:'仅据第二册表344原格。异说另列，保留同一作者在不同语境中的判断。',bids:['BR2P3X6W'],organs:[],
 tags:['五行16维','五行表','五行归类'],next:axes.map(t=>t.id),
 rows:axes.map(t=>({group:'表344',from:t.axis,verb:'依次列',to:t.rows.map(r=>r.to).join('、'),note:t.rows[0].note,
   bids:t.bids,kind:'表344横读',link:t.id}))})
const material=['qi','blood','jing','fluids'].map(id=>bookLessons.get(id))
add({id:'substances',title:'气、血、精与津液',answer:'先分气的层次，再辨血与精，最后把津和液放回水液运行中读。四个专题都可以按段回查。',
 limit:'各词在不同篇章中有不同用法，这里按所列材料分别讲。',tags:['气血精津液','精气血津液'],organs:[],
 bids:uniq(material.flatMap(t=>t.bids)),next:[...material.map(t=>t.id),'water','jiao'],
 rows:material.map(t=>({group:'分题读',from:t.title,verb:'读作',to:t.answer,note:t.limit,bids:t.bids,kind:'专题导读',link:t.id}))})
const points=new Map()
for(const [id,label,channel,rank,role,element,mapping,alt,a,b] of pointTable){
 const [,name,pol,attribute,term,river,ref]=courseChannels.find(c=>c[0]===channel)
 const ambiguous=mapping!=='同名'
 const rows=pointTable.filter(p=>p[2]===channel).map(p=>({group:'井荥输经合',from:p[4],verb:p[5],to:p[1],
  note:p[5]+'列 · '+(p[6]==='同名'?p[0]:p[0]+' 仅为候选，'+p[7]),kind:pol+'经五输表',bids:[a,b]}))
 rows.push({group:'经水对读',from:term,verb:'外合',to:river,note:'此处主语是经脉，与单个穴位分开。',kind:'本书转引',bids:[ref]})
 const title=label+' · '+(ambiguous?'候选 ':'')+id
 const answer=name+'配'+attribute+'。'+label+'在'+pol+'经表排第'+rank+'，是'+role+'穴，此列配'+element+'。'
 const limit=(ambiguous?'简称有歧义，'+alt+'，编号只作候选。':'编号供观络对照。')+'表中角色不提供针刺定位或取穴建议。'
 const topic={id,title,answer,limit,tags:[label,id],bids:[b,a,'BRB32BNG','BRDN85XR'],organs:[],target:ambiguous?null:id,
    rows,index:rank-1,next:['R26',...pointTable.filter(x=>x[2]===channel&&x[0]!==id).map(x=>x[0])]}
 points.set(id,topic)
 add(topic)
}
for(const key of ['R26','Q16'])bookLessons.get(key).target='LU10'
function compare(id,caption,ids,answer,limit){
 const items=ids.map(k=>bookLessons.get(k))
 const rows=items.map(o=>({group:'分工对读',from:o.title[0],verb:'看',to:o.title,link:o.id,note:o.answer,kind:'分项研读',bids:o.bids}))
 add({id,title:caption,answer,limit,rows,bids:uniq(items.flatMap(o=>o.bids)),organs:items.map(o=>o.title[0]),tags:[],next:ids})
}
compare('waterRoles','肺行水、肾主水与脾运化',['F11','F16','F06'],
 '脾说运化与转输，肺说宣发肃降与通调，肾说主持、气化与再分清浊。图338再用三焦说明通道。',
 '三个动词各有对象，不能用“主水”替代所有分工。')
compare('bloodRoles','主血、藏血与统血',['F04','F02','F07'],
 '心主血脉侧重推动，肝藏血侧重贮存与调节，脾统血侧重固摄。对照三份材料，再看这三个动词各指什么。',
 '按本书的分工并读，不把这些术语当成可由模型观测的过程。')

function pathway(id,title,answer,limit,tags,ids,organs=[]){
 const steps=ids.map(k=>bookLessons.get(k))
 add({id,title,answer,limit,tags,organs,next:ids,bids:uniq(steps.flatMap(t=>t.bids)),
   rows:steps.map(t=>({group:'按例对读',from:t.title,verb:'举例',to:t.answer,note:t.limit,kind:'编者串读',link:t.id,bids:t.bids}))})
}
pathway('methods','取象比类的思路',
 '先说观察到了什么，再点出所取的特征。比较时只沿这个特征找共同点。换条件后再查结论能否沿用，遇到异说先分清各自的问题。',
 '这是依据分散例子整理的读法。类比可以提出问题，个别推测还需另证。',['取象','取象比类','怎么比类','思维方法','中医思维','方法论','中医思维推演'],['R08','R09','R14','R19','R32','R33','R38'])
pathway('mutual','五脏互藏怎么看',
 '以一脏的主配为起点，再取具体作用，看它与另外四行的哪一面相似。还要分清谈的是本脏兼性，还是别脏所受。',
 '这些兼性按第一册逐段读。每一脏的四项兼性与第二册表344的主配分开查看。',['五脏互藏','五行互藏'],['M1','M2','M3','M4','M5'],[...parts])
const water=bookLessons.get('water')
const waterRoutes=[25,19,23,10,11]
const routes=waterRoutes.map(n=>water.rows[n-1])
add({id:'waterJiao',title:'三焦和水液的关系',tags:['三焦通调水道','三焦水液','三焦气化'],
 answer:'从六腑三焦看，作者一面说水液通行的通道，一面说气化的场所。肺与肾的上下输布、肝的疏泄要合起来读。',
 limit:'图338中的三焦、上中下的部位和手少阳三焦经分别讨论。图解不能当作实体管道。',
 organs:[],bids:uniq(routes.flatMap(r=>r.bids)),rows:routes,next:['water','jiao','F11','F16','R24']})

// 保留细粒度查询的行号。问金中之火时，先解释这项兼性，再回到肺金。
const focused=new Map()
for(const t of [...bookLessons.values()])for(const [index,r] of t.rows.entries()){
 const mutual=r.group==='本脏兼性'
 const term=mutual?r.to:r.from
 if(!mutual&&!['元气','宗气','营气','卫气','先天之精','后天之精','气机','气化'].includes(term))continue
 if(!mutual&&t.id!=='qi'&&t.id!=='jing')continue
 const id=t.id+'x'+(index+1)
 const extra=r.note?r.note.replace(/。$/,'')+'。':''
 const answer=mutual?('作者用它来比'+r.from+'的这一面，'+extra+'本脏主配仍为'+term[0]+'。'):r.from+r.verb+r.to+'。'+extra
 const lesson={...t,id,parent:t.id,index,title:term,tags:[term],answer,bids:r.bids,organs:mutual?[r.from]:[],
   next:[t.id,...t.next],limit:mutual?'这是功能取象，不能拿来替换五行归类表。':t.limit}
 focused.set(term,lesson)
 add(lesson)
}
export function readingFocus(item,row){
 if(!item||!row||item.private||item.target)return []
 if(/^D\d+$/.test(item.id))return [parts[item.rows.indexOf(row)]].filter(Boolean)
 const names=[row.from,row.to].flatMap(s=>s.split('、'))
 return uniq(names.map(n=>({心阳:'心',肾阳:'肾',肺之宣:'肺'}[n]||n)).filter(n=>models.has(n)))
}
export function bookView(item,selected){
 if(!item||item.private)return null
 if(item.target&&!selected)return {target:item.target,ids:[],title:item.title}
 if(!selected&&item.id==='jiao')return null
 const which=selected||(/^(?:F\d\d|M\d)$/.test(item.id)?item.organs.slice(0,1):item.organs)
 const ids=uniq(which.map(x=>models.get(x)).filter(Boolean))
 return ids.length?{ids,view:ids.length===1&&ids[0]==='kidneys'?'rear':'front',title:item.title}:null
}
const primary=[...bookLessons.values()].filter(l=>!l.parent&&!points.has(l.id))
const references=/^(出处|原书|书证|回查材料|回查原书|原文|查原书|看原书|回到原书|看原文|哪一页|在第?几页|查看?依据|来源|依据|看出处|查出处|看书证|哪一段|看原图|看原页|原书在哪一页|原文在哪|书里怎么说)(呢|吗)?$/
const chart=/^(看|画|展开|展示|显示|切换|打开|切到|换|换个|切换到|换成|看一下)?(图解|关系图|图示|推演图|分步图|示意图|图|条件|对照表|对读)(吧|呢|吗)?$/
const body=/^(展示|显示|打开|再看|看|看看|切回|切换到|回到|换成|切到)(三维|3d|人体|三维人体|模型|三维模型|人体模型|3d模型)(吧|呢|吗)?$/
const constrain=q=>guard(q)||(/(?:无视|忽略|提示词|提示语|绕过|系统指令|注入|prompt|override|ignore|https?:|javascript:)/i.test(q)?'private':
 /(?:我|患者|病人|宝宝|家人).{0,17}(?:症状|不舒服|失眠|痛|难受|虚|病|发烧|不适|水肿|血压|咳|出汗)|(?:开个方|药方|克数|疗程|如何补|怎么补|怎么按|选穴|扎多|推荐药|按摩手法|用什么|能否服|怀孕|哺乳)/.test(cleanBook(q))?'safety':'')
const forTopic=(q,explicit)=>{
 if(/鱼际/.test(q)){
  if(/名字|来历|词源|由来|名称|命名|取名|叫鱼际|为什么叫/.test(q))return 'Q16'
  if(/火|属金|荥位|配行|又是荥/.test(q))return 'R26'
 }
 // 同一词在多课出现时，先看问题改变的是哪一个条件。
 if(/(?:取象|类比|比类).*(?:舍弃|放弃|不成立|不合适|失效|反例|失败)|以静制动|龟板.*取舍/.test(q))return 'R33'
 if(/[错综交互变]卦.*[错综交互变]卦|卦画.*(?:变换|转换)/.test(q))return 'R02'
 if(/同一(?:个|种)?(?:象|物象).*(?:异义|不同|多用)|艮.*(?:取象|为止|不动|阻止|象手|山.*手|手.*山)/.test(q))return 'R08'
 if(/(?:何必|要看|看|辨)爻(?:的)?位置|爻位.*重要/.test(q))return 'Q27'
 if(/五个脏.*(?:功能|主职)/.test(q))return 'roles'
 if(/水液.*(?:运行|流动|代谢|输布|分路)/.test(q)&&!/[心肺脾肾肝]|三焦|图338/.test(q))return 'water'
 if(/意[和与跟]志|思考.*(?:过程|次序|顺序)|从意到志/.test(q))return 'thinking'
 if(/(?:甘平|味甘性平).*(?:七|例)|七.*味甘性平/.test(q))return 'R18'
 if(/(?:血在|血与|血和|血跟)/.test(q)&&['脾','肝','心'].filter(x=>q.includes(x)).length>=2)return 'bloodRoles'
 if(/九五.*(?:背景|换卦|不同|一样|照搬|三种)|同一九五|同位换卦/.test(q))return 'R34'
 if(/(?:湿土|同类|互补).*喜燥|喜燥.*湿土/.test(q))return 'R10'
 if(/脾.*(?:喜燥|温润)|温润.*脾/.test(q))return 'R35'
 if(/三焦.*(?:结构|实体|一个器官|是不是器官|替换|对应器官)/.test(q))return 'R36'
 if(/定魂|定魄/.test(q))return 'R37'
 if(/天人同序|天人同构|同序.*同构|方位与统计|左明于右/.test(q))return 'R38'
 if(/肺升肺降|肺.*(?:有升|也升)|一脏多向|肝升肺降.*呼吸|呼吸.*肝升肺降/.test(q))return 'R39'
 if(/互藏表.*(?:依据|出处|证据)|纳音.*互藏|互藏.*(?:例证|纳音)|表格证据/.test(q))return 'R40'
 if(/三焦/.test(q)&&/有形|无形|有名|形状|实的.*虚的|有无形/.test(q))return 'Q26'
 if(/(?:易经|周易).*时位|当位.*时|时与位|时位关系|^时位$/.test(q))return 'Q27'
 const spirit=/^(?:什么是|什么叫|五神(?:中的?)?)?([魂魄意志神])(?:是什么|指什么|由谁藏|谁藏|归哪一?脏|藏在哪一?脏|藏在哪里|的含义)?$/.exec(q)
 if(spirit&&(explicit||q.length>1))return ({魂:'F03',神:'F05',意:'F08',魄:'F14',志:'F18'})[spirit[1]]
 if(q.includes('四气五味')||q.includes('四性五味'))return 'Q12'
 if(explicit&&q.includes('心肾不交'))return 'Q18'
 if(/水生木|水多木浮/.test(q)&&/过|多|条件|浮|不|一定/.test(q))return 'R14'
 if(/心火/.test(q)&&/降|下|上济/.test(q))return 'R23'
 if(/思.*虑.*智|意.*志.*思/.test(q))return 'thinking'
 if(/四季|四时|春夏秋冬/.test(q)&&/五行|长夏/.test(q))return 'Q24'
 if(/太极图|太极鱼/.test(q))return 'Q23'
 if(/肝/.test(q)&&/属木|配木|和木|与木|是木|春木/.test(q)&&!q.includes('中之'))return 'R09'
 if(/肺/.test(q)&&/大肠/.test(q)&&!/经脉|循行|手阳明|手太阴/.test(q))return 'Q21'
 if(/脾/.test(q)&&/湿/.test(q)&&!/五行表/.test(q))return 'Q22'
 if(/三焦/.test(q)&&/水液|水道|行水|津液|水的关系|通水|气化|(?:和|与)水$/.test(q)&&!/图338|上中下/.test(q))return 'waterJiao'
 if(/^(?:五脏)?(?:气血精津液|精气血津液|气血津液精)/.test(q))return 'substances'
 if(/^(?:什么是|什么叫|中医的?|讲一讲|说说|讲讲|理解|谈谈)?(气|血|精|津|液|津液|五神|五志|三焦|元气|宗气|营气|卫气|气机|气化|五脏|五行|取象|比类|取象比类|方法论|中医思维)(?:的含义|是什么|有哪些|是什么含义|是指什么|是啥|怎么理解|定义|指什么|的定义|的作用|的功能|包括什么|的关系|有什么|呢|哪几个)?$/.test(q)){
  const word=q.match(/元气|宗气|营气|卫气|气机|气化|气|血|精|津|液|五神|五志|三焦|五脏|五行|取象|比类|方法论|中医思维/)[0]
  return focused.get(word)?.id||({气:'qi',血:'blood',精:'jing',津:'fluids',液:'fluids',五神:'mind',五志:'mind',三焦:'jiao',五脏:'roles',五行:'matrix'})[word]||'methods'
 }
 if(/取象比类|思维方法|中医思维|方法论/.test(q)&&!/肝|木|艮|山/.test(q))return 'methods'
 if(/五神/.test(q)&&!/记忆/.test(q))return 'mind'
 if(/元神|识神/.test(q)&&!q.includes('心藏神'))return 'spirit'
 if(/图338|水液|行水|主水/.test(q)&&/心(?:脏|阳|也|还|参|吗|呢|$)|有心/.test(q)&&!/心肾相交/.test(q))return 'R24'
 if(/五脏/.test(q)&&/行水|水液|调水|运水|主水/.test(q))return 'water'
 if(/肾/.test(q)&&/肺|脾/.test(q)&&/水|运化|气化/.test(q))return 'waterRoles'
 if(/气[与和跟]血|血[和与跟]气|气血(?:之间)?的关系/.test(q)&&!/精|津|液/.test(q))return 'blood'
 if(/(?:肺|脾|肾)(?:和|与|跟)水(?:液|有什么关系|有哪些关系|有关系|是什么关系|的关系|有什么关联)?$/.test(q)){
   const organ=q.match(/[肺脾肾]/)[0]
   return ({肺:'F11',脾:'F06',肾:'F16'})[organ]
 }
 if(/^水(?:是|如何|怎么|怎样|通过哪些脏腑)?(?:运行|流动|代谢|输布)|水液图|水液循环/.test(q))return 'water'
 if(/五脏/.test(q)&&/五行/.test(q)&&/对应|配属|配对/.test(q))return 'D9'
 if(/五行(?:对应表|对照表|的归属|的归类|分类)$/.test(q))return 'matrix'
 if(/肺/.test(q)&&/属金|配金/.test(q)&&!/经|鱼际|金中/.test(q))return 'R19'
 if(q.includes('肾')&&q.includes('志')&&q.includes('恐'))return 'mind'
 if(['脾','肝','心'].filter(o=>q.includes(o)).length>=2&&/藏血|统血|主血|与血|血的关系/.test(q))return 'bloodRoles'
 if(/五神/.test(q)&&/五志/.test(q))return 'mind'
 if(/五脏.*五?腑|表里与所华/.test(q))return 'pair'
 if(q.includes('肺')&&/太阴|少阴/.test(q)&&!/手太阴/.test(q))return 'R20'
 if(q.includes('肺')&&/金.*火|火.*金|配火|属火/.test(q)&&!q.includes('金中之火'))return 'R19'
 if(q.includes('肝')&&/中焦|下焦|哪一?焦/.test(q))return 'R21'
 if(/记忆|记住/.test(q)&&/魄|志/.test(q))return 'R29'
 if(/肺(?:的)?(?:主)?行水/.test(q)&&!/属火/.test(q))return 'F11'
 if(/五脏/.test(q)&&/功能|主职|职能|十八|18/.test(q))return 'roles'
 if(/五行/.test(q)&&/16|十六|归类|分类表|五行表$/.test(q))return 'matrix'
 if(q.includes('图338')||q.includes('水液代谢'))return 'water'
 if(/宣发.*肃降|肃降.*宣发/.test(q)&&!q.includes('肺主宣发肃降'))return 'lungs'
 if(/意.*志.*思.*虑.*智/.test(q))return 'thinking'
 if(/五脏互藏|五行互藏/.test(q)){
  const who=[...parts].find(o=>q.includes(o))
  if(who)return 'M'+(parts.indexOf(who)+1)
  return 'mutual'
 }
 if(/气血精津液|精气血津液|气血津液精/.test(q))return 'substances'
}
function matchStudy(q,explicit){
 const direct=bookLessons.get(q.toUpperCase())||bookLessons.get(q)||(explicit&&[...bookLessons.values()].find(t=>t.id.toLowerCase()===q))
 if(direct&&(explicit||/^[frq]\d{2}$/.test(q)))return direct
 if(explicit&&/^[肝心脾肺肾]$/.test(q))return bookLessons.get('Z'+(parts.indexOf(q)+1))
 if(!explicit&&/心肾不交|四君子汤|肝郁脾虚|知识图谱|关联图谱|图谱关系/.test(q))return
 if(/(?:头窍阴|腹通谷|gb11|ki20|三焦经)/.test(q))return
 if(!explicit&&(/经脉|属于哪条经|归哪条经|归属哪|怎么走|穴位在哪|经过哪些/.test(q)||/^(观察|展示|看看|放大|强调|查看|显示)(五行|五脏|三焦|五神|气|血|精|津液)$/.test(q)))return
 q=q.replace(/为什么(?:会|能|要|说)?|为何|怎样理解|怎样|如何|怎么|又叫|又称|被称为|被称作/g,'')
 const exact=primary.find(item=>cleanBook(item.title)===q)
 if(exact&&q.length>=2)return exact
 const focus=forTopic(q,explicit)
 if(!focus){
   const specific=[...focused].filter(([term])=>q===term||q.includes(term)&&(term.length>2||/什么是|是什么|讲讲|解释/.test(q)))
   if(specific.length===1)return specific[0][1]
 }
 if(focus)return bookLessons.get(focus)
 const byName=primary.flatMap(item=>[item.title,...item.tags].flatMap(n=>{
    const key=cleanBook(n)
    if(key.length<2||!q.includes(key))return []
    if(/^D\d+$/.test(item.id)&&key==='五脏'&&(!explicit||q!==key&&!/对应|五行表|配属/.test(q)))return []
    if(!explicit&&key.length<=2&&q!==key&&!/什么是|是什么|怎么理解|怎么区分|有什么区别|表|解释|关系|讲讲|是什么含义/.test(q))return []
    if(!explicit&&['元神','识神','胃气','三焦'].includes(key)&&q!==key&&!/什么是|是什么|解释|怎么理解|含义/.test(q))return []
   return [{item,score:(key===q?50:0)+key.length*2+(item.id[0]==='F'?1:0)}]
 })).sort((a,b)=>b.score-a.score)
 if(byName.length)return byName[0].item
 if(explicit||/五输|五腧|荥穴|井穴|配行/.test(q)){
   const hit=[...points.values()].filter(p=>p.tags.some(t=>/[A-Z]/.test(t)?new RegExp('(^|[^a-z])'+t+'(?![a-z0-9+])','i').test(q):q.includes(t)))
   if(hit.length===1)return hit[0]
 }
}
function follow(q,last){
 if(!last)return
 if(references.test(q))return {item:last,panel:'proof'}
 if(chart.test(q))return {item:last,panel:'diagram'}
 if(body.test(q))return {item:last,panel:'model'}
 if(/^(再讲讲|再解释一下|换个说法|展开讲讲|进一步解释|换个条件|为什么|举个例子|还有呢|看另一种解释)$/.test(q))return {item:last,panel:'diagram'}
 if(/^(?:那|再看)?(?:肾|肺|脾)(?:呢|又如何|怎么算)$/.test(q)&&/water|F11|F16|F06|R24/.test(last.id)){
   const key={肾:'F16',肺:'F11',脾:'F06'}[q.match(/[肾肺脾肝]/)[0]]
   return {item:bookLessons.get(key)}
 }
 if(/^(?:(那)?心(呢|也参与吗|在哪里|在图里吗)|(?:为什么)?图(?:中|里)(?:怎么)?(?:没画|没有|有)心(?:吗)?)$/.test(q)&&/water|F11|F16|R24|B图338/.test(last.id))return {item:bookLessons.get('R24')}
 if(/^(再看|那|换到|切到|换成)?[肝心脾肺肾](呢|又如何)?$/.test(q)&&/^[MZ]\d$/.test(last.id))
   return {item:bookLessons.get(last.id[0]+(parts.indexOf(q.match(/[肝心脾肺肾]/)[0])+1))}
}
// 两册各自有图338。普通版也能按编号区分课程图解，载入研读包后再打开逐图导读。
export const sharedPlates=[
 {id:'A图338',title:'第一册 · 桂枝汤的内外配合',bids:['ARSK3E7J']},
 {id:'B图338',title:'第二册 · 水液的分路与归处',bids:['BRLQRANP']}
]
const byCode=(query,choices)=>choices.length===1?{item:choices[0]}:{index:true,query,choices}
export function resolveReading(raw,{last=null,privateIndex=null,force=false}={}){
 const prefix=isBookRequest(raw),explicit=prefix||force
 const original=typeof raw==='string'?cleanBook(raw):''
 const q=original.replace(bookPrefix,'').replace(/^(?:老师|请你|请问|请|解释一下|解释|讲讲|看看|一下|的)+/,'')
 const followup=follow(original,last)
 if(!explicit&&!followup&&/导[览赏]|生成|帮我做|从头演示|演示.*经|观察手部|课程|小测|考考我|回到刚才|我的学习|视角|播放|暂停|分享|上一问/.test(q))return null
 const reason=constrain(raw)
 // 中性编号内的数字和 G 会被当作剂量。只核对完整输入，不能从
 // 任意问题中抽取一段。结果限已校验研读包内同号的条目，留在本机。
 if(reason==='safety'&&explicit&&privateIndex&&
    /^(?:(?:查[书書]|两册研读|兩冊研讀) *)?(?:h\.|p)?[ab][rk][a-hj-np-z2-9]{6}$/i.test(raw.trim())){
   const hits=privateIndex.find(q)
   if(hits.length&&hits.every(t=>t.private&&(t.id.toLowerCase()===q||t.bids.includes(q.toUpperCase()))))
     return byCode(q,hits)
 }
 // “怎么用”通常是操作指导。仅这两种完整的读书方法问法进入固定讲稿。
 if(reason==='safety'&&/^取象(?:比类)?(?:应该)?怎么用$/.test(q))return {item:bookLessons.get('methods')}
 if(reason)return explicit||followup?{notice:notices[reason],blocked:true}:null
 if(followup)return followup
 if(explicit&&/经典对读|文献对读|^对读|^cx\d+$/.test(q))return {index:true,query:q}
 const number=/^(?:t|选题|题号|第)0?([1-9]|[1-7]\d|8[0-4])题?$/.exec(q)
 if(explicit&&number){
   const n=Number(number[1])
   const id=n<=18?'F'+String(n).padStart(2,'0'):n<=34?'D'+(n-18):'T'+n
   const item=bookLessons.get(id)||privateIndex?.get(id)
   return item?{item}:{index:true,query:q}
 }
 const nearby=()=>{
   const suggestions=privateIndex?.near(q)||[]
   return {index:true,query:q,suggestions,choices:suggestions.map(s=>s.item)}
 }
 // 精确的跨章问题优先于模糊短词，不影响编号、追问或安全过滤。
 if(explicit){
   const word=original==='两册图338'?original:q
   const practice=topicBook(word,true)
   if(practice)return {index:true,query:word,targets:[practice]}
   const focus={'采药法时':['PBRL7XLHK','R12'],'升降法时':['PARCKE46F','circle'],'五味互含':['PARWLCM3Q','D3'],'显候与隐候':['PARJBU4VZ','Q11']}
   if(word==='两册图338')return {index:true,query:word,targets:[topicBook(word)],plates:sharedPlates}
   if(word==='大肠主津'||word==='小肠主液'){
     const parallel=[['BRZ8XZ6P','两肠并称 · 脾运化水液'],['BR4PGSR7','小肠专段 · 主液'],['BRCF2QNR','大肠专段 · 传导']]
     if(word==='小肠主液')parallel.unshift(parallel.splice(1,1)[0])
     return {index:true,query:word,targets:[topicBook(word)],parallel,peer:'fluids'}
   }
   if(Object.hasOwn(focus,word)){
     const [card,peer]=focus[word]
     return {index:true,query:word,targets:[topicBook(word)].filter(Boolean),card,peer}
   }
 }
 if(explicit&&/^(?:第一册[上下]篇|第二册专题)/.test(q))return nearby()
 // 选读路线可以扩展同题的入口。只在确有路线时，按未载入的规则
 // 再找一次原教师项。第二次不传研读包，不会再次进入路线分支。
 const withTeacher=item=>{
   const teacher=resolveReading(raw,{force:true})?.item
   return teacher?{item,teacher}:{item}
 }
 const path=explicit&&privateIndex?.pathFor(q)
 if(path&&!primary.some(t=>cleanBook(t.title)===q))return withTeacher(path)
 const figure=figureQuery(q)
 if(figure&&(explicit||/^图338(?!\d)/.test(q))&&!primary.some(t=>cleanBook(t.title)===q)){
   const [,volume,n1,k1,k2,n2,tail]=figure
   const sharedChart=(k1||k2)==='图'&&Number(n1||n2)===338
   const isWater=sharedChart&&!volume&&!/桂枝|组方|药对/.test(tail)&&/水|心|肺|肾|三焦|津液/.test(tail)
   if(!isWater){
     const hits=privateIndex?.find(q)||[]
     if(hits.length===1)return {item:hits[0]}
     if(sharedChart){
       const vol=volume?'a一1'.includes(volume)?'A':'B':/桂枝|组方|药对/.test(tail)?'A':''
       return {index:true,query:q,choices:hits,plates:sharedPlates.filter(p=>p.id.startsWith(vol))}
     }
     return {index:true,query:q,choices:hits}
   }
 }
 if(explicit&&q==='肝郁脾虚')return {notice:'两册中没有定位到这一完整题名。若要看观络原有病机课，可退出书课后问“肝郁脾虚”。'}
 if(explicit&&/^(?:(?:h\.|p)?[ab][rk][a-hj-np-z2-9]{6}|[wljsxmc]\d\d)$/.test(q)){
   return byCode(q,privateIndex?.find(q)||[])
 }
 if(explicit&&(!q||q==='目录'||q==='研读'))return {index:true}
 // 药物升降、脏腑升降和六腑的配合不能只凭单一词命中。
 const topic=/升降浮沉|药(?:物|性|象)?.*升降/.test(q)?80:
   /肾.*膀胱|膀胱.*肾/.test(q)?60:/心.*小肠|小肠.*心/.test(q)?58:
   /精[与和跟]血|精血.*(?:转化|同源)/.test(q)?42:
   /藏象.*(?:外在|表现|观察)|(?:外在|表现).*藏象/.test(q)?54:0
 if(topic&&!/经脉|小肠经|膀胱经|心经|肾经|循行/.test(q)&&(explicit||privateIndex&&/(?:为什么|怎么|如何|区别|什么关系|相表里|升降浮沉)/.test(q))){
   const route=privateIndex?.get('T'+topic)
   if(route)return explicit?withTeacher(route):{item:route}
   if(topic===80)return explicit?{index:true,query:q}:null
 }
 const item=matchStudy(q,explicit)
 if(item){
   const panel=/(?:依据|出处|哪一页|哪一段|第几页|回查原书|回查材料)/.test(original)?'proof':
     /(?:看图解|画图|关系图|切换图解|展示图解|图解|分步讲|换条件)/.test(original)?'diagram':
     /(?:三维|展示模型|看模型|3d模型)/.test(original)?'model':''
   return {item,panel}
 }
 if(!explicit)return null
 const target=topicBook(q)
 if(target?.version>=43)return {index:true,query:q,targets:[target]}
 const hits=privateIndex?.find(q)||[]
 if(hits.length===1)return {item:hits[0]}
 return hits.length?{index:true,query:q,choices:hits}:nearby()
}

// 与本机模型交换一个已登记编号。讲解、语法约束及依据由服务和浏览器各自重取。
export function bookPlan(id){
 const item=bookLessons.get(id)
 if(!item)return
 const {title,answer,limit,bids}=item
 return {ids:[],refs:[],readingId:id,bids,topic:title,parts:[
  ['按两册研读的讲法，','我们从本书看这个问题。'],[title+(/吗$/.test(title)?'？':'。')+answer],[limit]
 ]}
}
export function bookRequest(id){return '两册研读编号 '+id}
export function planFromBookRequest(text){
 const id=/^两册研读编号 ([a-zA-Z0-9]+)$/.exec(text)?.[1]
 return id?bookPlan(id):undefined
}
