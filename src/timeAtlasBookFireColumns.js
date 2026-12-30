import {figure,line,text,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag,ledger} from './timeAtlasSeminarInquiry.js'
import {stroke} from './timeAtlasBookLines.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const boards=['三栏','双图','命门异说']
const roles=['君与相各有主辅','君相二字','取龙与雷作比']
const states=['并看常态和偏盛','只见少壮二字','未列状态']
const positions=['在上','在下','未列位置']
const schools=['左右分称','两肾合称','两者之间','肾间动气']
const where=['在这一说中用左右分别称呼。','这一说把两肾合起来称说。','这一说着眼于两者之间。','这一说换到动气的角度。']

function terms({role:i,strength:j,position:k}){
 const roleAnswer=['按主辅分','少分工说明','借物取象'][i]
 const why=['君相在这里按职责分开。','只留两个称呼，签内未给分工。','龙与雷是拿来作比的形象。'][i]
 return {
   diagram:()=>ledger([['分工签',roles[i]],['状态签',states[j],null,j!==2],['方位签',positions[k],null,k!==2]]),
   questions:[
     question(i,'第一栏给了什么？',i+1,[roleAnswer,why],
       [i===1?'按主辅分':'少分工说明',i===2?'这里给的是比方。':'请区分写了称呼和写了职责。'],
       ['按强弱分','这要查状态签，主辅也能有不同状态。']),
     question(j,'第二栏有明确的盛衰比较吗？',j,
       [j?'仍缺比较':'有两态对照',j===1?'知道名称，还要看怎样说明两者的差别。':j===2?'状态签尚空，位置不能填入。':'此处用少火和壮火比较通常与偏盛两面。'],
       [j?'从名称推出':'没有比较',j?'不能省掉说明两者区别的这一步。':'这一栏已交代所比的两种状态。'],
       ['只看上下','在上并不直接表示偏盛，在下也不能读作偏弱。'])
   ],detail:why+' 上下另有所指，不替第二栏赋值。',
   sources:['PBR98E3FQ',...(i===2?['PBRC5CMCZ']:i===0?['PBRV55SXB']:[]),...(k===2?[]:['PAR7NJJVS'])],
   witnesses:['R23.0 上下与趋势'],links:[reading('换回词组配对',105,{tab:1,term:i===2?2:j===0?1:0})]
 }
}

// Use the same sequences as the earlier two-figure lesson. The caption
// travels with its figure, even when the two sides are exchanged.
function dual({position:i,exchange:j,swap},c){
 const left=i?c.yi.hex('震','坤'):c.yi.hex('坤','艮')
 const right=j?c.yi.hex('乾','坤'):c.yi.hex('坤','乾')
 function draw(x,title,seq,missing){
   const caption=text(x,20,title,gold)
   if(missing)return caption+tag(x,91,'图签收起',blue,99)
   return caption+[...seq].map((bit,k)=>stroke(x-39,141-k*18,78,bit,bit==='1'?gold:blue,6)).join('')+
     text(x,169,c.lab.describe(seq).name,mint)
 }
 const name=(x,v)=>v===2?'未列':c.lab.describe(x).name
 const a=swap?240:80,b=320-a
 return {
   diagram:()=>figure('守位图'+name(left,i)+'，交通图'+name(right,j)+'。各从底部向上读。',188,
     draw(a,'守位',left,i===2)+draw(b,'交通',right,j===2)+line(160,12,160,177,ink)),
   questions:[
     question('place'+i,'只找守位图里的那条实线',i,
       [['最上','最下','位置待补'][i],['实线在顶端。','实线在底部。','没有这张图，不从另一图猜。'][i]],
       [i?'最上':'最下','要找守位图，先核对它是否在场。'],[i===2?'最下':'由主辅定','分工不能推断画位。']),
     question('exchange'+j,'只按交通图的传统读法判断',j+2,
       [['不相交','上下交','交通待补'][j],['上乾下坤，按本课的趋向读为各向外。','下乾上坤，按本课的趋向读为彼此相向。','收起交通图不等于证明不交。'][j]],
       [j?'不相交':'上下交','先看表示交通的那一幅还在不在，再核上下。'],[j===2?'上下交':'只能看强弱','强弱与交通并非同一问。'])
   ],detail:'实线在哪一层看守位，能否相向看交通。调换左右不改变任何一幅的上下。',
   sources:['PAR7NJJVS','PBRNR3CA8',...(i===1?['PBRQQQ7Z4']:[]),...(j!==2?['PBRPH2TAH']:[])],
   witnesses:['R23.1 再看水火中爻','R23.2 另读同气','Q18.1 失交的不同范围'],
   links:[reading('回守位与交通的原栏',105,{tab:0,position:i%2,exchange:j%2,mask:Number(i!==2)+2*Number(j!==2)}),
     reading('水火与上下方向',50,{tab:1,order:Number(j===0)})]
 }
}
function location({school:i,gloss:g}){
 return {
   diagram:()=>compare('本次的说法',where[i],'另添解释',g?'借中间的一阳看几说的共同点。':'求同签收起'),
   questions:[
     question('place'+i,'这条表述主要怎样立说？',i+1,
       [i===3?'从动气说':'从位置称谓说',where[i]],[i===3?'按左右分':'从动气说','请沿用这张签的用语。'],['计算强弱','这几说都没有给比较量。']),
     question('limits'+g,'能否由眼前解释标出一个新器官？',g,
       ['不能定位',g?'画中一阳只作比方，没有增加结构材料。':'命名方式不提供可供定位的结构资料。'],
       ['按字面定位','不同说法连所指都需要分别核对。'],['按图居中','示意画位不能转成解剖坐标。'])
   ],detail:'四说是不同的讨论起点。解释之间可以比较，不能合成一个身体测量。',
   sources:['PBREJV4VC','PAREACB7U',...(g?['PBRV5ZNH8']:[])],witnesses:['F15.0 另看肾藏精'],
   links:[reading('回到命门不同说法',104,{tab:0,school:i,proof:1,merge:g})]
 }
}
function problem(s,c){
 const {board:k}=s
 const part=[terms,dual,location][k](s,c)
 return {...part,focus:'火字 · '+boards[k],subject:'角色、状态与位置',
   controls:options(s,['board','换问题',boards],...[
     [['role','第一栏',['主与辅','只列名','龙与雷']],['strength','第二栏',['有对照','仅名词','收起']],['position','第三栏',positions]],
     [['position','守位图',['剥','复','收起']],['exchange','交通图',['否','泰','收起']],['swap','只换排法',['守位在左','交通在左']]],
     [['school','分别读',schools,2],['gloss','后来求同',['收起','列出']]]
   ][k]),
   before:['只在给出说明的一栏作判断。','实线为阳，断线为阴。守位与交通各看各的图名。','读某一种说法，再看添入比方会多出什么。'][k],
   instruction:'用词、强弱、画位、趋向要各找依据。同称为火，不能从一栏倒填另一栏。',
   after:part.detail,quiz:['图中在上，能直接说状态偏强吗？',['看线色','能','还缺比较'],2,'位置不表示程度。']
 }
}
const defaults={board:0,role:0,strength:0,position:0,exchange:0,swap:0,school:0,gloss:1}
export const fireColumns=caseLesson(191,defaults,problem,s=>({...defaults,board:(s.board+1)%3}),
 '脏腑辨线',['君相、少壮、龙雷来自不同的传统解释。','两图沿用既有序列，分别认位置与相向关系。','交换版面不能替代改变材料。','未给状态比较时暂缓强弱判断。人体不新增定位。'])
