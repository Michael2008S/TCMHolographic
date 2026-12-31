import {figure,path,group,pick,compare,names} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag,on} from './timeAtlasSeminarInquiry.js'
import {wheels} from './timeAtlasBookRegions.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'

const sites=['头发','目','口津','爪','面','舌']
const clues=['只给总名','润食','较稠厚']
// 先取旧表中的栏，再把解释和兼读列在旁边。查询方向不反转关系。
function lines(i,c){
 const row=(id,j)=>c.bookLessons.get(id).rows[j]
 const bloom=j=>[names[j],'所华',row('pair',5+j).verb.split(' · ').at(-1),j,2]
 const fluid=j=>[names[j],'在液',row('fluids',4+j).to,j,4]
 return [
   [bloom(4),['血','濡养','发',4,2],['肾精','所本','发的生机',4,2]],
   [['肝','开窍','目',0,0],fluid(0),[wheels[2][2],wheels[2][1],wheels[2][0],3,0]],
   [fluid(2),fluid(4),['唾','来路','有疑问',4,4]],
   [bloom(0),['肝','在体','筋',0,1],['筋与爪','比拟','韧与弯曲',0,2]],
   [bloom(1),['面','细看','色与泽',1,2],['心','主职','血脉',1,1]],
   [['心','开窍','舌',1,0],['心','主职','血脉',1,1],['舌','另问','言与味',1,0]]
 ][i]
}
const notes=[
 ['在所华栏回到肾。','血是这条解释里的濡养者。','由精来谈生机，所问有别于濡养。'],
 ['整体联系按开窍查。','泪在五液表。只给目这个部位，还没有给出液名。','白睛只是局部，不能替换整个目。'],
 ['这项看润泽食物这一点。','这里用较稠的描述来辨名。','传统分类可查，来源问题另留疑。'],
 ['反查肝的所华。','在体一栏说筋，不能把筋和爪直接换名。','比拟取形状和质地，不能靠相似决定所属。'],
 ['在心这一行查所华。','部位、颜色、光泽是分开的提问。','心主血脉讲职分，仅凭部位不能补出观察结果。'],
 ['从舌回到心的开窍项。','主血脉是另一项职分。','与言语或辨味相联系时要辨明所问。']
]
const material=[
 ['PBRH33XP9','PBRH33XP9','PBRH33XP9'],['PBRF7PQKD','PBRQDEPRC','PBRJ9ZWFJ'],['PBREEHMX7','PBR5LVEHK','PBRKRTYXR'],
 ['PBRM88BXR','PBRM88BXR','PBRNDYC37'],['PBRHSJUZP','PBRBPLMLS','PBRJNXRXH'],['PBRUGKMHW','PBRJNXRXH','PBRUGKMHW']
]
const rows=[
 ['pair.9 所华与所充','roles.14 藏精','F15.0 另看精'],
 ['roles.1 藏血','fluids.4 泪在五液'],
 ['fluids.6 涎','fluids.8 唾'],['pair.5 爪与筋'],['pair.6 面与脉','F04.0 血脉职分'],['roles.3 心的主职']
]
const visible=(s,j)=>j===0||s.site===2&&j===1||!on(s.hide,j-1)
function map(s,edges){
 const a=s.reverse?53:267,b=320-a,pins=[]
 let svg=''
 const names=[]
 edges.forEach(([origin,verb,term],j)=>{
   const live=visible(s,j),y=30+56*j,tone=j===s.edge?gold:mint
   const shown=live?origin:'待查'
   names.push((live?origin+' '+verb:'缺说明')+' '+term)
   svg+=path('M102 '+y+'h116',live?ink:blue,1.7,live?'':'stroke-dasharray="3 4"')+
     tag(a,y,shown,live?tone:blue,95)+tag(b,y,term,tone,95)
   pins.push([160,y,'edge',j,live?verb:'查缺项',j===s.edge,82,tone])
 })
 return figure(sites[s.site]+'反查。'+names.join('。'),172,svg,pins)
}
function classify(s,edges){
 const {site:i,clue:k}=s
 if(s.ask&&i!==2){
   const peer=s.edge===2?2:1,shown=visible(s,peer)
   const a=edges[0][1],b=edges[peer][1]
   return question('pair'+i+peer+shown,'第一线与第'+(peer+1)+'线能一起保留吗？',i+peer+Number(shown),
     [shown?'可以并列':'先留第一线',shown?a+'和'+b+'各答一问，不要求二选一。':'第一线仍在，另一条暂缺说明。'],
     [shown?'只能留首线':'可以并列',shown?'还要读另一条线的关系词。':'能找到一个端点，不等于有现成解释。'],
     ['两线互斥','说明的角度不同，不能凭列名判为冲突。'])
 }
 if(i===2)return question(k,'这张口津签能细分到哪一步？',k+2,
   [k?['','涎','唾'][k]:'两项并留',k?notes[i][k-1]:'只给总名，两条分类都要保留。'],
   [k?'两项并留':'只留涎',k?'本题另给了一项分辨条件。':'还没有说是哪一项。'],
   [k===2?'涎':'唾','请把稠厚的描述和润食的用途分开。'])
 const [name,verb]=edges[0]
 return question(i,sites[i]+'按'+verb+'反查哪一行？',i+1,
   [name+'系',notes[i][0]],['只查脾系','先沿当前栏反查，不能凭部位接线。'],
   [i===0?'血系':'只查肺系','另一个解释或局部关系不能顶替表中这一栏。'])
}
function judge(s,edges){
 const {site:i,edge:j,ask}=s,has=visible(s,j)
 if(ask)return question(i,'凭这一处能判定个人脏腑状况吗？',i,
   ['依据不足','表格的位置和对某人的观察分属两件事。'],['按首行判定','首行只解决归类。'],['取线最多者','多种说法不等于多次观察。'])
 const [a,b]=edges[j]
 const words=edges.map(([o,v])=>o+'·'+v)
 return question(i+'/'+j+'/'+has,'第'+(j+1)+'线现在能回查什么？',j+i+1,
   [has?words[j]:'这条待查',has?notes[i][j]:'撤下的是当前说明，别的线不能替它作证。'],
   [has?'这条待查':a+'·'+b,has?'图上仍有两端和关系。':'不能凭记忆补入已收起的解释。'],
   [words[(j+1)%3],'这说的是另一条线。把两条线的关系词分别读一遍。'])
}
function problem(s,c){
 const {site:i,edge:j,reverse,clue}=s,edges=lines(i,c)
 const [a,b,d]=edges[j]
 const [,,,organ,aspect]=edges[i===2&&j?1:0],has=visible(s,j)
 const extra=i===2?['来路附说']:edges.slice(1).map(e=>e[1])
 const switches=extra.map((title,n)=>{
   const bit=i===2?2:1<<n
   return pick('hide',s.hide^bit,(s.hide&bit?'恢复':'收起')+title,!(s.hide&bit))
 }).join('')
 const first=i===2?'口津条件':'固定外候'
 return {focus:sites[i]+' · 第'+(j+1)+'线',subject:'从外候反查',
   controls:options(s,['site','从哪一处问',sites],...(i===2?[['clue','口津签',clues]]:[]),
     ['reverse','提问方向',['从外候查','从脏纲读']],['ask','再问',['回查关系','并列与推断']])+
     group('收放附说，原表保留',switches),
   diagram:done=>map(s,edges)+compare(first,i===2?clues[clue]:sites[i],'选中第'+(j+1)+'线',
     !has?'说明待补':done?notes[i][j]:a+' · '+b+' · '+d),
   before:'点中间的关系词选线。从另一端查，原来的关系词仍按原义读。各线是不同问法。',
   instruction:'可先查原表，也可以比较两种关系。口津签只用来辨别本题称呼。缩起附说时，别把它当成明确相反的说明。',
   after:has?notes[i][j]:'这条说明未列。其他已列关系照原范围保留。',
   questions:[classify(s,edges),judge(s,edges)],witnesses:rows[i],
   sources:['PBRGKW68E','PBRBKDJYV',...material[i].filter((_,n)=>visible(s,n))],
   links:[reading('看原表联属 · '+names[organ],13,{part:2,organ,aspect}),
     i===0&&reading('头发 · 三种提问',73,{tab:1,site:0,mask:3-s.hide,word:j}),
     i===1&&reading('整目和白睛',110,{tab:j===1?2:0,part:2,whole:Number(j===0)}),
     i===2&&reading('涎唾两候选',70,{tab:1,clue,ask:Number(j===2)}),
     i===3&&reading('从爪回看筋',73,{tab:1,site:2}),
     i>=4&&reading('心与面舌脉',158,{mode:0,spot:i-4})],
   quiz:['改变查找方向后，原表中的关系怎样处理？',['照原义读','倒转因果','并成一项'],0,'可以换起点，关系词仍按原题解释。']
 }
}
export const signsBackwards=caseLesson(188,{site:0,edge:0,reverse:0,clue:0,hide:0,ask:0},problem,
 s=>({site:(s.site+1)%sites.length,edge:0,hide:0,clue:0,ask:0}),'脏腑辨线',s=>[
 '按脏排列是一种组织方法。联属、职分、比拟可以并列。',
 '当前反查'+sites[s.site]+'，在表中找归类，另找每条附说的依据。',
 '说到具体一条，须认准它的两端和关系词。',
 visible(s,s.edge)?'一种关系不能代答其他问题，更不能由外候推断个人状况。':'仅撤回所缺线的判断。'
],(s,k,n)=>k==='site'?{site:n,edge:0,hide:0,clue:0}:undefined)
