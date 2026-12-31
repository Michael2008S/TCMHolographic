import {row,figure,line,text,names} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const titles=['思维六步','五神所藏','五志所应']
const starts=[0,6,11]
const storySteps=[
 '我注意到大厅的屏幕亮了。','脑中浮现候车信息的样子。','把刚才看到的车次记下来。',
 '反复比对车票和屏幕上的信息。','想到晚到一会儿会怎样影响换乘。','权衡后选定一条换乘路线。'
]
const notes={
 '志':'在五神表里，志是其中一项。在五志表里它是组名里的字。',
 '思':'比较信息时的思和情志中的思要分别讲。',
 '意':'从意念刚起到怎样归类，所问的层次换了。',
 '神':'此处只查五神中的一项，统称要另议。',
 '悲':'本题按五志表的字来认。其他地方的忧另行对读。'
}
const spiritCards=['PBR22JCVY','PBR9D75KX','PBRWQUTP8','PBRCH2XYH','PBRLDXUY9']
function problem(s,c){
 const {card:i,target:j}=s
 const source=i<6?0:i<11?1:2,pos=i-starts[source]
 const labels=[c.thinking.map(t=>t[0]),c.spirits,c.axes[12][1]]
 const anchors=[c.thinking.map(t=>t[1]),names,names]
 const options=labels[source],name=options[pos],order=labels[j].indexOf(name)
 const home=k=>titles[source]+'中「'+anchors[source][k]+'」这一格。'
 const variant=d=>{
   const n=(pos+d)%options.length
   return [options[n],'它在'+home(n)]
 }
 const one=ask('上图所选的空位填哪个字',positions(i)[0],[name,'对应'+home(pos)+(notes[name]||'')],variant(1),variant(options.length-1))
 const place=order<0?'本栏未列':anchors[j][order]
 const resolve=order<0?'「'+name+'」没有作为单独的一项列在'+titles[j]+'里。':
   '在'+titles[j]+'中，「'+name+'」对应'+place+'。'
 const wrong=n=>[anchors[j][n],'这格应该配「'+labels[j][n]+'」。']
 const alt=order<0?[wrong(i%labels[j].length),wrong((i+2)%labels[j].length)]:
   [wrong((order+1)%labels[j].length),['本栏未列','要再看一遍，这个字有自己的一格。']]
 const two=ask('把填好的字放进下栏，对应哪格',positions(i*3+j)[1],[place,resolve+(name==='志'&&j===2?'不要把表头算成一项。':'')],...alt)
 const r=source===0?['thinking',pos]:['mind',i-6]
 const rows=[[...r,'原课 · '+titles[source]]]
 const cards=k=>k<6?'PBR4LN3MN':k<11?spiritCards[k-6]:'PBR2P3X6W'
 const extra=starts[j]+order
 const related=order>=0&&source!==j
 if(related)rows.push([j?'mind':'thinking',j?extra-6:order,'对照 · '+titles[j]])
 const count=labels.filter(t=>t.includes(name)).length
 const nums=['一栏','两栏','三栏']
 const quiz=ask('「'+name+'」在这三栏里，一共被列为几栏的单独项目？',positions(3*i+j)[0],
   [nums[count-1]],[nums[count%3]],[nums[(count+1)%3]])
 const story=source===0?storySteps[pos]:names[pos]+(source===1?'所藏的五神之一':'所应的五志之一')
 return {focus:titles[source]+' · 第'+(pos+1)+'格',subject:'形神辨义',questions:[one,two],rows,
   cards:[cards(i),...(related?[cards(extra)]:[])],
   controls:row('上图 · 先在哪一栏补字','lens',titles,source,3)+row('下图 · 另查哪一栏','target',titles,j,3),
   before:'点上图格子换题。只把同一个字带入下表，不把某一步的意思照搬过去。',
   instruction:'上图按课堂故事或配属找字。下图只查这个字有没有自己的位置。表头里的字不计入表内项目。',
   diagram:done=>{
     const pins=[],parts=[]
     const entry=(q,k)=>q.choices[done?q.correct:k]?.[0]||'？'
     let art=text(160,19,story,gold,14)
     for(const [lineNo,table]of [source,j].entries()){
       const dx=320/labels[table].length
       const words=[]
       labels[table].forEach((label,n)=>{
         const x=dx*(n+.5),hit=lineNo?done&&order===n:n===pos
         const tone=hit?gold:mint
         if(!lineNo)pins.push([x,62,'card',starts[source]+n,anchors[table][n],hit,dx-6,gold])
         else art+=text(x,176,anchors[j][n],tone,14)
         const word=done?label:lineNo?'·':hit?entry(one,s.first):label
         art+=text(x,lineNo?206:104,word,tone,17)
         words.push(anchors[table][n]+'配'+word)
       })
       parts.push(titles[table]+words.join('、'))
     }
     art+=line(19,127,301,127,ink)+text(160,146,'换到 · '+titles[j],blue,13)+text(160,238,(done?'核对后':'我的选择')+' · '+entry(two,s.second),mint)
     return figure(story+'。'+parts.join('。'),260,art,pins)
   },
   after:resolve+'思维的图序只为复述这段课堂故事。这里不定位脑区，也不从情志推断身体状况。',
   links:[source===0?reading('原课 · 听钟同一步',16,{tab:3,stepIndex:pos}):reading('原课 · 同一格',16,{tab:2,cell:i-6}),
     source===0?reading('按步骤查教师课',34,{tab:0,moment:pos}):reading('同脏对读所藏与所应',34,{tab:2,organ:pos}),
     related&&reading('交换两栏再填一次',147,{card:extra,target:source}),
     name==='思'&&reading('另讲思的几层意思',76,{tab:1,sense:Number(source===2)})],
   quiz:[quiz.label,quiz.choices.map(t=>t[0]),quiz.correct,'按项目查到'+titles.filter((_,n)=>labels[n].includes(name)).join('、')+'。表头和解释中的字未计入。']}
}

export const mindPractice=practice(147,{card:3,target:2},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const x=(s.card*3+s.target+7)%48
   s.card=Math.floor(x/3);s.target=x%3;return
 }
 if(k==='lens'){
   const j=s.card<6?0:s.card<11?1:2
   if(j===n)return false
   s.card=starts[n]+Math.min(s.card-starts[j],n===0?5:4);return
 }
 if(k!=='card'&&k!=='target'||s[k]===n)return false
 s[k]=n
 if(k==='target')return 'second'
},'对照练习')
