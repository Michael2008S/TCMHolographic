import {figure,row,text,line,compare} from './timeAtlasStudyKit.js'
import {reading,gold,blue,mint,rose,ink} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// 后两张记录提供同一方向的两种观察。第一张记录可以成立，但与所问无关。
const objects=[
 {name:'草木',local:'能借向上之势吗',beyond:'能定用途吗',gap:'从枝梢的样子走到用途，中间缺应用方面的证据。',
   cues:[['颜色','叶色青','叶色褐'],['生长','新梢向上','新梢下垂'],['姿态','枝端上举','枝端向下']],
   rows:['R17.1 再看实际质地','R33.0 选取共同点'],link:reading('复核同材的不同特点',127,{tab:0})},
 {name:'石形',local:'能借安稳之意吗',beyond:'众人必仰慕吗',gap:'石块的形态说不清每位观看者的感受。',
   cues:[['色泽','石色灰','石色白'],['接地','底面平展','尖端着地'],['动静','轻推不晃','轻推即晃']],
   rows:['R08.0 山的静止','R08.1 换问感受'],link:reading('回看形与意',44,{tab:0})},
 {name:'两地',local:'甲地见东移吗',beyond:'乙地也东移吗',gap:'材料只取自甲地。同刻也要另查乙地的位置和实况。',
   cues:[['明暗','云色明','云色暗'],['前缘','云头东移','云头西移'],['后缘','云尾东移','云尾西移']],
   rows:['R32.3 材料的范围'],link:reading('怎样看两地的记录',149,{sample:3})}
]
function examine(i,item,j,n,aim){
 const [label,seen,other]=item.cues[j]
 const clue=n===2?'未交代':n===1?other:seen
 const broken=n===1,gone=n===2
 const lack=gone?['补观察','记录已撤下，先补材料。']:['补问题','有特点却没给出要比较什么。']
 const keep=['保留连线','「'+seen+'」与本题所问有共同点，可作这一层比较。']
 const conflict=['更正记录','复核见到的与原记不同，先撤回原线。']
 const skip=['角度无关','这个特点确有记录，却没有交代所问的一面。']
 const far=['超出范围',item.gap]
 const right=gone||aim===2?lack:broken?conflict:aim?far:!j?skip:keep
 const wrong=right===keep?['更正记录','没有给出与原记相反的材料。']:['保留连线','这条线还不能作为目前问题的依据。']
 const alt=right===conflict||right===far?['补观察','这一格已有记录，先处理它和问题的关系。']:
   ['超出范围',right===skip?'问题范围仍在本地，应查所取的角度。':right===keep?'这里只核对可见特征。':'先把未交代的条件补回，再评估范围。']
 const desc='甲乙'[i]+' · '+label+'这条线怎么处理？'
 return {label,clue,note:gone?'记录已收起。':broken?'原记「'+seen+'」，复核为「'+other+'」。':'记录为「'+seen+'」。',
   keep:right===keep,question:ask(desc,j+n+aim+i,right,wrong,alt)}
}
function problem(s){
 const {object:o,left,right,leftNote:a,rightNote:b,aim,words}=s
 const item=objects[o],labels=item.cues.map(t=>t[0]),prompts=[item.local,item.beyond,'撤掉问题']
 const target=prompts[aim],pairs=[examine(0,item,left,a,aim),examine(1,item,right,b,aim)]
 const rest=['原记','反例','收起']
 const count=pairs.filter(t=>t.keep).length
 const witnesses=[...item.rows]
 if(a===1||b===1)witnesses.push('R33.1 加入另一条件')
 if(aim)witnesses.push(aim===1?'R33.2 推断的界限':'R32.1 先有设想')
 const signals=!o?[['PART5JSRS','ARDXDHQ6'],'PARWNDPUE']:o===1?['PBRH4AYF6','PBRBQ4K27']:[['PARDQ624F','ARQNAENC'],'PARWNDPUE']
 return {focus:item.name+' · 两线对读',subject:'取象取舍',questions:pairs.map(t=>t.question),
   controls:row('拿什么来比','object',objects.map(t=>t.name),o)+row('问哪一层','aim',prompts,aim,2)+
     row('甲取什么','left',labels,left)+row('乙取什么','right',labels,right)+row('读法','words',['连线','文字'],words,2),
   diagram:done=>{
     let art=text(62,14,'核查材料',gold)+text(229,14,'共同问题',gold),pins=[]
     const notes=pairs.map(({label,clue,note,keep},i)=>{
       const y=52+i*57,tone=done?keep?mint:rose:blue,missing=(i?b:a)===2
       if(!words){
         if(!missing&&aim!==2&&(!done||keep))art+=line(113,y,153,81,done?mint:ink,2,done?'':'stroke-dasharray="4 4"')
         pins.push([58,y,'cycle',i,'甲乙'[i]+' '+clue,null,107,tone])
       }
       return ['甲乙'[i]+' · '+label+(done?(keep?' · 留':' · 撤'):''),note]
     })
     art+=tag(229,81,target,aim===2?ink:gold,151,14)
     return (words?'<b>待查 · '+target+'</b>':figure('两项记录分别查问「'+target+'」。'+pairs.map(t=>t.clue).join('、'),138,art,pins))+
      compare(...notes.flat())+row('甲的记录','leftNote',rest,a)+row('乙的记录','rightNote',rest,b)
   },
   before:(words?'换为图读可以直接点线索。':'虚线先当作候选。点图中甲乙可换记录。')+'两边选择同一特点时互换位置。',
   instruction:'先查记录是否给出，再查问题是否还在。有反例先改记录，其余再核对角度和范围。两地例只给甲地的记录。',
   after:'可保留 '+count+' 条。撤去一条不牵连另一次观察。改用文字读，仍可查到同一处取舍。课堂取象不提供用药依据。',
   witnesses,sources:[...signals,'PARFCSBQ5',['PBRGBB7GZ','BR98B9QT'],...(aim===1?[['PBREJQX7K','BR43J9NB']]:[]),...(a||b?[['PBRZTWVRF','BR5LCGUL']]:[])],
   links:[item.link,reading('回到多条来路',151,{image:a===2||b===2?0:1}),reading('让两条线都可用',152,{object:o,left:1,right:2})],
   quiz:['两项观察都收起，还剩多少条有据的线？',['一条','两条','零条'],2,'解释仍可供讨论，当前却已没有材料支持它。']}
}

export const analogyEdges=evidenceLesson(152,{object:0,left:0,right:1,leftNote:0,rightNote:0,aim:0,words:0},problem,(s,k,n)=>{
 if(k==='cycle'){
   const key=n?'rightNote':'leftNote'
   s[key]=(s[key]+1)%3;return n?'second':'first'
 }
 if(k==='words'){s.words=n;return false}
 if(k==='leftNote'||k==='rightNote'){s[k]=n;return k==='leftNote'?'first':'second'}
 if(k==='left'||k==='right'){
   const other=k==='left'?'right':'left'
   if(s[other]===n){[s.left,s.right]=[s.right,s.left];[s.leftNote,s.rightNote]=[s.rightNote,s.leftNote];return}
   s[k]=n;s[k+'Note']=0;return k==='left'?'first':'second'
 }
 if(k==='nextPair'){s.object=(s.object+1)%objects.length;s.leftNote=0;s.rightNote=0;s.aim=0;return}
 if(k==='object'||k==='aim'){s[k]=n;return}
 return false
},'医理辨据',[
 '草木、石块和云的记录是观络编写的练习。',
 '用两条可分开的记录检验同一解释。',
 '先有材料与明确问题，再比较特点和适用范围。',
 '撤下无据的一条，另一条独立判断。'
])
