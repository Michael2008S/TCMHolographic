import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const rows=[0,1,3,4,5,6,7]
const columns=[...'木火土金水']
// One invented scene per column. The last field is supplied separately.
// No reverse lookup from an element to one of the eight symbols.
export const scenes=[
 ['嫩枝','柔韧','来回屈伸','风','PAR8WVAXC'],
 ['灯焰','明热','向上窜起','火',['PAR8WVAXC','ARQW8GJS']],
 ['田土','厚实','翻起成垄','地',['PAR8WVAXC','ARSEBQ6U']],
 ['铜片','坚实','受击变形','',['PAR8WVAXC','ARPLSY6N']],
 ['泉流','清凉','沿坡流下','水',['PAR8WVAXC','AR4Z3WUU']]
]
const goals=['甲问','乙问','丙问']
const methods=[
 ['阴阳相对','先找所比的两端。只给一端时，比较还不能完成。'],
 ['五行归类','必须有一行和一列。查表所用的列是本题预先给定的。'],
 ['卦象作比','只在明说借哪种自然景物作比时，才能按此线索取象。']
]
function problem({element:i,axis:a,task:t,motion:m,show:h},c){
 const [obj,trait,act,symbol,card]=scenes[i]
 const [head,words]=c.axes[rows[a]],col=columns[i]
 const scene=h&&symbol?symbol:'未交代'
 const q=['与静止时比，所记变化偏向哪一面？','在'+head+'中，与所选一列相配的是什么？','若只借题给的景物，该取哪一象？'][t]
 const first=ask('这道问题适合怎样读？',t+i,methods[t],methods[(t+1)%3],methods[(t+2)%3])
 const second=()=>{
   if(t===0)return ask('对着静止的一面，动作栏能怎样判？',i*2+m,
     m?['动的一面取阳','这里只比动静。形质和位置不参与这一次判断。']:['还缺动作','只有静止这一端，质性栏不能补上所发生的变化。'],
     ['动的一面取阴','这里已指定以动静相对。静的一面才取阴。'],
     m?['还缺动作','动作一格已经给出变化。']:['动的一面取阳','一般说法可以保留，但本题还没给这一端的动作。'])
   if(t===1){
     const cell=k=>[words[k],k===i?'查'+head+'行和'+col+'列的交点。':'这属于'+columns[k]+'列，本次未换列。']
     return ask('本次所查的格子填什么？',a+2*i,cell(i),cell((i+1)%5),cell((i+4)%5))
   }
   const {natural}=c.yi
   const choice=k=>[k+'象',scene===natural[k]?'景物给的是'+scene+'。取象只为这一次类比。':'要在景物栏明确给出「'+natural[k]+'」才有此线索。']
   const missing=['暂不取象',scene==='未交代'?'没有给出景物。物名与配属不能替它作答。':'题目已经指定借哪一种景物作比。']
   const key=Object.keys(natural).find(k=>natural[k]===scene)
   return ask('单读景物这一格，能取哪一象？',i+h,key?choice(key):missing,choice(i===0?'震':'兑'),key?missing:choice('乾'))
 }
 return {focus:obj+' · '+goals[t],subject:'同一例换读法',questions:[first,second()],
   controls:row('物例与指定列','element',columns,i,5)+row('这次问什么','task',goals,t)+
     row('保留一整行备查','axis',rows.map(j=>c.axes[j][0]),a,4),
   diagram:done=>{
     const tone=t===1?gold:blue
     const values=[obj,trait,m?act:'空白']
     let art=values.map((w,j)=>{
       const x=54+106*j,color=j===2&&t===0?gold:mint
       return text(x,18,['物','质性','动作'][j],color)+tag(x,51,w,color,97)
     }).join('')
     art+=text(83,96,'借景 · '+scene,t===2?gold:blue)+text(237,96,'参照 · 静止',t===0?gold:blue)+
       line(8,162,312,162,ink)+text(160,185,head+' · '+col+'列'+(t===1?done?'已查':'待查':'旁读'),tone)
     const cells=words.map((w,k)=>{
       const x=32+64*k
       const cell=!done&&t===1&&i===k?'？':w
       art+=text(x,217,columns[k],k===i?gold:blue)+tag(x,248,cell,k===i?tone:mint,56)
       return columns[k]+'列'+cell
     })
     return figure(values.join('，')+'。借景'+scene+'。参照静止。'+head+'。'+cells.join('，'),276,art,
       [[83,132,'show',1-h,h?'收起景物':'恢复景物',!!h,138,blue],
        [237,132,'motion',1-m,m?'收起动作':'恢复动作',!!m,138,mint]])+
       compare('所问',q,'同一物例',obj+'，'+trait+'。'+(m?'记下的变化是'+act+'。':'本次只保留质性。'))
   },
   before:'上图中两项可以各自收起。下排选好一列后保留作对照。只按所问挑方法，再按用得到的线索作答。',
   instruction:q+' 只据本次提供的材料。换问题时，别把刚才的答案带过来。',
   after:'物的特征、一次动作和表中归属可以并列。即使同一个字出现两次，也只算一条线索。景物栏单独给出可借的象。',
   sources:[card,'PARZTS65R',t===0?'PARRJES7M':t===1?'PARD8BQBK':['PARZTS65R','ARTLTT74'],t===1?['PAR8WVAXC','ARCEXRP5']:['PARD8BQBK','ARZQB2JX']],
   witnesses:[['matrix',rows[a],'查整行 · '+head]],
   links:[reading('回看'+head+'与'+col+'列',20,{tab:2,organ:i,axis:rows[a]}),
     reading('换一行再核对',135,{axis:rows[a],organ:i,target:14}),
     t===0?reading('在形和用之间换参照',154,{organ:i,axis:1}):t===1?
      reading('同列换一种分类',176,{organ:i}):reading('另看取象的条件',152,{object:0})],
   quiz:['同一线索又出现在另一栏，能算多了一份依据吗？',['多一份','不能','看同列有几项'],1,'栏名改变，原来的观察仍然只有一次。']}
}

export const threeWays=evidenceLesson(177,{element:0,axis:0,task:0,motion:1,show:1},problem,(s,k,n)=>{
 if(k==='nextPair'){s.task=(s.task+1)%3;if(!s.task)s.element=(s.element+1)%5;return}
 if(!['element','axis','task','motion','show'].includes(k))return false
 s[k]=n
 if(k==='element'||k==='task')return
 return ['motion','axis','show'][s.task]===k?'second':false
},'五行时位',[
 '物例为课堂编写。七条整行来自已有的归类表。',
 '动静看比较，归类看交点，借象只看指定的景物。',
 '整行的所属列由题目指定。它不替代动作，也不指定唯一的卦。',
 '动作可以撤回，景物另行收起。铜片本就没有给景物，即使展开也不补画。'
])
