import {figure,row,group,pick,text,line} from './timeAtlasStudyKit.js'
import {blue,gold,ink,mint,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask,practice,positions} from './timeAtlasSeminarPractice.js'

const phases='木火土金水'
const bearings=['讲特征','辨音名','辨滋味','找颜色','看变化阶段','分气候','指方向','认时令',
 '看五脏','按五腑列','辨形体','找官窍','辨情志','分津液','辨发声','看表现']
const adjacent=[4,14,3,2,0,7,7,5,9,8,11,10,15,11,1,12]
const sound=[1,14,15,12]
// Rank the ordered pairs without a diagonal. A stride relatively prime to
// 1200 visits every pair and column without keeping one axis for 75 turns.
function ordinal({axis:a,target:b,organ:i}){
 return (a*15+b-Number(b>a))*5+i
}
function next(s){
 const n=(ordinal(s)+83)%1200
 const axis=Math.floor(n/75),other=Math.floor(n/5)%15
 return {axis,target:other+Number(other>=axis),organ:n%5}
}

function closer(a,i){
 const slot=sound.indexOf(a)
 if(slot>=0)return reading('细辨音、声、变、志',114,{tab:0,organ:i,slot,show:1})
 if(a===13)return reading('分读五液',70,{tab:0,fluid:i,show:0})
 if(a===10)return reading('另辨所充与所华',73,{tab:0,organ:i,key:1})
}

function problem(s,c){
 const {axis:a,target:b,organ:i,edit,first,second}=s
 const [from,clues]=c.axes[a],[to,targets]=c.axes[b]
 const clue=clues[i],answer=targets[i],phase=phases[i]
 const adjacentId=[adjacent[b],(b+1)%16,(b+2)%16].find(k=>k!==a)
 const [near,other]=c.axes[adjacentId]
 const [z,w]=positions(ordinal(s))
 const firstOption=j=>[phases[j],'这一列的'+from+'是「'+clues[j]+'」。']
 const column=ask('「'+clue+'」归哪一行',z,firstOption(i),firstOption((i+1)%5),firstOption((i+4)%5))
 const j=(i+1)%5
 const term=ask('同列的'+to+'是哪项',w,
   [answer,'和「'+clue+'」同在'+phase+'列。'+to+'这栏'+bearings[b]+'。'],
   [targets[j],'栏找对了，列偏了。它配'+phases[j]+'，相应的'+from+'是「'+clues[j]+'」。'],
   [other[i],'列找对了，栏换了。它是'+near+'，这里要'+bearings[b]+'。'])
 const focus=from+' · '+clue+' / '+to
 const nearby=closer(b,i)||closer(a,i)
 const follow=ask('保留两栏，把「'+clue+'」换成「'+clues[j]+'」，该找哪个'+to+'？',z+w,[targets[j]],[answer],[targets[(i+3)%5]])
 return {focus,subject:from+'与'+to,questions:[column,term],
   controls:row('选要改的一栏','edit',['线索 · '+from,'目标 · '+to],edit,2)+
     row('换成哪一类','category',c.axes.map(x=>x[0]),edit?b:a,4)+group('选到另一栏时也会交换',pick('swapAxes',0,'交换线索与目标')),
   instruction:'「'+clue+'」在'+from+'这一栏。先认它的五行，再到'+to+'找同列项。即使五行相同，落错栏也要再找。',
   before:'可以点图中的字换线索。虚线只用来核对分类。',
   diagram:done=>{
     const middle=done?phase:column.choices[first]?.[0]||'？'
     const end=done?answer:term.choices[second]?.[0]||'？'
     const color=done?mint:blue,pins=[]
     for(let k=0;k<5;k++){
       const h=(a+b+3*k)%5
       pins.push([32+64*k,26,'organ',h,clues[h],h===i,54,gold])
     }
     const art=line(53,102,267,102,ink,1.8,'stroke-dasharray="4 4"')+
       text(53,67,from,gold)+text(160,67,'五行',blue)+text(267,67,to,color)+
       tag(53,102,clue,gold,82,17)+tag(160,102,middle,color,62,17)+tag(267,102,end,color,82,17)+
       text(160,145,done?'同列 · 两栏各有其义':'我的选择 · 待核对',color,13)
     return figure(from+'的'+clue+'，'+middle+'列，'+to+'的'+end,165,art,pins)
   },
   after:from+'这栏'+bearings[a]+'，'+to+'这栏'+bearings[b]+'。同列只说明传统配属，不能据此推断因果。'+
     (a===9||b===9?'这里按五腑列，另讲六腑会计入三焦。':''),
   rows:[['D'+(a+1),i,'查线索 · '+from+'的'+clue],['D'+(b+1),i,'查目标 · '+to+'的'+answer]],
   cards:['PBR2P3X6W'],
   links:[reading('还原'+from+'这一列',20,{tab:2,axis:a,organ:i}),reading('还原'+to+'这一列',20,{tab:2,axis:b,organ:i}),nearby],
   quiz:[follow.label,follow.choices.map(x=>x[0]),follow.correct,'两栏名称没变。这次按'+phases[j]+'列读，'+from+'为「'+clues[j]+'」，'+to+'为「'+targets[j]+'」。']}
}

export const axesPractice=practice(135,{axis:1,target:14,organ:3,edit:1},problem,(s,k,n)=>{
 if(k==='edit'){s.edit=n;return false}
 if(k==='nextPair'){Object.assign(s,next(s));return}
 if(k==='organ'){if(s.organ===n)return false;s.organ=n;return}
 const key=s.edit?'target':'axis'
 if(k==='swapAxes'||k==='category'&&n===s[s.edit?'axis':'target']){
   const a=s.axis;s.axis=s.target;s.target=a
 }else if(k==='category'&&s[key]!==n)s[key]=n
 else return false
})
