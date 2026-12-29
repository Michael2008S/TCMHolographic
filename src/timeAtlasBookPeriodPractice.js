import {figure,row,text,line,circle} from './timeAtlasStudyKit.js'
import {read,start,qiNames,dateOf} from './timeAtlasCycles.js'
import {ink,blue,gold,mint,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

// Preserve the atlas's Dahan boundary. Each reading is taken just inside
// its term. The exercise cannot read or set the user's time or weather.
const years=[2024,2025,2026,2027,2028,2029]
const gas=['主气','客气']
const samples=['未提供','一号','二号','三号','四号','五号','六号']
const verdict=['缺记录','当次相符','当次不符','地点不同','时段不同','年份不同','只有设想']
const why=['没有可以核对的观察。','同一站、同一段的课堂记录也标有雨。仅支持这一次对照。',
 '同一站和同一段，记录却是无雨。','乙站不能补作甲站实测。','时段已换。跨年时也要先核对节气。','只对上节气名，年份没有对上。','另一张卡也只是猜测。重复猜测不增加观察。']
const need=['要完全没有卡片。','须有同站同段的有雨记录。','须有同站同段的无雨记录。','得换成另一个站点。','得是另一段节气。','节气名不变而年份不同才选这一项。','只有两张卡都写设想才符合。']
const selectTerm=(year,i)=>read(start(year,i)+60000)
const source=({year,solar})=>selectTerm(years[year],solar)
const slot=solar=>(solar+1)%24
const term=n=>(n+23)%24
function problem(s,c){
 const {year:y,solar:i,layer:l,sample:m}=s
 const t=source(s),{k}=t
 const sequence=[c.calendar.qBase,t.guest]
 const value=sequence[l][k]
 const answer=c.climate[value]
 const order=(l?c.climate:c.calendar.qBase.map(j=>c.climate[j])).map(v=>v.slice(0,2)).join(' → ')
 const right=gas[l]+'的第'+(k+1)+'步。'+(l?'本题按'+t.era+'年的客气次序排。':'主气按本课固定的六步次序读。')
 const wrong=j=>[c.climate[sequence[l][j]],'在这一行排第'+(j+1)+'步。']
 const one=ask('查金圈 · 这一步的'+gas[l]+'是哪一项',positions(2*(y*l*6+k)+l)[0],[answer,right],wrong((k+1)%6),wrong((k+5)%6))
 const option=n=>[verdict[n],need[n]]
 const two=ask('下图 · 两张卡最多能怎样对照',positions(m)[1],[verdict[m],why[m]],
   option([6,2,1,1,5,4,0][m]),option([1,3,4,2,1,2,1][m]))
 const next=m===4?selectTerm(t.y+Number(i===22),(i+1)%24):m===5?selectTerm(t.y-1,i):t
 const period=a=>dateOf(a.ms).slice(0,4)+'年'+a.term.name
 const note=m===0?'空卡':m===6?'另一份设想':'模拟记录'
 const sample=m?period(next)+' · '+(m===3?'乙':'甲')+'站 · '+(m===2?'无雨':'有雨'):'没有提供'
 const focus=t.y+' 运气年 · '+t.term.name
 const quizIndex=k===2?0:k===5?1:2
 const choice=['司天位','在泉位','其余四步']
 const quiz=ask('只问这一步的客气处在哪个位置？',positions(i+y)[0],[choice[quizIndex]],[choice[(quizIndex+1)%3]],[choice[(quizIndex+2)%3]])
 return {focus,subject:'时位与记录',questions:[one,two],
   controls:row('课堂年 · 大寒起步','year',years,y,3)+row('上图 · 要查哪一行','layer',gas,l,2)+
     row('下图 · 换一张卡','sample',samples,m,4),
   instruction:'在上图选一步，再在这一步的四个节气中选一处。下图把「甲站本段有雨」当作课堂假设，逐项核对站点、时间和记录类型。',
   before:gas[l]+'顺序提示 · '+order+(l?'，到末尾可接回开头。沿这一行的已知格数到金圈。':'，从初气开始读。')+'下图用公历年，雨是虚构的，不由上图推得。',
   diagram:done=>{
     const pins=[],summary=[]
     const a=one.choices[done?one.correct:s.first]?.[0]||'？',b=two.choices[done?two.correct:s.second]?.[0]||'待选'
     let art=''
     for(let n=0;n<6;n++){
       const x=27+53*n,tone=k===n?gold:mint
       pins.push([x,23,'stepNo',n,qiNames[n]+'气',n===k,47,gold])
       for(let side=0;side<2;side++){
         const v=n===k&&side===l?a:c.climate[sequence[side][n]]
         const show=done||n===k||side!==l||Math.abs(n-k)>=2&&Math.abs(n-k)<=4
         const y=68+53*side
         const label=show?v:'·'
         const color=side===l?tone:blue
         art+=(side===l&&n===k?circle(x,y,24,gold):'')+
           text(x,y-8,label.slice(0,2),color,13)+text(x,y+9,label.slice(2),color,13)
         if(n===k||side===l&&show)summary.push(qiNames[n]+'气'+gas[side]+label)
       }
     }
     for(let j=0;j<4;j++){
       const z=term(k*4+j)
       pins.push([40+80*j,175,'solar',z,c.calendar.terms[z].name,z===i,71,gold])
     }
     art+=text(160,209,'上排主气 · 下排客气 · '+t.era+'年',blue,13)+line(18,229,302,229,ink)
     const given='设想 · '+period(t)+' · 甲站 · 有雨'
     return figure(focus+'。'+summary.join('，')+'。'+given+'。'+note+'，'+sample+'。'+b,340,
       art+text(160,252,given,gold,13)+text(160,282,note+' · '+sample,blue,13)+text(160,317,b,mint,15),pins)
   },
   after:'交节按观络时序近似计算，年界取大寒。小寒仍接在上一个公历年的冬至之后，先看上图年界，再核下图公历年份。'+why[m]+'两卡不用于检验全年气候或推断疾病。',
   rows:[['Q14',l?3:2,'教师 · 时位与实际变化'],['Q14',1,'旁读 · 运气的因素']],
   basis:['ARXQT6MT','ARSVDWUV'],cards:['PARS5CUB6','PARFJY2YE','PARYMY7RZ'],
   links:[reading('同一节气 · 回原课所用年份',54,{tab:0,solar:i,scale:1}),
     reading('换看同季节的读法',55,{tab:0,season:t.season,lock:0}),
     reading('同一节气 · 换问'+gas[1-l],149,{year:y,solar:i,layer:1-l,sample:m})],
   quiz:[quiz.label,quiz.choices.map(o=>o[0]),quiz.correct,'按本课排法，第三步看司天，末步看在泉。交节位置与实测天气分开。']}
}

export const periodPractice=practice(149,{year:2,solar:7,layer:1,sample:3},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const j=(((s.year*24+slot(s.solar))*2+s.layer)*7+s.sample+353)%2016
   Object.assign(s,{year:Math.floor(j/336),solar:term(Math.floor(j/14)%24),layer:Math.floor(j/7)%2,sample:j%7});return
 }
 if(k==='stepNo'){
   if(Math.floor(slot(s.solar)/4)===n)return false
   s.solar=term(n*4);return
 }
 if(!['sample','layer','year','solar'].includes(k)||s[k]===n)return false
 const sameStep=k==='solar'&&Math.floor(slot(s.solar)/4)===Math.floor(slot(n)/4)
 s[k]=n
 if(k==='layer')return 'first'
 if(k==='sample'||sameStep||k==='year'&&!s.layer)return 'second'
},'对照练习')
