import {figure,text,group,pick,names} from './timeAtlasStudyKit.js'
import {waterEdges,waterNodes} from './timeAtlasStudyWater.js'
import {duties} from './timeAtlasStudyDuties.js'
import {arrow,ledger,tag} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'

const areas=['水液','药象','藏象']
const methods=['看甲的关系词','逐份查来路','按左右猜']
const review=[
 ['合起',''],
 ['保持与改变','试把左右换一下。题目、两端、所据、动作，哪几项还和原来一样？再把题目换掉呢？'],
 ['结构与反例','先指出两端各是什么。保留两端的位置，把转输换成归类，原句还能说通吗？'],
 ['小问与全题','说一件本图能查的事，再给出一件不能回答的事。若想多答一步，要在哪里添什么？讨论不计分。'],
 ['认词与换例','认词时只读中间标签。换例时另查关系和出处。试着说说两次各用到了哪条线索。']
]
function panels(c){
 const water=i=>{
   const [a,b,verb]=waterEdges[i]
   return [waterNodes[a][0],verb,waterNodes[b][0]]
 }
 const organ=id=>{
   const {organ:i,word}=duties.find(d=>d.id===id)
   return [names[i],'职分',word]
 }
 const column=([name,cols])=>[name,'归经栏',cols]
 return [
   [water(5),water(6),'甲从脾输向肺','甲从肺输向脾','甲标的是上输。依动作找去处，不拿后续一段补在前面。'],
   [column(c.sweet[0]),column(c.sweet[1]),'甲的归类含肺','甲输送到肺','把肺字放在归经栏里读。它不表示水液去向，也不能证明实际效果。'],
   [organ('F01'),organ('F10'),'甲列肝的疏泄','甲输往疏泄','职分一栏交代肝在做什么。另一端没有列出接收水液的对象。']
 ]
}
function first({topic:t,aim:a,prior:p,slip:k}){
 if(!t){
   const why=['甲的中间写明所画的关系。','两张签可能出自同一份。','调换左右不应改变判断。']
   const at=i=>[methods[i],why[i]]
   return question('initial'+a,'水液这题，用哪个理由？',a+1,at(a),at(2),at(1-a))
 }
 const decision=k===2?2:a===p?0:1
 const entries=['可沿用','需换前提','仍缺资料']
 const reason=k===2?'先补回'+(a?'乙的来路':'甲的关系词')+'。即使方法合适，也不能据空白确定答案。':
   (p===2?'布局不能代替一项条件。':p===a?'题目还在问同一类关系。':'这次所查和带来的理由没有对上。')+'本题要'+methods[a]+'。'
 const label=i=>[entries[i],reason]
 return question('move'+t+a+p+(k===2),'先查所需材料是否齐全，再看带来的理由。',t+2*a+p+decision,
   label(decision),label((decision+1)%3),label((decision+2)%3))
}
function changeSentence({aim:a,topic:t,slip:k},panel){
 const missing=k===2
 if(a){
   const reason=['甲、乙的原件各列一份。','乙重写甲，只能回到同一份原件。','甲在，乙的来路尚未标明。无法确定合计一份还是两份。'][k]
   const entry=i=>[['原件共两份','同出一份','合计待核'][i],reason]
   return question('origin'+t+k,'哪句说清两签的来路？',t+k+2,entry(k),entry((k+1)%3),entry((k+2)%3))
 }
 const [,,yes,no,note]=panel
 const kept=[yes,note],left=['甲的关系待查','这一题只认甲标出的关系。两端的名称不能补上缺词。']
 return question('line'+t+missing,'只读甲签，哪一句有图上依据？',t+Number(missing),
   missing?left:kept,[no,'核对甲中间的词，不能从纸面位置照搬水路。'],
   missing?[yes,'甲签的词还没有给出。不能从乙签或另一幅图补进来。']:left)
}
function diagram(s,panel,done){
 const {topic:t,slip:k,aim:a,reverse:r,review:h,target:i,prior:p}=s
 const rows=[]
 const lane=(j,y)=>{
   const [from,word,to]=panel[j&&k!==1?1:0]
   const show=j||a||k!==2,left=r?258:64,right=322-left
   const color=j?blue:mint
   rows.push((j?'乙签':'甲签')+'，'+from+'，'+(show?word:'中词未给')+'，'+to)
   if(r===2){
     const x=78+j*164
     return text(x,12,j?'乙签':'甲签',gold,13)+tag(x,44,from,color,120)+
       (show?arrow(x-30,66,x-30,101,color):text(x-30,82,'⋮',blue))+
       text(x+12,83,show?word:'未给',gold,13)+tag(x,124,to,color,120)
   }
   return text(12,y,j?'乙':'甲',gold,13)+tag(left,y,from,color,78,13)+
     tag(right,y,to,color,78,13)+text(161,y-10,show?word:'未给',gold,13)+
     (show?arrow(r?213:109,y+6,r?109:213,y+6,color):text(161,y+9,'⋯',blue))
 }
 const task=a?'能追到几份原件':'甲签说的关系'
 const art=lane(0,29)+lane(1,81)
 const direction=['从左向右','从右向左','从上往下'][r]
 return figure(areas[t]+'两签 · '+task+'。'+direction+'。'+rows.join('。')+'。',r===2?148:108,art)+
   ledger([['所问',task,t?'带来的理由 · '+methods[p]:'接下来换到'+areas[i]],
     ['来路','甲有原件，'+(k===1?'乙复述甲':k===2&&a?'乙未注明':'乙另有原件'),'原件是题设中的记录，按来路计数。'],
     h&&review[h]])+
   (!t&&done?group('换图只带自己选的理由',pick('transfer',i,'去'+areas[i]+'重写一句')):'')
}


// An old reason is stored by meaning, independent of the order of buttons.
// The old conclusion and both verdicts stay off the new chart.
const defaults={topic:0,target:1,aim:0,slip:0,origin:0,prior:0,reverse:0,review:0}
function carry(s){
 if(!s.checked||s.first<0||s.second<0)return {}
 const picked=first(s).choices[s.first][0]
 return {topic:s.target,prior:methods.indexOf(picked),origin:(2*s.aim+s.slip)*3+s.reverse}
}
function problem(s,c){
 const {topic:t,target:i,aim:a,slip:k,reverse:r,review:h,origin:b}=s
 const panel=panels(c)[t]
 const here=t===0?reading('水液 · 从动作找去向',192,{edge:5,trace:Number(r===1)}):
   t===1?reading('药象 · 回到归经两栏',170,{left:0,right:k===1?0:1,a:k===2&&!a?1:3,b:3}):
   reading('藏象 · 回到职分卡',151,{record:Number(k===1),image:0})
 const move=first(s),sentence=changeSentence(s,panel)
 const missed=s.checked&&s.first!==move.correct,where=s.checked&&s.second!==sentence.correct
 const evidence=reading('来路 · 查两签的独立性',220,{copy:Number(k===1),mask:k===2&&a?1:3})
 const condition=a?evidence:here
 const original=reading('回原来的水液条件',221,{aim:Math.floor(b/6),slip:Math.floor(b/3)%2,target:i,reverse:b%3,review:h})
 const range=reading('范围 · 看理由有没有答到所问',203,{scope:1,reason:0})
 const back=t?[...(missed?[range]:[]),...(where?[condition]:[]),original,...(!where?[condition]:[])]:[here,evidence]
 const lenses=[[],['R38.0 比次序'],['R24.1 图外说明'],['R32.3 问了多少'],['R33.2 还缺什么']]
 const basis=t===0?['PBRLX398B',...(k===1?[]:['PBRUN6Q69'])]:t===1?[['PBRJL8A3N','BRCC58T6'],['PBRC4ZNAP','BRNPFKQN']]:['PBRZW27YE','PBRUL6L2C']
 return {focus:areas[t]+' · '+(a?'查来路':'查关系'),subject:'换一张图重写概括',
   diagram:done=>diagram(s,panel,done),questions:[move,sentence],
   controls:(t?'':group('第二张想看什么',pick('target',1,'药象',i===1)+pick('target',2,'藏象',i===2)))+options(s,
     ['aim','题目在问',['甲的关系','原件合计']],
     ['slip','改变条件',['各有原件','乙改写甲',...(t?[a?'遮乙来路':'遮甲中词']:[])]],
     ['reverse','换排法，起讫不变',['起点在左','起点在右','上下重排']],
     ['review','口头复习',review.map(x=>x[0])]),
   before:t?'用你在第一张图选的理由试读。先问材料够不够，再问方法合不合。两问各自作答。':
     '先在水液图上选读法和概括。核对后点图下的换图按钮，把自己选择的理由带过去。',
   instruction:t?'第二问只按这张图重写一句。原题的结论暂时收起。':'图中两张签的内容取自课程，原件和复述的区别由练习设定。只改排布，看看哪一项保持不变。',
   after:t?(missed?'第一处先查问题和前提。':'第一处已经分清。')+(where?'再去本图所指处找第二问的依据。':'第二处能对上本图。')+'下方可以返回原条件。':
     '换图会留下你刚才选择的理由。答对名称和能在新图上找到依据，要分开检验。',
   links:back,sources:[...basis,'PARWNDPUE',...(h===1?['PAR6PJ288']:h===2?['PARAW9PC2']:h===3?['PBRZTWVRF']:[])],
   witnesses:[...lenses[h],...(t===0?['R24.0 图内有什么']:[]),...(a?['R32.0 记录']:[]),
     ...(r&&h!==1?['R38.0 比次序']:[]),i===1?'R33.0 相似点':'R38.1 比结构',...(a&&k===1?['R38.2 另找资料']:[])],
   quiz:['一张讲转送，另一张写归类。两支箭头朝向相同，能互换意思吗？',['可以','先换位置就能','要查各自用词'],2,'图形相仿，箭头所指仍须分别读。']
 }
}
export const changeOfChart=caseLesson(221,defaults,problem,
 s=>s.topic?{...defaults,target:3-s.target,aim:1-s.aim}:carry(s),'教师复盘',[
 '课堂改画的三组关系，用传统术语比较读法。','甲乙的来路是题设，不能据此断言旧材料本来相互独立。',
 '能保留的只是一种读法。图上对象和关键用词仍须逐项复核。','缺词不从左右推断。缺来路不按签数推断。'
],(s,k,n)=>k==='transfer'?carry(s):undefined)
