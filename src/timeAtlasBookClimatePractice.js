import {row,figure,text,circle,line,path} from './timeAtlasStudyKit.js'
import {qBase} from './timeAtlasCycles.js'
import {blue,gold,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const frames=['五气栏','主气六步','短句甲','短句乙','短句丙','一字签']
const icons=['拂动换向','两边收紧','热流散开','沉重黏连','少润开裂','向上腾动']
const details=['线条来回拐弯，借方向多变说风。','两端向中间靠，借收缩说寒。','从热向外发散，借此说暑。','下垂和相黏放在一起，借此说湿。','地面少水而开裂，借此说燥。','上扬的尖峰用来比拟火。']
const counts=['没出现','一处','两处']
const types=['现场记录','词条说明','待查设想','缺上下文']
const reasons=['有时点和记录的事物，只能说这次记了什么。','正在说明传统分类中的特点。','句子在发问，缺少实际记录。','只有一个字，读法未定。']
const required=['需要一条实际见闻。','要有性质或分类说明。','要能看出还在提出设想。','题里已经给了这个字的上下文。']
// Six original signs: changes of direction, inward pull, dispersal,
// weight, cracks and a rising tip. No anatomical or weather data.
function draw(n,x,tone){
 const stroke=d=>path(d,tone,2.6,'stroke-linejoin="round" stroke-linecap="round"')
 const shape=[
   stroke('M-29 -8Q-20 -28 6 -10T27 -20M-26 9Q-7 -8 10 9T29 6M-10 21L-29 10L-11 6'),
   stroke('M-30 0H-5L-15 -9M-5 0L-15 9M30 0H5L15 -9M5 0L15 9M-28 -22V-14M28 -22V-14M-28 14V22M28 14V22'),
   circle(0,9,10,tone)+stroke('M0 -7V-28M-12 -3L-26 -17M12 -3L26 -17M-17 10H-31M17 10H31'),
   stroke('M-22 -24V-6Q-22 24 0 24Q22 24 22 -6V-24M-22 -6Q-6 5 22 -6M0 -18V-2')+circle(0,12,6,tone,tone),
   stroke('M-28 -20H28V20H-28ZM9 -20L-7 -4L4 0L-11 20M-7 -4L-17 -10H-28M4 0L13 10L28 7'),
   stroke('M-21 20Q-29 2 -12 -14L-9 -2Q4 -12 3 -29Q22 -11 11 1L24 -8Q31 17 9 23Q-3 30 -21 20ZM0 19V1L-7 9M0 1L7 9')
 ][n]
 return '<g transform="translate('+x+' 83)">'+shape+'</g>'
}
const records=['午后挂帘被风吹动','早间值班簿记有寒意','午后记录写着暑热','今天早上窗框潮湿','十时记录为干燥','傍晚看见院中生火']
function problem(s,c){
 const {evil:i,frame:f,setNo:g}=s
 const [name,feature]=c.evils[i]
 const seed=positions(i*2+g)[0],b=positions(i*6+f)[1]
 const option=j=>[icons[j],details[j]]
 const one=ask('用哪幅图比拟「'+name+'」的特点',seed,[icons[i],details[i]+'本课概括为「'+feature+'」。'],
   option((i+(g?2:1))%6),option((i+(g?4:5))%6))
 const tables=[c.axes[5][1],qBase.map(k=>c.climate[k])]
 const matches=j=>tables[j].filter(w=>w.includes(name))
 const number=j=>matches(j).length
 const why=j=>frames[j]+'按字查'+(number(j)?'到'+matches(j).join('和'):'不到「'+name+'」')+'。只比较栏名，两个体系不能逐项换算。'
 const sentences=[records[i],'用「'+feature+'」来讲'+name+'的特性','假如只知道「'+name+'」，能解释那次经过吗？','「'+name+'」']
 const kind=f-2
 const second=f<2?number(f):kind
 const wanted=j=>[types[j],required[j]]
 const two=f<2?ask('下栏有几处用到「'+name+'」字',b,[counts[second],why(f)],
   ...[0,1,2].filter(j=>j!==second).map(j=>[counts[j],'只按本栏中含这个字的格子数。'])):
   ask('下栏这句话属于哪一类',b,[types[kind],reasons[kind]],wanted([1,0,0,2][kind]),wanted([2,2,1,0][kind]))
 const other=Number(f!==1)
 const quiz=ask('另查'+frames[other]+'，含「'+name+'」字的有几处？',seed+b,[counts[number(other)]],
   [counts[(number(other)+1)%3]],[counts[(number(other)+2)%3]])
 const col=tables[0].indexOf(name)
 const rows=[['Q14',2,'对照 · 时位与观察']]
 if(f===0&&col>=0)rows.unshift(['D6',col,'查五气 · '+name])
 if(f===2||f===4)rows.push(['R32',Number(f===4),'旁读 · 记录与设想'])
 return {focus:name+' · '+frames[f],subject:'六淫取象',questions:[one,two],rows,
   basis:['BR83KP3Q',...(f>=2?['BRFAEEBM']:[])],cards:['PBRSJM9MD',...(f>=2?['PBR48S869']:[])],
   controls:row('按六淫换一个字','evil',c.evils.map(r=>r[0]),i,3)+row('上图 · 换一组图形','setNo',['第一组','第二组'],g,2)+row('下栏 · 比较用字或语境','frame',frames,f,3),
   instruction:'第一步借图记传统用词。第二步只按下栏给出的字或短句判断。看见同一个字，还要分清讨论的是什么。',
   before:'图形是观络编的比喻。下栏短句为课堂虚构，未接入天气或个人数据。',
   diagram:done=>{
     const captions=[]
     let art=one.choices.map(([label],j)=>{
       const n=icons.indexOf(label),x=54+j*106
       const tone=j===(done?one.correct:s.first)?gold:mint
       captions.push(label+(done?'对应'+c.evils[n][0]:''))
       return text(x,27,done?c.evils[n][0]:'甲乙丙'[j],tone,16)+draw(n,x,tone)+text(x,133,label,tone,13)
     }).join('')+line(18,156,302,156,ink)
     const summary=two.choices[done?two.correct:s.second]?.[0]||'待选'
     if(f<2){
       for(const [p,v]of tables[f].entries()){
         const x=f?54+p%3*106:32+p*64,y=f?185+Math.floor(p/3)*32:198
         const hit=done&&v.includes(name)
         art+=text(x,y,v,hit?gold:blue,14)+(hit?line(x-25,y+13,x+25,y+13,gold,2):'')
       }
     }else art+=text(160,198,sentences[kind],blue,14)
     return figure('从左到右为'+captions.join('，')+'。下栏'+(f<2?tables[f].join('、'):sentences[kind])+'。'+summary,270,
       art+text(160,251,frames[f]+' · '+summary,mint,14))
   },
   after:'主气是时序中的名称。下方短句只作课堂辨别。不能把日历当作天气实测，也不能据天气推断个体病因。',
   links:[reading('带回同一个字',22,{tab:2,evil:i}),reading('看'+name+'的传统特点',39,{tab:3,causeMode:0,element:i}),
     col>=0&&reading('对照五气栏',20,{tab:2,axis:5,organ:col}),
     [2,4,5].includes(i)&&reading('再看暑、燥、火',115,{tab:0,limit:[2,4,5].indexOf(i)+2,weather:0})],
   quiz:[quiz.label,quiz.choices.map(k=>k[0]),quiz.correct,why(other)]}
}

export const climatePractice=practice(146,{evil:5,frame:1,setNo:0},problem,(s,k,n)=>{
 if(k==='nextPair'){
   const ix=((s.evil*6+s.frame)*2+s.setNo+17)%72
   Object.assign(s,{evil:Math.floor(ix/12),frame:Math.floor(ix/2)%6,setNo:ix%2});return
 }
 if(!['evil','frame','setNo'].includes(k)||s[k]===n)return false
 s[k]=n
 if(k==='frame')return 'second'
 if(k==='setNo')return 'first'
},'对照练习')
