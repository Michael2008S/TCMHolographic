import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const headers=['方的记载','用名一栏','后来的解释']
const reasons=['提及一方，不同时给出名称。','只标本条用名，不推断最早命名。','这是后来提出的读法或疑问。']
const list=[
 ['提到一方，单独记下。','条目用名 · 交泰丸','后说借上下交会读一幅卦象。'],
 ['另有一份加味记录。','另用名 · 交泰丸加味','另图以居中的关系解释升降。'],
 ['例题假设曾有一方。','课堂代号 · 方甲','后人会不会借成群的形象来讲复方？'],
 ['例题另立加味记录。','课堂代号 · 甲的另一稿','这幅群像也可以用来解释另一稿吗？']
]
function context(t,n){
 const named=!!(n&2),commented=!!(n&4),recorded=!!(n&1)
 const name=t?'只有模拟名称，不对应真实的历史命名。':'用名只证明此条怎么写。'
 const right=!n?['暂留三空','所有签都已撤去。']:
    !commented?named?['用名可查',name+'还没有可用的后说。']:['只知有记录','材料只提一方，没有列名。']:
    t?['保留为设问','群像只引出一个问题。即使同时有名称，也不能据此肯定。']:
    named?['对读名和说',name+'后说作为另一解释保留。']:['后说不补名',recorded?'有方的记载，但其中没有列用名。':'后说不能补出一张丢失的名称签。']
 return ask('合看现有三格，结论到哪里？',n+t,right,
    ['可定最早用名','材料没有交代最早出现的可靠次序。'],['能证原来意图','后来觉得恰当，不等于最初就这样考虑。'])
}
function problem(s){
 const {caseNo:t,slip:i,variant:v}=s
 const active=v?s.extra:s.mask,has=h=>!!(active&(1<<h))
 const lines=list[t*2+v],label=(t?'群像设问':'交会之象')+' · '+(v?'加味另档':'原方单列')
 const option=k=>[headers[k],k===i?reasons[k]:'这里应放另一类签。'+reasons[k]]
 const first=ask('第'+'一二三'[i]+'签应放在哪里？',i+v,
   has(i)?option(i):['留空','该签已经收起。另档即使有同名材料也不移用。'],
   option((i+1)%3),has(i)?['留空','当前有一张指定的材料签。']:option((i+2)%3))
 const second=context(t,active)
 const rows=[t?'R32.1 从设问出发':'R23.0 上下水火',t?'R32.3 核对来路':'R23.1 另一种卦画解释']
 if(active===4)rows.push('R33.2 解释的限度')
 const witnesses=rows
 return {focus:label,subject:'方名、用名与原意',questions:[first,second],
   controls:row('并读两例','caseNo',['交会之象','群像设问'],t,2)+row('换档 · 两套签分别保存','variant',['原方','加味'],v,2)+
    row('第一问选一张放入','slip',['签一','签二','签三'],i,3),
   diagram:done=>{
     const choice=first.choices[done?first.correct:s.first]?.[0],to=headers.indexOf(choice)
     const pins=[]
     let art=text(160,14,'点签号撤下或放回',blue,13)
     for(let k=0;k<3;k++){
       const x=54+k*106,tone=k===i?gold:mint
       pins.push([x,51,'take',k,(has(k)?'撤':'补')+'签'+'一二三'[k],has(k),94,tone])
       art+=text(x,101,headers[k],blue,13)
       const fixed=(done||i!==k)&&has(k)
       const mine=!done&&has(i)&&to===k
       const word=(fixed?'一二三'[k]:'')+(mine?'一二三'[i]:'')
       art+=tag(x,138,word?'签 '+word:'空',word?mine?gold:mint:ink,92)
     }
     if(has(i)&&to>=0)art+=line(54+106*i,75,54+106*to,89,gold)
     const others=lines.map((a,k)=>has(k)&&k!==i?a:'').filter(Boolean)
     return figure('当前一组。'+lines.map((a,k)=>has(k)?a:'空').join('。')+'。第一问'+(choice||'未放置'),163,art,pins)+
      compare('所选签',has(i)?lines[i]:'缺项。','其余签',others.join('　')||'都已收起。')
   },
   before:'先看所选签再放入一栏，金色显示自己的放法。所有签按当前所读的一组核对。换档不会借用另一档的内容。',
   instruction:'三格是问题的类型。群像一组为课堂设问，代号只为方便辨认。这里没有给任何一条签断代。',
   after:'方的出现、用名和后来怎样解释，是三类不同的材料。即使三栏都在，也没有交代真正的命名者或最早年代。',
   sources:t?[['PARZE6XPQ','ARJ44A4Z'],['PARZE6XPQ','ARUTS9HX'],['PARZNS4D8','AR4D5EQ4']]:['PARUVAEF9',['PARUVAEF9','ARV8JD6H'],'PARZNS4D8'],witnesses,
   links:[t?reading('参卦的范围',94,{tab:1}):v?reading('只看加味那一图',42,{tab:1,fragment:0,part:0}):reading('另看交会两端',50,{tab:1}),
     reading('沿革和评价',95,{tab:1}),reading('换一组核对',172,{caseNo:t,variant:1-v,slip:i,mask:s.mask,extra:s.extra})],
   quiz:['两种说法都用了同一个方名，能排出解释最早在哪一年出现吗？',['可以','只看方名','还需别证'],2,'要有能独立核对时间的材料。']}
}
export const formulaNames=evidenceLesson(172,{caseNo:0,variant:0,slip:0,mask:7,extra:7},problem,(s,k,n)=>{
 if(k==='nextPair'){s.slip=(s.slip+1)%3;s.variant=1-s.variant;return}
 if(k==='take'){
   s[s.variant?'extra':'mask']^=1<<n
   return n===s.slip?undefined:'second'
 }
 if(k==='caseNo'){s.caseNo=n;s.mask=s.extra=7;return}
 if(k==='variant'||k==='slip'){s[k]=n;return k==='slip'?'first':undefined}
 return false
},'药方寻义',[
 '交泰例区分不同材料，群像是设问，模拟代号只供辨读。',
 '记载、用名和解释各凭自己的签。',
 '原方与加味分档。先查所问是哪一档的哪类材料。',
 '缺命名材料不能推原意。没有独立的时间依据不排先后。'
])
