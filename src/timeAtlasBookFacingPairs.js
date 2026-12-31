import {row,figure,text,line,path,compare,light,partner} from './timeAtlasStudyKit.js'
import {mint,blue,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const groups=[
 {title:'心肾',ends:['肾','心'],tags:['水火相济','同气相引'],why:['借上下水火解释心与肾的配合。','这是另取相应一面的解释，不能从箭头直接读出。'],lights:[light(4),light(1)],row:0},
 {title:'肝肺',ends:['肝','肺'],tags:['升与肃降','舒展收敛'],why:['肝的升发和肺的肃降各有主体。','用一放一收讨论两端，同样写升也要核对所指。'],lights:[light(0),light(3)],row:2},
 {title:'脾胃',ends:['脾','胃'],tags:['运与纳','燥与润'],why:['谈升时侧重脾的转运，谈降时看胃的受纳与通降。','脾取喜燥，胃取喜润。另换轴才读升降。'],lights:[light(2),partner(2)],row:1}
]
const pairs=[...'乾离艮震'].map((lo,i)=>[lo,'坤坎兑巽'[i]])
const directions=[[1,-1],[-1,1],[1,1],[-1,-1]]
const legends=['分工','另看一面','对径与叠合','云雨对读']
function mark(x,y,d,color){
 const tip=y-16*d
 return line(x,y+16*d,x,tip,color,2.5)+path('M'+(x-6)+' '+(tip+7*d)+' L'+x+' '+tip+' l6 '+(7*d),color,2)
}
function stack(s,{bits,natural,hex,echoes}){
 const [lo,hi]=pairs[s.emblem],order=s.swap?[hi,lo]:[lo,hi],code=hex(...order)
 const opposite=echoes(code).filter(Boolean).length
 const q=ask('叠合后，底下是哪组三画？',s.emblem+s.swap,
   [order[0]+'在下','自下读到第三画为'+[...code.slice(0,3)].map(v=>v==='1'?'连':'断').join('、')+'。对径只定相反，上下还要看叠合。'],
   [order[1]+'在下','这是当前上面的三画。'],['只知对径','中央的六画已经按上下排好。'])
 let art=''
 for(let i=0;i<6;i++){
   const y=74-i*11
   art+=code[i]==='1'?line(120,y,200,y,mint,5):line(120,y,154,y,blue,5)+line(166,y,200,y,blue,5)
 }
 for(const [i,name]of [lo,hi].entries()){
   const x=i?263:57
   art+=text(x,20,name+' · '+natural[name],gold)
   for(const [j,bit]of [...bits[name]].entries()){
     const y=68-j*12
     art+=bit==='1'?line(x-22,y,x+22,y,mint,5):line(x-22,y,x-5,y,blue,5)+line(x+5,y,x+22,y,blue,5)
   }
 }
 return {q,art:figure('由下而上。中列六画逐位为'+[...code].map(n=>n==='1'?'阳':'阴').join('、'),102,
   art+text(160,93,'对应反画 '+opposite+' 处',gold,13))}
}
function problem(s,{yi}){
 const {natural,hex}=yi
 const {pair:i,mask,motion:m,swap,lens,emblem:e}=s
 const item=groups[i],dirs=directions[m],seen=k=>!!(mask&(1<<k))
 const together=dirs[0]===(swap?-1:1),way=mask!==3?3:m>=2?2:together?0:1
 const result=[['相向','下面的一端向上，上面的一端向下。'],['相背','两端各朝远离另一端的方向。'],
   ['同向','两端朝同一方向，不能只看位置。'],['未明','至少一端没有箭头，不能把示范组的方向填进来。']]
 const first=ask('选中组的箭头是什么关系？',m+swap+i+mask,
   result[way],way===3?['相向','缺少一端，先别补线。']:['未明','两端都标出了方向与起点。'],
   way===2?['相向','相向需要两端彼此接近。']:way===0?['相背','再看两个箭头的尖端。']:['同向','要在两端都看见升，或都看见降。'])
 const symbol=lens===2?stack(s,yi):null
 const option=k=>[groups[k].tags[lens],i===k?item.why[lens]:'这一签属于'+groups[k].title+'。改动图位不改变词签的归属。']
 const second=lens===3?ask('云升雨降这个比方，能移用哪一层？',2,['比较方向','可以借升降对照两端。'],['照搬物态','云雨的形成条件要另查，不能移到人体。'],['确定通路','取象不提供空间坐标。']):symbol?symbol.q:ask(item.title+' · 哪张词签属于本组？',i*2+lens,option(i),option((i+1)%3),option((i+2)%3))
 const rows=[['circle',item.row,'三对 · '+item.title]]
 if(mask!==3)rows.push(mask===2?'circle.4 下降的几种主体':'circle.3 上升的几种主体')
 if(i===0)rows.push(lens===1?'R23.2 同气的一说':'R23.0 水火的本性')
 if(i>0)rows.push(i===1?'R11.0 肝的升发':'R11.1 脾的升清')
 if(lens===3)rows.push('F10.1 云雨与宣降')
 if(symbol&&e===0)rows.push(swap?'R01.1 换位后再读':'R01.0 由下与由上')
 const compareLink=[reading('追问上下水火',50,{tab:1,order:m===1?1:0,choice:lens===1?2:0}),
   reading('只看肺的肃降',98,{tab:0,column:1}),reading('逐项核对纳运与燥润',97,{tab:1,ask:lens===1?2:0})]
 const ends=item.ends.map((n,k)=>n+(seen(k)?dirs[k]>0?'升':'降':'未列')).join('、')
 return {focus:item.title+' · 上下与起点',subject:item.title,questions:[first,second],
   controls:row('按甲乙次序换箭头','motion',['升降','降升','同升','同降'],m,4)+
     row('显示哪端','mask',['都收起','甲端','乙端','两端'],mask,4)+
     row('保留方向换起点','swap',['甲在下','甲在上'],swap,2)+row('第二问','lens',legends,lens,2)+
     (symbol?row('另取一对 · 换位沿用甲乙次序','emblem',pairs.map(([a,b])=>natural[a]+natural[b]),e,4):''),
   diagram:done=>{
     const pins=[]
     let art=''
     for(const [j,group]of groups.entries()){
       const x=55+j*105,current=j===i
       pins.push([x,25,'pair',j,group.title,current,92,gold])
       for(const [k,name]of group.ends.entries()){
         const up=current?swap===1-k:k===1,y=up?77:168,d=(current?dirs:directions[0])[k]
         const tone=current?k?blue:mint:ink
         art+=text(x-14,y,(current?'甲乙'[k]+' · ':'')+name,tone)
         if(!current||seen(k))art+=mark(x+30,y,d,tone)
         else art+=text(x+30,y,'？',gold)
       }
       art+=text(x,123,current?done?result[way][0]:'待比':'参照',current?gold:ink,13)
     }
     return figure('三组只改选中列。'+ends+'。甲在'+(swap?'上':'下'),198,art,pins)+
       (lens===3?compare('另读 · 云雨','借云上行、雨下落的图景。','核对范围','图中动向与自然事物的形成条件，哪些能一起借用？'):symbol?symbol.art:compare('甲 · '+item.ends[0],seen(0)?(dirs[0]>0?'升':'降'):'未列','乙 · '+item.ends[1],seen(1)?(dirs[1]>0?'升':'降'):'未列'))
   },
   instruction:'只判断选中一组。这里为了比较，可以故意换起点或换方向。另两列只供参看。词签仍按原有的传统分工选择。',
   before:symbol?'中列自下而上读，左侧三画作甲，右侧作乙。叠合顺序与上图换位开关联动。':'点组名换一对。箭头只表示所设方向，不画体内通路。',
   after:ends+'。这次改动只检验图上方向。要谈相互作用，还需另有两端怎样联系的说明。',
   scene:mask&&lens<2?{lights:item.lights.filter((_,j)=>seen(j))}:undefined,
   witnesses:rows,sources:[['PARE97MMB','ARW3L6EF'],'PARKTZ6JX',['PARQ35GKH','ARHGN3QL'],i===1?'PARUWE88P':i===2?['PARPFKPFQ','ART2EX2J']:'PARPFKPFQ',...(mask!==3?[['PARHKRLLD','AR3UY2UZ']]:[]),...(lens===1?['PARGFSYJN']:[]),
     ...(symbol?[['PAR5FECLT','AR9NS8EZ'],['PARCKDMRS','ARMUWQHY'],[['PARPZQJE9','AREXGC2R'],['PARPZQJE9','AR8R8RAT'],['PARPZQJE9','AR2W949A'],['PARPZQJE9','ARG8YXT4']][e]]:[])],
   links:[compareLink[i],lens===3&&reading('云雨和宣肃',98,{tab:2,weather:1}),reading('回看三对与两组',29,{tab:4,mode:0}),symbol&&reading('按当前六画查看',31,{tab:0,pattern:parseInt(hex(...(swap?[...pairs[e]].reverse():pairs[e])),2)})],
   quiz:['看到两端相向，能否单凭图形说已有交感？',['只能说明方向','一定相感','等同于同向'],0,'图格可以表达相向，是否还有相互作用需要另查。']}
}

export const facingPairs=evidenceLesson(157,{pair:0,motion:0,mask:3,swap:0,lens:0,emblem:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.pair=(s.pair+1)%3;s.motion=(s.motion+1)%4;s.mask=3;s.lens=(s.lens+1)%legends.length;return}
 if(!['pair','motion','mask','swap','lens','emblem'].includes(k))return false
 s[k]=n
 if(k==='pair')return s.lens===2?'first':undefined
 if(k==='swap'&&s.lens===2)return
 return k==='lens'||k==='emblem'?'second':'first'
},'脏腑合看',[
 '职分沿用传统说法，箭头的改动是课堂假设。',
 '动向、职分和卦画按三套问题比较。',
 '两端的起点与动向都要明确。',
 '本列缺一端就留空，不能照搬邻列。'
])
