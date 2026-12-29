import {row,figure,text,line,circle} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// Four qualitative teaching positions. The drawing has no physical units,
// calendar input, or implied rate of change between stops.
const seasons=[...'春夏秋冬']
const levels=[1,2,1,0]
const spans=['一站','来时一段','前后两段','加两至条件']
const compare=[
 ['较高','当前的阳标记高于对照标记。'],
 ['较低','当前的阳标记低于对照标记。'],
 ['同高','两站等高只说明这幅示意图的排法。'],
 ['无从比较','单独一站没有指定要与谁比。']
]
const conclusions=[
 ['只见单点','只给一点，无法判明沿时间的变化。'],
 ['阳渐长','沿给出的时段，阳一面由低走高。'],
 ['阴渐长','沿给出的时段，阳一面走低，阴一面相应走高。'],
 ['趋势折返','前后方向已不同。没加时令条件，先停在趋势上。'],
 ['可谈转化','本题明确以两至为界，传统解释借此讲另一面开始生发。']
]
function problem(s){
 const {season:i,reference:r,span}=s
 const past=(i+3)%4,next=(i+1)%4,turn=i%2===1
 const ref=r<4?seasons[r]:'未给'
 const diff=levels[i]-(levels[r]??0)
 const index=r===4?3:diff>0?0:diff<0?1:2
 const change=span===0?0:span>=2&&turn?span===3?4:3:(i<2?1:2)
 const a=positions(i*5+r)[0],b=positions(i*4+span)[1]
 const wrong=j=>[compare[j][0],['需当前标记更高。','需当前标记更低。','两站要处在相同高度。','只有拿走对照时才缺参照。'][j]]
 const alt=j=>[conclusions[j][0],['不能忽略已经给出的过程。','要看得到由低到高的时段。','要看得到阳一面下降的时段。','需要当前点的前后都在场，方向还得不同。','两侧的走势和转折条件缺一不可。'][j]]
 const one=ask('单比高度 · 当前阳面怎样',a,compare[index],wrong([1,0,0,0][index]),wrong([2,2,1,1][index]))
 const two=ask('只按下图 · 最多说到哪一步',b,conclusions[change],alt([1,2,1,4,3][change]),alt([4,4,4,1,2][change]))
 const focus=seasons[i]+' · '+spans[span]
 const condition=span<3?'未给转折条件':turn?'以'+seasons[i]+'至为界谈转折':'两至为界 · 当前点不在两至'
 const labels=['只标一站','先读到当前','两段都给出','再加时令条件']
 const shown=span===0?[i]:span===1?[past,i]:[past,i,next]
 const flipped=index<2?1-index:index
 const quiz=ask('保持对照，换成阴面，当前标记相对怎样？',a+b,compare[flipped],wrong([1,0,0,0][flipped]),wrong([2,2,1,1][flipped]))
 const segment=span===3&&turn?'以'+seasons[i]+'至为界，借此讲'+(i===1?'阴':'阳')+'开始生发。':condition+'。'
 return {focus,subject:'相对与消长',questions:[one,two],
   controls:row('上图 · 选择对照站','reference',[...seasons,'撤下'],r,5)+row('下图 · 展开到哪一步','span',spans,span,2),
   instruction:'先比上图两枚阳标记的高低。再单独读下图里已经给出的时段。上图的对照不能充当下图缺少的时点。',
   before:'点季节换当前站。金色实点为阳，蓝色空圈为阴。高度只是课堂示意，不表示实测数据。',
   diagram:done=>{
     const pins=seasons.map((name,k)=>[40+k*80,24,'season',k,name,k===i,66,gold])
     const y=(k,inv)=>inv?200+30*levels[k]:260-30*levels[k]
     const mark=(x,k,name,color)=>text(x,66,name,color,13)+line(x-48,141,x+48,141,ink)+
       (k<4?line(x,141,x,126-20*levels[k],color,3)+circle(x,126-20*levels[k],5,color,color):text(x,113,'？',blue,17))
     let art=mark(81,i,'当前 · '+seasons[i],gold)+mark(239,r,'对照 · '+ref,r<4?gold:blue)
     art+=text(160,169,labels[span]+' · '+condition,blue,13)
     for(const inv of [false,true]){
       const color=inv?blue:gold
       for(const k of shown){
         const x=k===i?160:k===past?52:268
         if(k!==i)art+=line(160,y(i,inv),x,y(k,inv),color,2)
         art+=circle(x,y(k,inv),inv?8:4,color,inv?'none':color,2)
         if(!inv)art+=text(x,282,seasons[k]+(k===i?' · 当前':''),mint,13)
       }
     }
     const words=[one,two].map((q,j)=>q.choices[done?q.correct:s[j?'second':'first']]?.[0]||'？')
     const describe=k=>seasons[k]+'的阳标在'+'低中高'[levels[k]]+'位'
     return figure('当前'+describe(i)+'，'+(r===4?'未给对照':'对照'+describe(r))+'。下图从'+shown.map(describe).join('到')+'。'+condition,313,
       art+text(160,304,(done?'核对后':'我的选择')+' · '+words.join(' / '),mint,13),pins)
   },
   after:segment+'图中位置、时间趋势和解释条件分开读。不会更改时序钟。',
   basis:['ARJGGCSP',...(span?['ARXBBFR8','AR3W9TMK']:[]),...(span===3?['ARR92K3W']:[])],
   cards:['PARJGGCSP',...(span?['PARXBBFR8']:[]),...(span===3?['PARR92K3W']:[]),'PARNSHPQP'],
   rows:[['Q23',3,'对照 · 怎样读平衡']],
   links:[reading('看同一季节',21,{tab:1,move:span===3?5:4,season:i}),
     reading('换看时间与方位',55,{tab:0,season:i,lock:0}),
     reading(span===3?'撤去转折条件':'加入转折条件',141,{season:i,reference:r,span:span===3?2:3})],
   quiz:[quiz.label,quiz.choices.map(t=>t[0]),quiz.correct,r===4?'仍未给出对照，暂缓比较。':index===2?'本图的两站在阴面也同高。':'按这幅示意图的相反排法，换面后高低相反。']}
}

export const seasonsPractice=practice(141,{season:1,reference:0,span:2},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const j=(s.season*20+s.reference*4+s.span+23)%80
   s.season=Math.floor(j/20);s.reference=Math.floor(j/4)%5;s.span=j%4;return
 }
 if(!['reference','season','span'].includes(k)||s[k]===n)return false
 s[k]=n
 if(k==='reference')return 'first'
 if(k==='span')return 'second'
},'条件练习')
