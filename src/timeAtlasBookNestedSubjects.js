import {row,figure,text,line,compare,circle,path,body,names} from './timeAtlasStudyKit.js'
import {faceOutline,faceCoords,wheels} from './timeAtlasBookRegions.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const tabs=['脏内','面','鼻','目','人物']
const places=['图左颊','额','鼻','图右颊','颏']
const elements=[...'木火土金水']
const eyeIndex=[3,1,0,2,4]
const tasks=[
 ['一脏的兼性','在同一脏里按作用特点再分。','两脏施受','这里只查一脏兼有的特点。'],
 ['面部区域','额、颊、鼻和下颏是面图的区域。','鼻内分区','要把讨论范围收小到鼻，才问下一层。'],
 ['局部再分','从面图的一处转问鼻这一局部。位置资料不够，保留层次。','各有定点','标出鼻所在的大致区域不等于已划好各区。'],
 ['目部区域','换用五轮所说的眼部区域，面图的分界不跟过来。','脏对作用','没有给两脏间的作用方向。'],
 ['分类层数','这一栏只介绍五类内部还可细分的传统想法。','个人类型','这里没有个人材料。分组原则不能用于判人。']
]
function local(mode,i,j,c){
 if(mode===0){
   const terms=c.inside[i].map(x=>x.split('|')[0])
   const heading=names[i]+' · '+elements[i]+'中之'+elements[j]
   const art=tag(160,27,heading,gold,180)+line(160,44,160,59,ink)+
     tag(160,78,terms[j],mint,144)+text(160,120,'同一脏 · 逐个特点对读',blue,13)
   return [figure(heading+'。'+terms[j],144,art),terms[j],reading('回到这一脏的兼性',20,{tab:0,organ:i,inner:j})]
 }
 if(mode===1){
   return [figure('面部示意。'+places[j],280,faceOutline+
     faceCoords.map(([u,v],k)=>circle(u,v,12,k===j?gold:ink,k===j?'#775828':'#123538')).join('')+
     text(160,263,places[j],gold,14)),places[j],reading('面部原格',30,{tab:0,sector:j,plane:1})]
 }
 if(mode===2){
   const art=path('M135 17 Q138 59 114 79 Q103 104 132 105 Q160 120 188 105 Q217 104 206 79 Q182 59 185 17',mint,2)+
     path('M77 18 H63 V124 H77 M243 18 H257 V124 H243',gold,2)+text(160,145,'只限定范围 · 分界未标',gold)
   return [figure('面部中央缩小到鼻部，内部不落点',166,art),'从面中一处，转问鼻部的再分。',reading('先看鼻在面中何处',30,{tab:0,sector:2,plane:1})]
 }
 if(mode===3){
   const p=eyeIndex[j],[part,wheel]=wheels[p]
   const tone=k=>k===p?gold:ink
   const art=path('M29 88 Q160 -19 291 88 Q160 194 29 88Z',tone(2),3)+
     path('M45 52 Q160 -22 274 52 M45 125 Q160 197 274 125',tone(0),5)+
     circle(160,88,39,tone(3),'#0e3c41',4)+circle(160,88,15,tone(4),'#082023',4)+
     [31,289].map(x=>circle(x,88,6,tone(1),tone(1))).join('')+text(160,179,part+' · '+wheel,gold)
   return [figure('目部示意，所选'+part+'。'+wheel,201,art),part+' · '+wheel,reading('五轮原格',30,{tab:2,part:p,plane:1})]
 }
 let art=tag(160,24,'传统分类 · 五类',mint,186)
 for(let k=0;k<5;k++){
   const x=32+k*64
   art+=line(160,43,x,63,k===i?gold:ink)+tag(x,83,elements[k],k===i?gold:blue,50)
 }
 art+=text(160,130,'所选一类还可再分 · 细目未列',gold,13)
 return [figure('只读分组和层数。五类再分，无个人归类。',153,art),'本题只给分组原则，不补列二十五个人物。',reading('平素和当次的边界',22,{tab:0})]
}

function problem({mode:m,organ:i,axis:a,inner:j},c){
 const [view,detail,link]=local(m,i,j,c)
 const rows=c.axes.slice(8,12),[head,labels]=rows[a]
 const [label,why,miss,hint]=tasks[m]
 const first=ask('这一幅究竟分的是什么？',m,[label,why],[miss,hint],['学生的体质','这里只有传统分类和示意，不接收个人信息。'])
 const item=k=>[rows[k][0],a===k?'整行和固定的一个位置分开读。':'这行的同一列会读到「'+rows[k][1][i]+'」。']
 const second=ask('另看下排，「'+labels[i]+'」随哪一行列出？',a+i,item(a),item((a+1)%4),item((a+3)%4))
 const teachers=[['matrix',8+a,'整行 · '+head]]
 if(m===0)teachers.push('mutual.'+i+' 兼性参照')
 if(m===4)teachers.push('R15.0 与体质概念分读')
 if(m===1||m===2||m===3)teachers.push('R40.1 再分范围')
 const options=m===0?elements:m===1?places:m===3?eyeIndex.map(n=>wheels[n][0]):null
 return {focus:tabs[m]+' · 再分到哪里',subject:'五类再分',questions:[first,second],
   controls:row('上图选择对象','mode',tabs,m,5)+row('固定母类 · 下排同列','organ',elements,i,5)+
    (options?row('上图内部','inner',options,j,3):'')+row('另核一整行','axis',['甲行','乙行','丙行','丁行'],a,4),
   diagram:()=>view+figure('另看同一行。'+labels.join('、')+'。选中'+labels[i],86,labels.map((word,n)=>{
      const tone=n===i?gold:blue
      return text(32+n*64,17,elements[n],tone)+tag(32+n*64,55,word,tone,58)
   }).join(''))+compare('上图 · '+tabs[m],detail,'另核一行','锁住'+elements[i]+'列。换上图时，不改下排所选的一行。'),
   before:'上图单独读。下排沿用整行归类，同一列可换四类问题。把眼的分区带到面图要重新核对位置。',
   instruction:'同样都说五类再分，先问对象。只有脏内图读取兼性。局部区域不表示脏与脏之间的作用方向。',
   after:'五类的分组办法不能代替每一个细目。图上的方位只为指认区域，不据此判断个人情况。',
   witnesses:teachers,sources:[m===0||m===4?'PAR72577Z':['PARBK5C6R','ARBPTU4K'],m===3?['PARBK5C6R','ARL5RBCP']:m===2?'PARBK5C6R':['PAR72577Z','ARSF4HUS']],
   scene:m===0?body(i):undefined,
   links:[link,reading('回看整行原列',20,{tab:2,axis:8+a,organ:i}),reading('换成位置和职分',154,{organ:i})],
   quiz:['同样分五类，能把一脏的功能直接写入面部区域吗？',['按列写入','不能','按行写入'],1,'先查所分的究竟是哪一种对象。']}
}
export const nestedSubjects=evidenceLesson(176,{mode:0,organ:1,inner:0,axis:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.mode=(s.mode+1)%5;s.axis=(s.axis+1)%4;return}
 if(!['organ','inner','mode','axis'].includes(k))return false
 s[k]=n
 return k==='mode'?'first':k==='inner'?false:'second'
},'五行时位',[
 '各图只说明传统分类对象。人物一组只示分层原则。',
 '脏内用兼性表，面和目用各自区域。下排独立读整行。',
 '分类的层数可以比较，格中内容仍须同一对象、同一出处。',
 '鼻部未列分界。人物未列细目。二者都不按格数自动补齐。'
])
